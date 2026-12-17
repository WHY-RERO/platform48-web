<div align="center">

<img src="assets/logo.jpg" alt="Platform 48" width="120">

# Platform 48

### Platform Kiralama · Kurumsal Web Sitesi

Muğla'da sepetli, makaslı ve eklemli platform (manlift) kiralama hizmeti veren **Platform 48** için hazırlanmış kurumsal web sitesi.
Kodla üretilmiş gerçek zamanlı 3B araç modelleri ve sinematik kaydırma animasyonları içerir.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-88CE02?style=for-the-badge&logo=greensock&logoColor=black)

</div>

---

## ✨ Özellikler

| | |
|---|---|
| 🏗️ **3B modeller** | Tamamen kodla oluşturulmuş, döndürülebilir platform ve vinç modelleri; harici model dosyası yok |
| 🎬 **Animasyonlar** | GSAP ScrollTrigger ile bölüm geçişleri ve metin efektleri |
| 🚚 **İçerik** | Araç filosu, hizmet alanları, çalışma adımları ve iletişim formu |
| 📞 **Hızlı iletişim** | Sabit WhatsApp ve telefon butonları |
| 🔍 **SEO** | `LocalBusiness` JSON-LD yapılandırılmış verisi ve meta etiketleri |
| 📱 **Duyarlı tasarım** | Mobil uyumlu düzen, WebP görseller |

## ⚙️ Yapılandırma

Tüm iletişim bilgileri tek dosyadan yönetilir: `js/config.js`

```js
window.SITE_CONFIG = {
  phoneDisplay: "0 5xx xxx xx xx",
  phoneRaw: "+905xxxxxxxxx",
  whatsapp: "905xxxxxxxxx",
  email: "info@ornek.com",
  address: "Menteşe / MUĞLA"
};
```

> [!NOTE]
> `index.html` içindeki JSON-LD bloğunda da telefon numarası yer alır. Numara değişirse orayı da güncelleyin.

## 🚀 Çalıştırma

Derleme adımı yoktur, kütüphaneler CDN üzerinden yüklenir.

```bash
python -m http.server 8080
```

Ardından tarayıcıda **http://localhost:8080** adresini açın.

## 📁 Proje Yapısı

```
├── index.html        sayfa yapısı ve SEO etiketleri
├── css/style.css     tasarım
├── js/
│   ├── config.js     iletişim bilgileri
│   ├── models.js     Three.js araç modelleri
│   ├── hero.js       giriş bölümündeki 3B sahne
│   ├── fleet.js      filo bölümü sahneleri
│   └── main.js       animasyonlar, menü ve form
└── assets/           logo ve görseller
```

## 📄 Lisans

Tüm hakları saklıdır. Bu depo yalnızca inceleme ve portfolyo amacıyla yayınlanmıştır. Ayrıntılar için [LICENSE](LICENSE) dosyasına bakın.

---

<div align="center">

**RERO** · Diyarbakır, Türkiye

[![GitHub](https://img.shields.io/badge/GitHub-WHY--RERO-181717?style=flat-square&logo=github)](https://github.com/WHY-RERO)
[![Web](https://img.shields.io/badge/Web-why--reronuzzz.com-0A66C2?style=flat-square&logo=googlechrome&logoColor=white)](https://why-reronuzzz.com)

</div>
