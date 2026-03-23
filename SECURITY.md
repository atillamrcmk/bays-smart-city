# Güvenlik

## Raporlama

Güvenlik açığı veya hassas bilgi sızıntısı tespit ederseniz lütfen **GitHub Issues** üzerinden (mümkünse özel iletişim kanalı tercih edilerek) bildirin.

## En iyi uygulamalar

- **`.env` dosyalarını** asla depoya commit etmeyin; yalnızca `.env.example` şablonlarını kullanın.
- Üretim ortamında güçlü veritabanı parolaları ve **HTTPS** kullanın.
- Yönetim paneli dışa açılmadan önce **kimlik doğrulama ve yetkilendirme** eklenmelidir (mevcut sürümde yönetici girişi yoktur).
