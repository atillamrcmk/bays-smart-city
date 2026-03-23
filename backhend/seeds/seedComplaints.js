// Seeds realistic complaints for dashboard, list and map demos.
// Bayburt merkez mahallelerine kümelenmiş, sokak bazlı dağılım ve dengeli kategori/durum.
const pool = require("../src/db/pool");

const TOTAL_RECORDS = 64; // 8 mahalle x 8 kayıt (>= 50)

const neighborhoods = [
  "Gençosman",
  "Kadızade",
  "Zahit",
  "Velişaban",
  "Tuzcuzade",
  "Karasakal",
  "Şingah",
  "Cumhuriyet",
];

const categories = [
  "Altyapı",
  "Su ve Kanalizasyon",
  "Temizlik",
  "Ulaşım",
  "Yol / Kaldırım",
  "Aydınlatma",
  "Çevre / Park",
  "Zabıta / Denetim",
];

const statuses = ["open", "in_progress", "closed"];

// Bayburt şehir merkezi referansı; mahalleler merkeze göre küçük offset ile kümelenir.
const CITY_CENTER = { lat: 40.2555, lng: 40.2249 };

// Her mahalle için yaklaşık merkez (aynı mahallede marker'lar bu nokta etrafında toplanır).
const NEIGHBORHOOD_ANCHORS = {
  Gençosman: { lat: 40.2571, lng: 40.2218 },
  Kadızade: { lat: 40.2564, lng: 40.2275 },
  Zahit: { lat: 40.2538, lng: 40.2235 },
  Velişaban: { lat: 40.2545, lng: 40.2288 },
  Tuzcuzade: { lat: 40.2529, lng: 40.2205 },
  Karasakal: { lat: 40.2512, lng: 40.226 },
  Şingah: { lat: 40.2585, lng: 40.225 },
  Cumhuriyet: { lat: 40.2568, lng: 40.232 },
};

// Mahalle içi "sokak" yönleri (radyan) — aynı mahallede farklı sokaklara yayılım.
const STREET_ANGLES = [0, 0.55, 1.1, 1.65, 2.2, 2.75, 3.3, 3.85];

const categoryTemplates = {
  "Altyapı": {
    title: "Altyapı hattında arıza bildirimi",
    description: "Bölgede altyapı hattında çökme ve yüzey deformasyonu gözlemleniyor.",
  },
  "Su ve Kanalizasyon": {
    title: "Kanalizasyon taşması şikayeti",
    description: "Yağış sonrası rögar kapağı çevresinde taşma ve koku oluşuyor.",
  },
  Temizlik: {
    title: "Çöp toplama periyodu yetersiz",
    description: "Mahalle konteynerleri dolu kalıyor, günlük toplama talep ediliyor.",
  },
  Ulaşım: {
    title: "Toplu taşıma sefer düzeni talebi",
    description: "İşe giriş saatlerinde sefer aralığı uzun, ek sefer talep ediliyor.",
  },
  "Yol / Kaldırım": {
    title: "Kaldırım hasarı ve yaya güvenliği",
    description: "Kaldırım taşları kırık olduğu için yaya geçişinde risk oluşuyor.",
  },
  Aydınlatma: {
    title: "Sokak aydınlatması yetersiz",
    description: "Akşam saatlerinde sokak lambaları düzensiz çalışıyor.",
  },
  "Çevre / Park": {
    title: "Park bakım ve onarım talebi",
    description: "Park içi yürüyüş alanı ve oturma alanlarında bakım ihtiyacı var.",
  },
  "Zabıta / Denetim": {
    title: "Gürültü ve işgal denetim talebi",
    description: "Yoğun saatlerde kamu alanı işgali ve gürültü sorunu yaşanıyor.",
  },
};

/** Deterministik küçük gürültü (tekrarlanabilir seed). */
function jitter(seed) {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return (x - Math.floor(x) - 0.5) * 2 * 0.00012;
}

/**
 * Mahalle merkezi + sokak açısı + mesafe ile koordinat.
 * Aynı mahallede küme, farklı sokaklar farklı açı/mesafe ile ayrılır.
 */
