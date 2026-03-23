/**
 * Akıllı öncelik hesaplama ve açıklanabilir karar desteği.
 * Tüm açıklamalar ve sabitler Türkçe yorumlarla belgelenmiştir.
 */

/** Kategori taban ağırlıkları (yüksek = daha kritik hizmet alanı). */
const CATEGORY_WEIGHTS = {
  "Su ve Kanalizasyon": 4,
  Altyapı: 4,
  "Yol / Kaldırım": 3,
  Aydınlatma: 3,
  Temizlik: 2,
  Ulaşım: 2,
  "Zabıta / Denetim": 2,
  "Çevre / Park": 1,
};

/** Durum katkıları: açık kayıtlar daha fazla puan alır. */
const STATUS_WEIGHTS = {
  open: 3,
  in_progress: 1,
  closed: 0,
};

/**
 * Açıklamada aranacak risk ifadeleri (küçük harf, Türkçe karakter).
 * Eşleşme başına +1 puan, toplam risk katkısı en fazla 3.
 */
const RISK_KEYWORDS = [
  { match: "tehlike", reason: "Açıklamada 'tehlike' ifadesi tespit edildi." },
  { match: "çocuk", reason: "Açıklamada çocuk güvenliğiyle ilişkili ifade bulundu." },
  { match: "yaşlı", reason: "Açıklamada yaşlı bireylerle ilişkili ifade bulundu." },
  { match: "kaza", reason: "Açıklamada kaza riski ifade edildi." },
  { match: "taşma", reason: "Açıklamada taşma / sel riski belirtildi." },
  { match: "yangın", reason: "Açıklamada yangın riski belirtildi." },
  { match: "karanlık", reason: "Açıklamada aydınlatma / karanlık riski belirtildi." },
  { match: "çöktü", reason: "Açıklamada çökme / yapısal risk belirtildi." },
  { match: "patladı", reason: "Açıklamada patlama / basınç riski belirtildi." },
  { match: "su yok", reason: "Açıklamada su kesintisi / su yok ifadesi geçti." },
];

/** Teorik üst sınır (normalize için): kategori(4)+durum(3)+yaş(3)+yoğunluk(3)+risk(3). */
const MAX_RAW_SCORE = 16;

/**
 * Metni Türkçe uyumlu küçük harfe çevirir (arama için).
 */
function normalizeText(text) {
  return String(text || "")
    .toLocaleLowerCase("tr-TR")
    .normalize("NFD")
    .replace(/\u0307/g, "");
}

function getCategoryWeight(category) {
  return CATEGORY_WEIGHTS[category] ?? 2;
}

function getStatusWeight(status) {
  return STATUS_WEIGHTS[status] ?? 0;
}

/**
 * Kayıt yaşı (gün): 0-1 => 0 puan, 2-3 => 1, 4-5 => 2, 6+ => 3
 */
function getAgeScoreDays(createdAt) {
  if (!createdAt) return 0;
  const created = new Date(createdAt);
  const now = new Date();
  const diffMs = now - created;
  const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (days <= 1) return 0;
  if (days <= 3) return 1;
  if (days <= 5) return 2;
  return 3;
}

/**
 * Mahalledeki aktif (açık + işlemde) kayıt sayısına göre yoğunluk puanı.
 * 1-2 => 1, 3-4 => 2, 5+ => 3, 0 => 0
 */
function getDensityScore(activeCountInNeighborhood) {
  const n = Number(activeCountInNeighborhood) || 0;
  if (n <= 0) return 0;
  if (n <= 2) return 1;
  if (n <= 4) return 2;
  return 3;
}

/**
 * Açıklamadan risk anahtar kelimeleri; en fazla +3 puan, her eşleşme +1.
 */
function getRiskContribution(description) {
  const desc = normalizeText(description);
  const reasons = [];
  let points = 0;

  for (const { match, reason } of RISK_KEYWORDS) {
    if (points >= 3) break;
    if (desc.includes(normalizeText(match))) {
      points += 1;
      reasons.push(reason);
    }
  }

  return { points, reasons };
}

/**
 * Ham toplamı 1-10 aralığına sıkıştırır.
 */
function normalizeScore(rawTotal) {
  const clamped = Math.max(0, Math.min(MAX_RAW_SCORE, rawTotal));
  const normalized = Math.round(1 + (clamped / MAX_RAW_SCORE) * 9);
  return Math.min(10, Math.max(1, normalized));
}

/**
 * Skor aralığından seviye üretir.
 */
function scoreToLevel(score) {
  if (score <= 3) return "low";
  if (score <= 6) return "medium";
  if (score <= 8) return "high";
  return "critical";
}

/**
 * Tek bir kayıt için öncelik skoru, seviye ve gerekçe listesi hesaplar.
 *
 * @param {object} complaint - DB satırı (category, status, description, created_at, ...)
 * @param {number} neighborhoodActiveCount - Bu mahalledeki açık+işlemde toplam kayıt (bu kayıt dahil)
 * @returns {{ priority_score: number, priority_level: string, priority_reason: string[] }}
 */
function computePriority(complaint, neighborhoodActiveCount) {
  const reasons = [];

  const catPts = getCategoryWeight(complaint.category);
  reasons.push(
    `${complaint.category} kategorisi yüksek etki oluşturduğu için taban puan (${catPts}) katkısı verildi.`
  );

  const stPts = getStatusWeight(complaint.status);
  if (complaint.status === "open") {
    reasons.push("Kayıt açık durumda olduğu için öncelik artırıldı.");
  } else if (complaint.status === "in_progress") {
    reasons.push("Kayıt işlemde; takip altında olduğu için orta düzey durum katkısı uygulandı.");
  } else {
    reasons.push("Kayıt kapatıldığı için durum katkısı uygulanmadı.");
  }

  const agePts = getAgeScoreDays(complaint.created_at);
  if (agePts >= 2) {
    reasons.push("Kayıt uzun süredir açık veya çözüm bekliyor; yaş faktörü önceliği artırdı.");
  }

  const densityPts = getDensityScore(neighborhoodActiveCount);
  if (densityPts >= 2) {
    reasons.push("Aynı mahallede çok sayıda aktif kayıt bulundu; yoğunluk riski önceliği yükseltti.");
  }

  const { points: riskPts, reasons: riskReasons } = getRiskContribution(complaint.description);
  if (riskReasons.length > 0) {
    riskReasons.forEach((r) => reasons.push(r));
  }

  const rawTotal = catPts + stPts + agePts + densityPts + riskPts;
  const priority_score = normalizeScore(rawTotal);
  const priority_level = scoreToLevel(priority_score);

  return {
    priority_score,
    priority_level,
    priority_reason: reasons,
  };
}

module.exports = {
  computePriority,
  getCategoryWeight,
};
