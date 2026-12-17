(function () {
  const FLEET = {
    truck: {
      kicker: 'Kamyon Üstü',
      title: 'Sepetli Platform',
      option: 'Sepetli Platform (Kamyon Üstü)',
      desc: 'Karayolunda hızla hareket eden, dakikalar içinde kurulan kamyon üstü sepetli platformlar. Yüksek cephe, çatı, direk ve tabela işlerinde 48 metreye kadar güvenli çalışma imkânı.',
      specs: [['Çalışma Yüksekliği', '22 – 48 m'], ['Yatay Erişim', '25 m\'ye kadar'], ['Sepet Kapasitesi', '230 – 400 kg'], ['Kule Dönüşü', '360°'], ['Kurulum Süresi', '~10 dakika']],
      models: ['22 m', '27 m', '32 m', '38 m', '45 m', '48 m'],
      uses: ['Yüksek bina cephe işleri', 'Tabela & reklam montajı', 'Elektrik & aydınlatma direkleri', 'Ağaç budama'],
      photo: 'assets/img/hizmet-sepetli.webp',
      maxH: 48, cam: { y: 5.5, r: 17, ty: 2.4, lift: 6.5 }
    },
    scissor: {
      kicker: 'Akülü / Elektrikli',
      title: 'Makaslı Platform',
      option: 'Makaslı Platform',
      desc: 'Geniş çalışma platformu ve yüksek taşıma kapasitesiyle birden fazla kişinin malzemesiyle birlikte çalışabildiği, sessiz ve sıfır emisyonlu makaslı platformlar.',
      specs: [['Çalışma Yüksekliği', '8 – 16 m'], ['Platform Kapasitesi', '230 – 450 kg'], ['Platform Uzatma', '0,9 m'], ['Enerji', 'Akülü, sıfır emisyon'], ['Teker', 'İz bırakmayan']],
      models: ['8 m', '10 m', '12 m', '14 m', '16 m'],
      uses: ['AVM, fabrika ve depo içi', 'Tavan & tesisat işleri', 'Asma tavan / alçıpan', 'Raf ve aydınlatma montajı'],
      photo: 'assets/img/hizmet-makasli.webp',
      maxH: 16, cam: { y: 3.2, r: 7, ty: 1.3, lift: 2.6 }
    },
    articulated: {
      kicker: 'Manlift / Dizel & Akülü',
      title: 'Eklemli Platform',
      option: 'Eklemli Platform (Manlift)',
      desc: 'Eklemli bom yapısı sayesinde engellerin üzerinden aşarak ulaşılması zor noktalara erişir. Arazi tipi 4x4 modeller engebeli şantiye zeminlerinde rahatça çalışır.',
      specs: [['Çalışma Yüksekliği', '16 – 26 m'], ['Yatay Erişim', '17 m\'ye kadar'], ['Sepet Kapasitesi', '230 kg'], ['Çekiş', '4x4 arazi tipi'], ['Kule Dönüşü', '360°']],
      models: ['16 m', '20 m', '22 m', '26 m'],
      uses: ['Engel üzerinden erişim', 'Şantiye & arazi işleri', 'Çelik konstrüksiyon', 'Cephe & cam işleri'],
      photo: 'assets/img/hizmet-manlift.webp',
      maxH: 26, cam: { y: 5.2, r: 17, ty: 2.4, lift: 4.4 }
    }
  };
  window.FLEET = FLEET;

  const tabs = document.querySelectorAll('.fleet__tab');
  const panel = document.getElementById('fleetPanel');
  const el = id => document.getElementById(id);
  const range = el('liftRange'), rangeOut = el('liftValue');
  let current = 'articulated';

  function fillPanel(key) {
    const d = FLEET[key];
    el('fleetKicker').textContent = d.kicker;
    el('fleetTitle').textContent = d.title;
    el('fleetDesc').textContent = d.desc;
    el('fleetSpecs').innerHTML = d.specs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    el('fleetModels').innerHTML = d.models.map(m => `<span class="chip">${m}</span>`).join('');
    el('fleetUses').innerHTML = d.uses.map(u => `<li>${u}</li>`).join('');
    const photo = el('fleetPhoto');
    if (photo) { photo.src = d.photo; photo.alt = d.title; }
  }

  const canvas = document.getElementById('fleetCanvas');
  const stage = canvas && canvas.parentElement;
  let viewer = null;

  function initViewer() {
    if (!window.THREE || !window.Models) return null;
    let renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true }); }
    catch (e) { return null; }
    const T = THREE;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 900 ? 1.15 : 1.25));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.shadowMap.autoUpdate = false;
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;

    const scene = new T.Scene();
    const camera = new T.PerspectiveCamera(36, 1, 0.1, 200);

    scene.add(new T.HemisphereLight(0xbfd0e0, 0x101010, 0.7));
    const key = new T.SpotLight(0xffffff, 1.6, 80, 0.6, 0.5, 1);
    key.position.set(10, 24, 14); key.castShadow = true;
    key.shadow.mapSize.set(768, 768);
    scene.add(key);
    const fill = new T.DirectionalLight(0xf6b40e, 0.6); fill.position.set(-12, 6, -6); scene.add(fill);
    const back = new T.DirectionalLight(0x5b86ff, 0.6); back.position.set(0, 10, -16); scene.add(back);

    const floor = new T.Mesh(new T.CircleGeometry(14, 96), new T.MeshStandardMaterial({ color: 0x15171b, roughness: 0.8, metalness: 0.2 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const ringMat = new T.MeshBasicMaterial({ color: 0xf6b40e, transparent: true, opacity: 0.7 });
    const ring = new T.Mesh(new T.RingGeometry(13.7, 14, 128), ringMat); ring.rotation.x = -Math.PI / 2; ring.position.y = 0.01; scene.add(ring);
    const ring2 = new T.Mesh(new T.RingGeometry(6, 6.05, 128), new T.MeshBasicMaterial({ color: 0xf6b40e, transparent: true, opacity: 0.25 }));
    ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.01; scene.add(ring2);

    const mats = Models.materials();
    const machines = {
      truck: Models.truck(mats),
      scissor: Models.scissor(mats),
      articulated: Models.manlift(mats)
    };
    const clamp = v => Math.max(0, Math.min(1, v));
    const apply = {
      truck: (m, t) => m.update({
        out: clamp(t / 0.15), down: clamp((t - 0.1) / 0.12),
        angle: clamp((t - 0.2) / 0.8) * 1.03, ext: clamp((t - 0.45) / 0.55),
        turret: clamp((t - 0.2) / 0.8) * 0.9
      }),
      scissor: (m, t) => m.update(t),
      articulated: (m, t) => m.update(t)
    };
    const offsets = { truck: new T.Vector3(1.5, 0, 0), scissor: new T.Vector3(0, 0, 0), articulated: new T.Vector3(-2, 0, 0) };
    const tmp = new T.Vector3();
    Object.keys(machines).forEach(k => {
      const m = machines[k];
      m.root.position.copy(offsets[k]);
      scene.add(m.root);
      apply[k](m, 1); m.root.updateMatrixWorld(true);
      m.basket.getWorldPosition(tmp); m.maxY = tmp.y;
      apply[k](m, 0); m.root.updateMatrixWorld(true);
      m.basket.getWorldPosition(tmp); m.minY = tmp.y;
      m.root.visible = k === current;
    });

    let controls = null;
    if (T.OrbitControls) {
      controls = new T.OrbitControls(camera, canvas);
      controls.enableDamping = true;
      controls.enableZoom = false;
      controls.enablePan = false;
      controls.autoRotate = true;
      controls.autoRotateSpeed = 0.7;
      controls.minPolarAngle = 0.5;
      controls.maxPolarAngle = 1.45;
    }
    const camState = Object.assign({}, FLEET[current].cam);
    function placeCam(initial) {
      const c = FLEET[current].cam;
      if (initial || !window.gsap) Object.assign(camState, c);
      else gsap.to(camState, Object.assign({ duration: 1.2, ease: 'power3.inOut' }, c));
    }
    camera.position.set(14, 6, 20);
    placeCam(true);
    renderer.compile(scene, camera);

    function resize() {
      const w = stage.clientWidth, h = stage.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', resize); resize();

    let visible = true, running = false, lastShadowLift = -1;
    const wake = () => { if (!running && visible && !document.hidden) { running = true; requestAnimationFrame(tick); } };
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; wake(); }, { rootMargin: '100px 0px' }).observe(stage);
    }
    document.addEventListener('visibilitychange', wake);

    let lift = 0, liftTarget = 0, manualUntil = 0;
    const clock = new T.Clock();
    const sm = x => x * x * (3 - 2 * x);
    function autoLift(time) {
      const p = (time * 0.09) % 1;
      if (p < 0.08) return 0;
      if (p < 0.45) return sm((p - 0.08) / 0.37);
      if (p < 0.6) return 1;
      if (p < 0.95) return 1 - sm((p - 0.6) / 0.35);
      return 0;
    }
    let lastLabel = '';
    function tick() {
      if (!visible || document.hidden) { running = false; return; }
      requestAnimationFrame(tick);
      const time = clock.getElapsedTime();
      if (performance.now() > manualUntil) {
        liftTarget = autoLift(time);
        range.value = Math.round(liftTarget * 100);
      }
      lift += (liftTarget - lift) * 0.12;
      const m = machines[current];
      apply[current](m, lift);
      if (m.workLight) m.workLight.intensity = lift * 1.4;
      mats.beacon.emissiveIntensity = Math.sin(time * 9) > 0 ? 2.4 : 0.15;
      ring.material.opacity = 0.5 + Math.sin(time * 2) * 0.2;

      m.basket.getWorldPosition(tmp);
      const ratio = (tmp.y - m.minY) / (m.maxY - m.minY);
      const label = Math.round(Math.max(0, ratio) * FLEET[current].maxH) + ' m';
      if (label !== lastLabel) { rangeOut.textContent = label; lastLabel = label; }

      if (controls) {
        controls.target.set(0, camState.ty + lift * camState.lift, 0);
        const dir = tmp.subVectors(camera.position, controls.target);
        dir.y = 0; dir.normalize();
        const rr = camState.r + lift * camState.lift * 1.2;
        camera.position.set(controls.target.x + dir.x * rr, camState.y + lift * camState.lift * 0.8, controls.target.z + dir.z * rr);
        controls.update();
      } else {
        const a = time * 0.2;
        camera.position.set(Math.sin(a) * camState.r, camState.y, Math.cos(a) * camState.r);
        camera.lookAt(0, camState.ty, 0);
      }
      if (Math.abs(lift - lastShadowLift) > 0.004) { renderer.shadowMap.needsUpdate = true; lastShadowLift = lift; }
      renderer.render(scene, camera);
    }
    wake();

    range.addEventListener('input', () => {
      liftTarget = range.value / 100;
      manualUntil = performance.now() + 6000;
    });

    return {
      show(key, silent) {
        Object.keys(machines).forEach(k => { machines[k].root.visible = k === key; });
        lastShadowLift = -1;
        const r = machines[key].root;
        lift = 0;
        if (silent) { placeCam(true); return; }
        if (window.gsap) {
          gsap.fromTo(r.scale, { x: 0.6, y: 0.6, z: 0.6 }, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'back.out(1.6)' });
          gsap.fromTo(r.rotation, { y: -1.2 }, { y: 0, duration: 1.1, ease: 'power3.out' });
        }
        placeCam(false);
      }
    };
  }

  function select(key, fromUser) {
    if (!FLEET[key]) return;
    current = key;
    tabs.forEach(t => t.classList.toggle('is-active', t.dataset.machine === key));
    fillPanel(key);
    if (window.gsap && fromUser) {
      gsap.fromTo(panel, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' });
      gsap.from(panel.querySelectorAll('.spec > div, .chip, .fleet__uses li'), { opacity: 0, y: 10, stagger: 0.03, duration: 0.4, ease: 'power2.out' });
    }
    if (viewer) viewer.show(key);
  }

  fillPanel(current);
  if (canvas) {
    const boot = () => {
      if (viewer) return;
      viewer = initViewer();
      if (!viewer) stage.classList.add('no-webgl');
      else viewer.show(current, true);
    };
    const idle = window.requestIdleCallback || (cb => setTimeout(cb, 200));
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
      if (es.some(e => e.isIntersecting)) { io.disconnect(); boot(); }
    }, { rootMargin: '600px 0px' }) : null;
    if (io) io.observe(stage);
    window.addEventListener('load', () => setTimeout(() => idle(() => { if (io) io.disconnect(); boot(); }, { timeout: 3000 }), 5500));
  }

  tabs.forEach(t => t.addEventListener('click', () => select(t.dataset.machine, true)));
  document.querySelectorAll('a[data-machine]').forEach(a => a.addEventListener('click', () => select(a.dataset.machine, true)));

  const cta = document.getElementById('fleetCta');
  const sel = document.getElementById('machineSelect');
  if (cta && sel) cta.addEventListener('click', () => { sel.value = FLEET[current].option; });
})();
