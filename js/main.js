(function () {
  const cfg = window.SITE_CONFIG || {};
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);
  if (hasGsap) gsap.registerPlugin(ScrollTrigger);
  document.documentElement.classList.add(hasGsap && !reduced ? 'js-anim' : 'no-anim');

  $$('[data-cfg]').forEach(n => { if (cfg[n.dataset.cfg]) n.textContent = cfg[n.dataset.cfg]; });
  const waText = encodeURIComponent('Merhaba, Platform 48 web sitesinden ulaşıyorum. Platform kiralama hakkında bilgi almak istiyorum.');
  $$('[data-href]').forEach(n => {
    const t = n.dataset.href;
    if (t === 'tel') n.href = 'tel:' + (cfg.phoneRaw || '');
    if (t === 'mail') n.href = 'mailto:' + (cfg.email || '');
    if (t === 'wa') { n.href = 'https://wa.me/' + (cfg.whatsapp || '') + '?text=' + waText; n.target = '_blank'; n.rel = 'noopener'; }
  });
  $('#year').textContent = new Date().getFullYear();

  const header = $('#header'), burger = $('#burger'), nav = $('#nav');
  const progress = $('#scrollProgress');
  let maxScroll = 1, scrollQueued = false, wasScrolled = null;
  const measure = () => { maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); };
  function onScroll() {
    scrollQueued = false;
    const y = window.scrollY;
    const s = y > 40;
    if (s !== wasScrolled) { header.classList.toggle('is-scrolled', s); wasScrolled = s; }
    progress.style.transform = `scaleX(${Math.min(1, y / maxScroll)})`;
  }
  window.addEventListener('scroll', () => { if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  measure(); onScroll();

  function closeMenu() {
    document.body.classList.remove('menu-open');
    burger.setAttribute('aria-expanded', 'false');
  }
  burger.addEventListener('click', () => {
    const open = document.body.classList.toggle('menu-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('a', nav).forEach(a => a.addEventListener('click', closeMenu));

  const navLinks = $$('.nav a[href^="#"]');
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) navLinks.forEach(a => a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => io.observe(s));

  function splitWords(el) {
    const walk = node => {
      Array.from(node.childNodes).forEach(ch => {
        if (ch.nodeType === 3) {
          const frag = document.createDocumentFragment();
          ch.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const i = document.createElement('span'); i.className = 'wi'; i.textContent = part;
            w.appendChild(i); frag.appendChild(w);
          });
          node.replaceChild(frag, ch);
        } else if (ch.nodeType === 1) walk(ch);
      });
    };
    walk(el);
  }

  const pre = $('#preloader'), bar = $('#preloaderBar'), pct = $('#preloaderPct');
  let loaded = false, minDone = false, started = false;
  const t0 = performance.now();
  (function loop() {
    const p = Math.min(1, (performance.now() - t0) / 1100);
    const shown = loaded ? p : Math.min(p, 0.85);
    bar.style.width = (shown * 100) + '%';
    pct.textContent = Math.round(shown * 48);
    if (p >= 1) minDone = true;
    if (loaded && minDone) return finish();
    requestAnimationFrame(loop);
  })();
  window.addEventListener('load', () => { loaded = true; });
  setTimeout(() => { loaded = true; }, 6000);

  function finish() {
    if (started) return; started = true;
    pct.textContent = 48; bar.style.width = '100%';
    pre.classList.add('is-done');
    setTimeout(() => pre.remove(), 1000);
    if (window.Hero) window.Hero.start();
    introText();
  }

  function introText() {
    if (!hasGsap || reduced) return;
    const tl = gsap.timeline({ delay: 0.25 });
    tl.from('.hero-word', { yPercent: 115, rotate: 4, duration: 1.1, stagger: 0.12, ease: 'power4.out' })
      .from('.hero-anim', { opacity: 0, y: 30, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, '-=0.7')
      .from('.header', { y: -30, opacity: 0, duration: 0.8, ease: 'power3.out' }, 0)
      .from('.scroll-cue', { opacity: 0, y: 20, duration: 0.6 }, '-=0.3');
  }

  if (hasGsap && !reduced) {

    ScrollTrigger.create({
      trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true,
      onUpdate: self => window.Hero && window.Hero.setScroll(self.progress)
    });
    gsap.to('.hero__text', { yPercent: -18, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });

    $$('.split').forEach(el => {
      splitWords(el);
      gsap.from($$('.wi', el), {
        yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.05, clearProps: 'transform',
        onStart: () => el.classList.add('is-splitting'), onComplete: () => el.classList.remove('is-splitting'),
        scrollTrigger: { trigger: el, start: 'top 88%' }
      });
    });

    ScrollTrigger.batch('.reveal', {
      start: 'top 90%',
      onEnter: batch => gsap.to(batch, { opacity: 1, y: 0, duration: 0.9, stagger: 0.08, ease: 'power3.out', overwrite: true })
    });

    $$('.counter').forEach(c => {
      const to = +c.dataset.to;
      const o = { v: 0 };
      gsap.to(o, {
        v: to, duration: 2, ease: 'power2.out',
        scrollTrigger: { trigger: c, start: 'top 90%' },
        onUpdate: () => { c.textContent = Math.round(o.v); }
      });
    });

    gsap.fromTo('#processLine', { scaleX: 0 }, {
      scaleX: 1, ease: 'none',
      scrollTrigger: { trigger: '.process__track', start: 'top 75%', end: 'bottom 55%', scrub: true }
    });
    $$('.step').forEach((s, i) => {
      ScrollTrigger.create({ trigger: '.process__track', start: () => `top+=${i * 60} 70%`, onEnter: () => s.classList.add('is-on'), onLeaveBack: () => s.classList.remove('is-on') });
    });

    gsap.from('.districts li', { opacity: 0, scale: 0.6, duration: 0.6, stagger: 0.05, ease: 'back.out(2)', scrollTrigger: { trigger: '.districts', start: 'top 85%' } });

    gsap.to('.about__card--float', { y: -60, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.to('.about__ring', { rotate: 180, ease: 'none', scrollTrigger: { trigger: '.about', start: 'top bottom', end: 'bottom top', scrub: true } });

    window.addEventListener('load', () => {
      const idle = window.requestIdleCallback || (cb => setTimeout(cb, 200));
      setTimeout(() => idle(() => ScrollTrigger.refresh(), { timeout: 2000 }), 4800);
    });
  } else {
    $$('.counter').forEach(c => { c.textContent = c.dataset.to; });
    $$('.step').forEach(s => s.classList.add('is-on'));
  }

  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (fine && !reduced) {
    $$('.tilt').forEach(card => {
      let r = null, ev = null, queued = false;
      const apply = () => {
        queued = false;
        if (!r || !ev) return;
        const x = (ev.clientX - r.left) / r.width - 0.5;
        const y = (ev.clientY - r.top) / r.height - 0.5;
        card.style.transform = `perspective(900px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(0)`;
        card.style.setProperty('--mx', (x + 0.5) * 100 + '%');
        card.style.setProperty('--my', (y + 0.5) * 100 + '%');
      };
      card.addEventListener('pointerenter', () => { r = card.getBoundingClientRect(); });
      card.addEventListener('pointermove', e => {
        ev = e;
        if (!r) r = card.getBoundingClientRect();
        if (!queued) { queued = true; requestAnimationFrame(apply); }
      });
      card.addEventListener('pointerleave', () => { r = null; ev = null; card.style.transform = ''; });
    });

    $$('.magnetic').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
        b.style.transform = `translate(${x * 0.18}px, ${y * 0.25}px)`;
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  }

  const faqs = $$('.faq-item');
  faqs.forEach(d => d.addEventListener('toggle', () => {
    if (d.open) faqs.forEach(o => { if (o !== d) o.open = false; });
  }));

  const form = $('#quoteForm'), note = $('#formNote');
  const days = $('#daysRange'), daysOut = $('#daysOut');
  const dateInput = form.elements.date;
  dateInput.min = new Date().toISOString().slice(0, 10);
  const updDays = () => { daysOut.textContent = days.value + (days.value === '30' ? '+ gün' : ' gün'); };
  days.addEventListener('input', updDays); updDays();

  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = form.elements;
    let ok = true;
    ['name', 'phone'].forEach(n => {
      const valid = n === 'phone' ? f[n].value.replace(/\D/g, '').length >= 10 : f[n].value.trim().length > 1;
      f[n].closest('.field').classList.toggle('is-error', !valid);
      if (!valid) ok = false;
    });
    if (!ok) {
      note.textContent = 'Lütfen adınızı ve geçerli bir telefon numarası girin.';
      note.classList.add('is-error');
      if (hasGsap) gsap.fromTo(form, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1,0.3)' });
      return;
    }
    note.classList.remove('is-error');
    const dateTxt = f.date.value ? new Date(f.date.value).toLocaleDateString('tr-TR') : 'Belirtilmedi';
    const msg = [
      '*Platform 48 – Teklif Talebi*',
      '',
      'Ad Soyad: ' + f.name.value.trim(),
      'Telefon: ' + f.phone.value.trim(),
      'Makine: ' + f.machine.value,
      'Yükseklik: ' + f.height.value,
      'İlçe: ' + f.district.value,
      'Başlangıç: ' + dateTxt,
      'Süre: ' + daysOut.textContent,
      f.note.value.trim() ? 'Açıklama: ' + f.note.value.trim() : ''
    ].filter(Boolean).join('\n');
    window.open('https://wa.me/' + (cfg.whatsapp || '') + '?text=' + encodeURIComponent(msg), '_blank', 'noopener');
    note.textContent = 'Teşekkürler! WhatsApp açılıyor, mesajı göndermeniz yeterli.';
  });
  $$('input, textarea', form).forEach(i => i.addEventListener('input', () => i.closest('.field').classList.remove('is-error')));
})();