function getCoordinates(neighborhoodName, recordIndexInNeighborhood, globalIndex) {
  const anchor = NEIGHBORHOOD_ANCHORS[neighborhoodName] || CITY_CENTER;
  const streetIdx = recordIndexInNeighborhood % STREET_ANGLES.length;
  const angle = STREET_ANGLES[streetIdx];
  // Sokak boyunca mesafe: aynı "sokakta" birkaç adres noktası
  const alongStreet = 0.00018 + (recordIndexInNeighborhood % 4) * 0.00014;
  const perp = 0.00006 * Math.sin(globalIndex * 0.7);

  const lat =
    anchor.lat +
    Math.cos(angle) * alongStreet +
    perp +
    jitter(globalIndex * 3);
  const lng =
    anchor.lng +
    Math.sin(angle) * alongStreet +
    perp * 0.8 +
    jitter(globalIndex * 5);

  return {
    latitude: Number(lat.toFixed(6)),
    longitude: Number(lng.toFixed(6)),
  };
}

/** Dengeli kategori: her kategoriden eşit sayıda (8 kategori x 8 = 64). */
function pickCategory(globalIndex) {
  return categories[globalIndex % categories.length];
}

/** Dengeli durum: open / in_progress / closed yaklaşık eşit (3'lü döngü). */
function pickStatus(globalIndex) {
  return statuses[globalIndex % statuses.length];
}

/**
 * Öncelik 1-10: duruma göre hafif ağırlık (açık biraz daha yüksek) ama tam aralık kullanılır.
 */
function pickPriorityScore(globalIndex, status) {
  const base = 1 + (globalIndex % 10);
  if (status === "open") return Math.min(10, base + (globalIndex % 3));
  if (status === "in_progress") return Math.min(10, base);
  return Math.max(1, Math.min(10, base - 1));
}

/** Son 7 güne yay: her gün yaklaşık eşit kayıt, saat/dakika çeşitli. */
function getCreatedAt(globalIndex) {
  const dayOffset = globalIndex % 7;
  const hour = 8 + (globalIndex % 10);
  const minute = (globalIndex * 11) % 55;
  const d = new Date();
  d.setDate(d.getDate() - dayOffset);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

function buildSeedData(total = TOTAL_RECORDS) {
  const data = [];
  const perNeighborhood = Math.ceil(total / neighborhoods.length);

  for (let i = 0; i < total; i += 1) {
    const nhIndex = Math.floor(i / perNeighborhood);
    const neighborhood = neighborhoods[Math.min(nhIndex, neighborhoods.length - 1)];
    const recordIndexInNeighborhood = i % perNeighborhood;

    const category = pickCategory(i);
    const status = pickStatus(i);
    const template = categoryTemplates[category];
    const priorityScore = pickPriorityScore(i, status);
    const createdAt = getCreatedAt(i);
    const { latitude, longitude } = getCoordinates(
      neighborhood,
      recordIndexInNeighborhood,
      i
    );

    data.push({
      title: `${template.title} — ${neighborhood} (${recordIndexInNeighborhood + 1}. nokta)`,
      description: `${template.description} Konum: ${neighborhood} mahallesi, sokak bazlı bildirim #${i + 1}.`,
      category,
      neighborhood,
      status,
      priority_score: priorityScore,
      latitude,
      longitude,
      created_at: createdAt,
      updated_at: createdAt,
    });
  }

  return data;
}

async function seedComplaints() {
  try {
    const seedData = buildSeedData();
    await pool.query("TRUNCATE TABLE complaints RESTART IDENTITY;");

    for (const item of seedData) {
      await pool.query(
        `INSERT INTO complaints
          (title, description, category, neighborhood, status, priority_score, latitude, longitude, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10);`,
        [
          item.title,
          item.description,
          item.category,
          item.neighborhood,
          item.status,
          item.priority_score,
          item.latitude,
          item.longitude,
          item.created_at,
          item.updated_at,
        ]
      );
    }

    console.info(`Seed tamamlandı: ${seedData.length} kayıt eklendi (Bayburt merkez mahalle + sokak dağılımı).`);
  } catch (error) {
    console.error("Seed hatası:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seedComplaints();
