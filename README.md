<div align="center">

<img src="assets/logo.jpg" alt="Platform 48" width="120">

# Platform 48

### Aerial Platform Rental · Corporate Website

Corporate website for **Platform 48**, a company in Muğla, Türkiye offering bucket, scissor and articulating boom lift (manlift) rentals.
Features real-time, code-generated 3D vehicle models and cinematic scroll animations.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-000000?style=for-the-badge&logo=three.js&logoColor=white)
![GSAP](https://img.shields.io/badge/GSAP-88CE02?style=for-the-badge&logo=greensock&logoColor=black)

</div>

---

## ✨ Features

| | |
|---|---|
| 🏗️ **3D models** | Rotatable lift and crane models built entirely in code; no external model files |
| 🎬 **Animations** | Section transitions and text effects with GSAP ScrollTrigger |
| 🚚 **Content** | Vehicle fleet, service areas, workflow steps and contact form |
| 📞 **Quick contact** | Sticky WhatsApp and phone buttons |
| 🔍 **SEO** | `LocalBusiness` JSON-LD structured data and meta tags |
| 📱 **Responsive** | Mobile-friendly layout with WebP images |

## ⚙️ Configuration

All contact details are managed in one file: `js/config.js`

```js
window.SITE_CONFIG = {
  phoneDisplay: "0 5xx xxx xx xx",
  phoneRaw: "+905xxxxxxxxx",
  whatsapp: "905xxxxxxxxx",
  email: "info@example.com",
  address: "Menteşe / MUĞLA"
};
```

> [!NOTE]
> The phone number also appears in the JSON-LD block inside `index.html`. Update it there too if the number changes.

## 🚀 Running

There is no build step; libraries are loaded from a CDN.

```bash
python -m http.server 8080
```

Then open **http://localhost:8080** in your browser.

## 📁 Project Structure

```
├── index.html        page structure and SEO tags
├── css/style.css     styles
├── js/
│   ├── config.js     contact details
│   ├── models.js     Three.js vehicle models
│   ├── hero.js       3D scene in the hero section
│   ├── fleet.js      fleet section scenes
│   └── main.js       animations, menu and form
└── assets/           logo and images
```

## 📄 License

All rights reserved. This repository is published for viewing and portfolio purposes only. See [LICENSE](LICENSE) for details.

---

<div align="center">

**RERO** · Diyarbakır, Türkiye

[![GitHub](https://img.shields.io/badge/GitHub-WHY--RERO-181717?style=flat-square&logo=github)](https://github.com/WHY-RERO)
[![Web](https://img.shields.io/badge/Web-why--reronuzzz.com-0A66C2?style=flat-square&logo=googlechrome&logoColor=white)](https://why-reronuzzz.com)

</div>
