# BAYS — Bayburt Akıllı Yönetim Sistemi

**BAYS**, yerel yönetimler için vatandaş şikayet ve taleplerini toplayan, **akıllı önceliklendirme** ve **karar desteği** sunan tam yığın bir web uygulamasıdır. Amaç; kayıtları yalnızca listelemek değil, hangi mahalle/kategoride risk yoğunlaştığını ve hangi kayıtların neden öncelikli olduğunu göstermektir.

**Repository:** [github.com/atillamrcmk/bays-smart-city](https://github.com/atillamrcmk/bays-smart-city)

---

## Özellikler

| Alan | Açıklama |
|------|----------|
| **Harita tabanlı analiz** | Bayburt merkez odaklı harita; filtreler, durum/önceliğe göre marker’lar, popup ve sağ panel senkronu |
| **Akıllı öncelik sistemi** | Kategori, durum, kayıt yaşı, mahalle yoğunluğu ve risk anahtar kelimelerine göre `priority_score` (1–10), `priority_level`, `priority_reason` |
| **Dashboard ve raporlama** | Özet KPI’lar, kategori/mahalle dağılımı, son 7 gün trendi, kritik/yüksek öncelik ve riskli mahalle metrikleri |
| **REST API** | Şikayet CRUD, durum güncelleme, dashboard özeti; PostgreSQL ile kalıcı veri |

---

## Teknolojiler

| Katman | Teknoloji |
|--------|-----------|
| **Backend** | Node.js, Express, PostgreSQL (`pg`), dotenv, CORS, Helmet, Morgan |
| **Frontend** | React 19, Vite, Tailwind CSS, React Router, Axios, Leaflet, Recharts |
| **Veri** | SQL migration’lar, seed scriptleri |

---

## Gereksinimler

- **Node.js** 18+ (önerilir: LTS)
- **PostgreSQL** 14+
- **npm** veya `pnpm` / `yarn`

---

## Kurulum

### 1. Depoyu klonlayın

```bash
git clone https://github.com/atillamrcmk/bays-smart-city.git
cd bays-smart-city
```

### 2. Backend (`backhend`)

```bash
cd backhend
npm install
```

Ortam dosyasını oluşturun:

```bash
copy .env.example .env    # Windows
# veya: cp .env.example .env
```

`.env` içinde `DB_*` ve `PORT` değerlerini kendi PostgreSQL bilgilerinize göre düzenleyin.

Veritabanı şemasını uygulayın (sırayla):

```bash
psql -U postgres -d bays -f migrations/001_create_complaints_table.sql
psql -U postgres -d bays -f migrations/002_alter_complaints_add_geo_priority.sql
psql -U postgres -d bays -f migrations/003_priority_level_and_reason.sql
```

(Veritabanı yoksa önce `createdb bays` veya benzeri ile oluşturun.)

İsteğe bağlı örnek veri:

```bash
npm run db:seed
```

Sunucuyu başlatın:

```bash
npm run dev
# veya: npm start
```

API varsayılan olarak `http://localhost:5000` (veya `.env` içindeki `PORT`) üzerinde çalışır. Sağlık kontrolü: `GET /health`.

### 3. Frontend (`frontend`)

```bash
cd ../frontend
npm install
```

```bash
copy .env.example .env
```

`.env` içinde `VITE_API_BASE_URL` değerini backend adresinizle eşleştirin (ör. `http://localhost:5000`).

```bash
npm run dev
```

Panel genelde `http://localhost:5173` adresinde açılır.

---

## Demo akışı (nasıl çalışır?)

1. **Backend + DB + seed** çalışıyorken frontend’den panele girin.
2. **Dashboard**: toplam/açık/çözülen kayıtlar, öncelik KPI’ları, kategori ve mahalle grafikleri, son kayıtlar tablosu.
3. **Şikayet listesi**: filtreler; tabloda öncelik puanı, seviye rozeti ve durum.
4. **Detay**: öncelik puanı, seviye ve **Öncelik Gerekçesi** maddeleri (API’den gelen `priority_reason`).
5. **Harita**: koordinatlı kayıtlar marker olarak; filtreleme, popup, seçili kayıt paneli ve “Neden kritik?” özeti (yüksek/kritik seviyelerde).

> **Not:** Gerçek `.env` dosyalarını ve üretim veritabanı şifrelerini **asla** repoya eklemeyin. Yalnızca `.env.example` dosyaları commit edilir.

---

## Güvenlik

- `.gitignore` içinde `.env` ve `node_modules` hariç tutulur.
- Üretimde güçlü parolalar, HTTPS ve ters proxy (ör. nginx) kullanın.
- Bu sürümde **kimlik doğrulama** yönetim paneli için eklenmemiştir; dışa açmadan önce güvenlik katmanı eklenmelidir.

Ayrıntılar: [SECURITY.md](SECURITY.md).

---

## Dokümantasyon

- [Klasör yapısı](docs/STRUCTURE.md)

---

## Lisans

MIT — [LICENSE](LICENSE) dosyasına bakın.

---

## GitHub’a ilk yükleme

```bash
git init
git add .
git commit -m "Initial commit: BAYS"
git branch -M main
git remote add origin https://github.com/atillamrcmk/bays-smart-city.git
git push -u origin main
```

> Uzak depo zaten doluysa `git pull origin main --allow-unrelated-histories` ile birleştirip sonra push edin.

## Katkı

Hata bildirimi ve pull request’ler için GitHub Issues / Pull Requests kullanılabilir.
