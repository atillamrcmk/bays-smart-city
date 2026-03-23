# BAYS — Klasör yapısı

Bu depo **monorepo benzeri** düzende iki ana uygulama içerir.

```
BAYS/
├── backhend/          # REST API (Node.js + Express + PostgreSQL)
│   ├── migrations/    # SQL şema ve güncelleme dosyaları
│   ├── seeds/         # Örnek veri scriptleri
│   └── src/
│       ├── config/    # Ortam ayarları
│       ├── controllers/
│       ├── db/        # PostgreSQL bağlantı havuzu
│       ├── middlewares/
│       ├── routes/
│       ├── services/
│       └── utils/     # Öncelik motoru vb.
│
├── frontend/          # Yönetim paneli (React + Vite + Tailwind)
│   ├── public/
│   └── src/
│       ├── components/# Ortak UI (layout, tablo, harita, rozetler)
│       ├── data/       # Geliştirme için mock veri (fallback)
│       ├── layouts/
│       ├── pages/
│       ├── router/
│       ├── services/api/
│       └── utils/
│
├── docs/              # Ek dokümantasyon
└── README.md
```

- **`backhend`**: Vatandaş şikayet/talep API’si, özet dashboard endpoint’i, akıllı öncelik hesaplama.
- **`frontend`**: Belediye yöneticileri için dashboard, liste, detay ve harita ekranları.
