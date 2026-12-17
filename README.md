# Platform 48 — Platform Kiralama Web Sitesi

Muğla'da sepetli, makaslı ve eklemli platform (manlift) kiralama hizmeti veren **Platform 48** için hazırlanmış kurumsal web sitesi. Three.js ile gerçek zamanlı 3B araç modelleri ve GSAP ile kaydırma animasyonları içerir.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-r128-000000?logo=three.js&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-ScrollTrigger-88CE02?logo=greensock&logoColor=black)

## Özellikler

- Kod ile oluşturulmuş, döndürülebilir 3B platform ve vinç modelleri (harici model dosyası yok)
- GSAP ScrollTrigger ile bölüm geçiş ve metin animasyonları
- Araç filosu, hizmet alanları, çalışma adımları ve iletişim formu
- WhatsApp ve telefon için sabit hızlı iletişim butonları
- Arama motorları için `LocalBusiness` yapılandırılmış verisi (JSON-LD) ve meta etiketleri
- Mobil uyumlu, duyarlı tasarım; WebP görseller

## Yapılandırma

İletişim bilgileri tek yerden yönetilir — `js/config.js`:

```js
window.SITE_CONFIG = {
  phoneDisplay: "0 5xx xxx xx xx",
  phoneRaw: "+905xxxxxxxxx",
  whatsapp: "905xxxxxxxxx",
  email: "info@ornek.com",
  address: "Menteşe / MUĞLA"
};
```

> `index.html` içindeki JSON-LD bloğunda da telefon numarası yer alır; numara değişirse orayı da güncelleyin.

## Çalıştırma

Derleme adımı yoktur. Kütüphaneler CDN üzerinden yüklenir.

```bash
python -m http.server 8080
# http://localhost:8080
```

## Proje yapısı

```
index.html        sayfa yapısı ve SEO etiketleri
css/style.css     tasarım
js/config.js      iletişim bilgileri
js/models.js      Three.js araç modelleri
js/hero.js        giriş bölümündeki 3B sahne
js/fleet.js       filo bölümü sahneleri
js/main.js        animasyonlar, menü ve form
assets/           logo ve görseller
```

## Geliştirici

**RERO** · Diyarbakır, Türkiye
GitHub: [@WHY-RERO](https://github.com/WHY-RERO) · Web: [why-reronuzzz.com](https://why-reronuzzz.com)
