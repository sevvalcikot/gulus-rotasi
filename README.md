# Gülüş Rotası

Akdeniz Üniversitesi, İçerik Yönetim Sistemleri (MBIL 215) final projesi.
Konu: Sağlık turizmi, Ağız ve Diş Sağlığı. Slogan: Right Choice Turkiye.
Hazırlayan: Şevval Çikot

Klinik, hekimler ve hizmetler kurgusaldır.

## Neler var?

- Türkçe ve İngilizce 7 sayfa: Anasayfa, Kurumsal, Tıbbi Birimler, Doktorlar, Galeri, Makaleler, İletişim
- `panel/`: kendi geliştirdiğimiz yönetim paneli. Sayfa, birim, doktor, galeri ve makale içerikleri buradan girilir. Her içeriğin Türkçe ve İngilizce alanları ayrıdır, otomatik çeviri yoktur.
- Çalışan iletişim formu: mesajlar panelin Mesajlar bölümüne düşer.

## Nasıl çalışır?

1. Sayfalar hazır HTML olarak açılır, bu yüzden hızlıdır ve veritabanına ulaşılamasa da boş kalmaz.
2. `assets/js/site.js` güncel içeriği Supabase'den okur, değişen yeri sayfaya yerleştirir.
3. Panelde "Kaydet ve yayınla" dendiğinde değişiklik sitede hemen görünür.

| Klasör / dosya | Görevi |
| --- | --- |
| `assets/js/render.js` | Sayfa şablonları (hazır sayfalar ve canlı içerik aynı şablonu kullanır) |
| `assets/js/site.js` | Menü, tedavi seçici, galeri, form |
| `assets/js/panel.js` | Yönetim paneli |
| `data/icerik.json` | Başlangıç içeriği ve yedek |
| `sql/kurulum.sql` | Veritabanı tabloları ve güvenlik kuralları |
| `tools/build.mjs` | `data/icerik.json` dosyasından sayfaları üretir: `node tools/build.mjs` |
| `.github/workflows/uyanik-tut.yml` | Ücretsiz veritabanının uykuya geçmesini önler |

Fotoğraf ve bilgi kaynakları: [KAYNAKLAR.md](KAYNAKLAR.md)
