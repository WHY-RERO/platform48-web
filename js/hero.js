(function () {
  const hero = document.getElementById('hero');
  const canvas = document.getElementById('heroCanvas');
  const gaugeValue = document.getElementById('gaugeValue');
  const gaugeFill = document.getElementById('gaugeFill');

  const api = { ready: false, start() {}, setScroll() {} };
  window.Hero = api;

  if (!window.THREE || !window.Models || !canvas) { hero.classList.add('no-webgl'); return; }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  } catch (e) { hero.classList.add('no-webgl'); return; }

  const T = THREE;
  const isSmall = window.matchMedia('(max-width: 900px)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let dpr = Math.min(window.devicePixelRatio, isSmall ? 1.1 : 1.25);
  const minDpr = Math.min(window.devicePixelRatio, isSmall ? 0.8 : 1);
  renderer.setPixelRatio(dpr);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;

  const scene = new T.Scene();
  const FOG = 0x15131a;
  scene.fog = new T.Fog(FOG, 40, 150);

  const sky = new T.Mesh(new T.SphereGeometry(320, 48, 24), new T.ShaderMaterial({
    side: T.BackSide, depthWrite: false, fog: false,
    uniforms: { sun: { value: new T.Vector3(-0.55, 0.05, -1).normalize() } },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: [
      'uniform vec3 sun; varying vec3 vP;',
      'void main(){',
      '  vec3 d = normalize(vP); float h = d.y;',
      '  vec3 top = vec3(0.035,0.045,0.085);',
      '  vec3 mid = vec3(0.16,0.11,0.2);',
      '  vec3 hor = vec3(0.85,0.42,0.16);',
      '  vec3 c = mix(hor, mid, smoothstep(0.0, 0.16, h));',
      '  c = mix(c, top, smoothstep(0.12, 0.6, h));',
      '  float s = max(dot(d, sun), 0.0);',
      '  c += vec3(1.0,0.55,0.2) * pow(s, 18.0) * 0.55 + vec3(1.0,0.8,0.5) * pow(s, 400.0) * 1.2;',
      '  c = mix(c, vec3(0.08,0.07,0.09), smoothstep(0.0, -0.08, h));',
      '  gl_FragColor = vec4(c, 1.0);',
      '}'
    ].join('\n')
  }));
  scene.add(sky);

  const starGeo = new T.BufferGeometry();
  const sp3 = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) {
    const u = Math.random() * Math.PI * 2, v = 0.25 + Math.random() * 0.75;
    sp3[i * 3] = Math.cos(u) * Math.sqrt(1 - v * v) * 300;
    sp3[i * 3 + 1] = v * 300;
    sp3[i * 3 + 2] = Math.sin(u) * Math.sqrt(1 - v * v) * 300;
  }
  starGeo.setAttribute('position', new T.BufferAttribute(sp3, 3));
  scene.add(new T.Points(starGeo, new T.PointsMaterial({ color: 0xffffff, size: 0.7, transparent: true, opacity: 0.55, fog: false, depthWrite: false })));

  const camera = new T.PerspectiveCamera(38, 1, 0.1, 700);

  scene.add(new T.HemisphereLight(0xb4c3e0, 0x2a1d12, 0.75));
  const key = new T.DirectionalLight(0xffd2a1, 1.5);
  key.position.set(-18, 22, -8);
  key.castShadow = true;
  key.shadow.mapSize.set(isSmall ? 512 : 1024, isSmall ? 512 : 1024);
  Object.assign(key.shadow.camera, { left: -17, right: 17, top: 20, bottom: -14, near: 5, far: 70 });
  key.shadow.bias = -0.0005;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  const fillL = new T.DirectionalLight(0x6f8dff, 0.55);
  fillL.position.set(18, 10, 16);
  scene.add(fillL);

  const glowTex = (function () {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const x = c.getContext('2d');
    const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    return new T.CanvasTexture(c);
  })();
  function glowSprite(color, size, opacity) {
    const sp = new T.Sprite(new T.SpriteMaterial({ map: glowTex, color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false, fog: false }));
    sp.scale.set(size, size, 1);
    return sp;
  }
  function lightPool(color, size, opacity) {
    const m = new T.Mesh(new T.PlaneGeometry(size, size), new T.MeshBasicMaterial({ map: glowTex, color, transparent: true, opacity, blending: T.AdditiveBlending, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.y = 0.03;
    return m;
  }
  const pool = lightPool(0xf6b40e, 16, 0.22); pool.position.set(1.5, 0.03, 1); scene.add(pool);

  const groundTex = (function () {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const x = c.getContext('2d');
    x.fillStyle = '#1a1b1f'; x.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 2600; i++) {
      const g = 20 + Math.random() * 22 | 0;
      x.fillStyle = `rgba(${g},${g},${g + 3},${Math.random() * 0.5})`;
      x.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
    }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(60, 60); t.encoding = T.sRGBEncoding;
    return t;
  })();
  const ground = new T.Mesh(new T.PlaneGeometry(500, 500), new T.MeshStandardMaterial({ map: groundTex, roughness: 0.95, metalness: 0.05 }));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(ground);
  const grid = new T.GridHelper(180, 90, 0xf6b40e, 0x2a2d33);
  grid.material.transparent = true; grid.material.opacity = 0.08; grid.position.y = 0.01;
  scene.add(grid);
  const ringMat = new T.MeshBasicMaterial({ color: 0xf6b40e, transparent: true, opacity: 0.5, side: T.DoubleSide });
  const ring = new T.Mesh(new T.RingGeometry(5.4, 5.52, 128), ringMat);
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; scene.add(ring);
  const ring2 = new T.Mesh(new T.RingGeometry(7, 7.04, 128), ringMat.clone());
  ring2.material.opacity = 0.22; ring2.rotation.x = -Math.PI / 2; ring2.position.y = 0.02; scene.add(ring2);

  function windowTex() {
    const c = document.createElement('canvas'); c.width = 64; c.height = 128;
    const x = c.getContext('2d');
    x.fillStyle = '#000'; x.fillRect(0, 0, 64, 128);
    for (let r = 0; r < 16; r++) for (let k = 0; k < 8; k++) {
      if (Math.random() < 0.28) {
        x.fillStyle = Math.random() < 0.82
          ? `rgba(255,${190 + (Math.random() * 50 | 0)},${90 + (Math.random() * 60 | 0)},${0.45 + Math.random() * 0.55})`
          : 'rgba(160,195,255,.7)';
        x.fillRect(k * 8 + 2, r * 8 + 2, 4, 5);
      }
    }
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
  }
  const texes = [windowTex(), windowTex(), windowTex(), windowTex()];
  const cityMats = texes.map(t => new T.MeshStandardMaterial({ color: 0x14151b, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.7, roughness: 0.8 }));
  const rnd = (a, b) => a + Math.random() * (b - a);
  const city = new T.Group(); scene.add(city);
  for (let i = 0; i < 64; i++) {
    const back = i < 46;
    const w = rnd(4, 9), d = rnd(4, 9), h = rnd(6, 30);
    const b = new T.Mesh(new T.BoxGeometry(w, h, d), cityMats[i % cityMats.length]);
    if (back) b.position.set(rnd(-90, 90), h / 2, rnd(-95, -40));
    else b.position.set((Math.random() < 0.5 ? -1 : 1) * rnd(34, 70), h / 2, rnd(-30, 10));
    city.add(b);
  }
  Models.bake(city, false);

  function facadeTex() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const x = c.getContext('2d');
    const g = x.createLinearGradient(0, 0, 0, 512);
    g.addColorStop(0, '#2b3442'); g.addColorStop(1, '#141a22');
    x.fillStyle = g; x.fillRect(0, 0, 512, 512);
    const cols = 8, rows = 8, cw = 512 / cols, rh = 512 / rows;
    for (let r = 0; r < rows; r++) for (let k = 0; k < cols; k++) {
      const lit = Math.random() < 0.22;
      x.fillStyle = lit ? `rgba(255,${170 + (Math.random() * 50 | 0)},${90 + (Math.random() * 40 | 0)},${0.5 + Math.random() * 0.4})` : `rgba(120,150,190,${0.08 + Math.random() * 0.12})`;
      x.fillRect(k * cw + 5, r * rh + 6, cw - 10, rh - 14);
    }
    x.fillStyle = '#8b9099';
    for (let r = 0; r <= rows; r++) x.fillRect(0, r * rh - 3, 512, 6);
    for (let k = 0; k <= cols; k++) x.fillRect(k * cw - 2, 0, 4, 512);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
  }
  function facadeEmit(src) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const x = c.getContext('2d'); x.drawImage(src.image, 0, 0);
    const d = x.getImageData(0, 0, 512, 512), p = d.data;
    for (let i = 0; i < p.length; i += 4) { if (!(p[i] > p[i + 2] + 40)) { p[i] = p[i + 1] = p[i + 2] = 0; } }
    x.putImageData(d, 0, 0);
    const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
  }
  const fTex = facadeTex();
  const facadeMat = new T.MeshStandardMaterial({ map: fTex, emissive: 0xffffff, emissiveMap: facadeEmit(fTex), emissiveIntensity: 0.55, metalness: 0.65, roughness: 0.18 });
  const concrete = new T.MeshStandardMaterial({ color: 0xb9b4aa, roughness: 0.85 });
  const site = new T.Group(); site.position.set(1, 0, -11.5); scene.add(site);
  const BW = 14, BH = 22, BD = 8;
  const tower = new T.Mesh(new T.BoxGeometry(BW, BH, BD), facadeMat);
  tower.position.y = BH / 2; tower.castShadow = tower.receiveShadow = true; site.add(tower);
  for (let f = 0; f <= 8; f++) {
    const slab = new T.Mesh(new T.BoxGeometry(BW + 0.5, 0.22, BD + 0.5), concrete);
    slab.position.y = f * (BH / 8); slab.castShadow = slab.receiveShadow = true; site.add(slab);
  }
  [-1, 1].forEach(s => {
    const fin = new T.Mesh(new T.BoxGeometry(0.6, BH + 1.4, BD + 0.8), concrete);
    fin.position.set(s * (BW / 2 + 0.3), (BH + 1.4) / 2, 0); fin.castShadow = true; site.add(fin);
  });
  const crown = new T.Mesh(new T.BoxGeometry(BW + 1.2, 1.2, BD + 0.8), concrete);
  crown.position.y = BH + 0.8; site.add(crown);
  const redLightMat = new T.MeshBasicMaterial({ color: 0xff2a1a });
  const redLight = new T.Mesh(new T.SphereGeometry(0.2, 10, 10), redLightMat);
  redLight.position.set(BW / 2, BH + 1.6, BD / 2); site.add(redLight);
  Models.bake(site);
  const redGlow = glowSprite(0xff3a1a, 2.2, 0.9); redGlow.position.set(1 + BW / 2, BH + 1.6, -11.5 + BD / 2); scene.add(redGlow);

  const side = new T.Mesh(new T.BoxGeometry(9, 9, 7), new T.MeshStandardMaterial({ color: 0x3a3a40, emissive: 0xffffff, emissiveMap: texes[1], emissiveIntensity: 0.5, roughness: 0.7 }));
  side.position.set(-14, 4.5, -11); side.castShadow = side.receiveShadow = true; scene.add(side);

  const poleMat = new T.MeshStandardMaterial({ color: 0x2b2e34, metalness: 0.7, roughness: 0.4 });
  const lampMat = new T.MeshBasicMaterial({ color: 0xffd58a });
  const props = new T.Group(); scene.add(props);
  [[-9, 6], [12, 6]].forEach(([x, z]) => {
    const g = new T.Group(); g.position.set(x, 0, z); props.add(g);
    const p = new T.Mesh(new T.CylinderGeometry(0.08, 0.12, 6, 10), poleMat); p.position.y = 3; p.castShadow = true; g.add(p);
    const arm = new T.Mesh(new T.BoxGeometry(1.2, 0.08, 0.08), poleMat); arm.position.set(-0.55, 5.95, 0); g.add(arm);
    const lamp = new T.Mesh(new T.BoxGeometry(0.5, 0.1, 0.22), lampMat); lamp.position.set(-1.05, 5.88, 0); g.add(lamp);
    const halo = glowSprite(0xffc27a, 2.6, 0.75); halo.position.set(x - 1.05, 5.8, z); scene.add(halo);
    const lp = lightPool(0xffb35a, 9, 0.28); lp.position.set(x - 1.05, 0.03, z); scene.add(lp);
  });

  const coneMat = new T.MeshStandardMaterial({ color: 0xff6a13, roughness: 0.6 });
  const whiteBand = new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });
  [[4.6, 3.2], [-4.4, 3.2], [4.6, -3], [-4.4, -3], [0, 4.4], [-2.4, 4.4], [2.4, 4.4]].forEach(([x, z]) => {
    const g = new T.Group();
    const c = new T.Mesh(new T.ConeGeometry(0.26, 0.78, 18), coneMat); c.position.y = 0.45; c.castShadow = true; g.add(c);
    const band = new T.Mesh(new T.CylinderGeometry(0.14, 0.18, 0.14, 18), whiteBand); band.position.y = 0.5; g.add(band);
    const base = new T.Mesh(new T.BoxGeometry(0.56, 0.06, 0.56), coneMat); base.position.y = 0.03; base.castShadow = true; g.add(base);
    g.position.set(x, 0, z); props.add(g);
  });
  Models.bake(props);

  const mats = Models.materials();

  const scissor = Models.scissor(mats);
  scissor.update(0.62);
  scissor.root.position.set(-7.6, 0, -4.4);
  scissor.root.rotation.y = 0.05;
  scene.add(scissor.root);
  const sw = Models.worker(); sw.position.set(0.4, 0.16, 0); sw.rotation.y = Math.PI / 2; sw.scale.setScalar(0.95);
  scissor.basket.add(sw);
  scissor.workLight.parent.remove(scissor.workLight);
  const sGlow = glowSprite(0xffc94a, 2.2, 0.55); sGlow.position.set(0, 1.6, 0); scissor.basket.add(sGlow);

  const lift = Models.manlift(mats, { riser: 3.0, boom: 7.2, tele: 6.2 });
  lift.root.position.set(1.2, 0, 0);
  lift.root.rotation.y = 0.15;
  scene.add(lift.root);
  const liftGlow = glowSprite(0xffc94a, 3.2, 0); liftGlow.position.set(0.3, 1.7, 0); lift.basket.add(liftGlow);

  const tmpV = new T.Vector3();
  lift.update({ riser: 1, boom: 1, ext: 1, jib: 1, turret: 0 });
  lift.root.updateMatrixWorld(true);
  lift.basket.getWorldPosition(tmpV);
  const MAX_Y = tmpV.y;
  lift.update({ riser: 0, boom: 0, ext: 0, jib: 0, turret: 0 });
  lift.root.updateMatrixWorld(true);
  lift.basket.getWorldPosition(tmpV);
  const MIN_Y = tmpV.y;

  const S = { riser: 0, boom: 0, ext: 0, jib: 0, turret: 0, camA: 1.25, camR: 40, camY: 9, light: 0 };
  let scrollP = 0, sp = 0;
  const target = new T.Vector3(0.5, 6.8, -2.5);
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', e => {
    mouse.tx = e.clientX / window.innerWidth * 2 - 1;
    mouse.ty = e.clientY / window.innerHeight * 2 - 1;
  }, { passive: true });

  let rMul = 1, lastKey = '';
  function resize() {
    const w = hero.clientWidth, h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (w > 900) { camera.setViewOffset(w, h, -w * 0.16, 0, w, h); rMul = 1; }
    else { camera.setViewOffset(w, h, 0, -h * (camera.aspect < 1 ? 0.19 : 0.14), w, h); rMul = camera.aspect < 1 ? 1.6 : 1.2; }
    camera.updateProjectionMatrix();
    lastKey = '';
  }
  window.addEventListener('resize', resize);
  resize();

  let visible = true, running = false;
  const wake = () => { if (!running && visible && !document.hidden) { running = true; requestAnimationFrame(tick); } };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(es => { visible = es[es.length - 1].isIntersecting; wake(); }).observe(hero);
  }
  document.addEventListener('visibilitychange', wake);

  key.shadow.autoUpdate = false;
  let lastM = -1, lastPose = '', shadowPending = true, sinceShadow = 0;
  let lastRender = 0, slowAcc = 1 / 60, frames = 0, lastDprChange = 0;
  const clock = new T.Clock();
  const near = (a, b) => Math.abs(a - b) < 0.0005;
  function tick() {
    if (!visible || document.hidden) { running = false; return; }
    requestAnimationFrame(tick);
    const t = clock.getElapsedTime();

    mouse.x += (mouse.tx - mouse.x) * 0.06; if (near(mouse.x, mouse.tx)) mouse.x = mouse.tx;
    mouse.y += (mouse.ty - mouse.y) * 0.06; if (near(mouse.y, mouse.ty)) mouse.y = mouse.ty;
    sp += (scrollP - sp) * 0.12; if (near(sp, scrollP)) sp = scrollP;

    const boom = Math.min(1, S.boom + sp * 0.06);
    const ext = S.ext + (1 - S.ext) * sp;
    const pose = [S.riser, boom, ext, S.jib, S.turret].map(v => v.toFixed(4)).join();
    const blinkA = Math.sin(t * 6) > 0, blinkB = Math.sin(t * 3) > 0.3;
    const k = pose + [S.camA, S.camR, S.camY, S.light, mouse.x, mouse.y, sp].map(v => v.toFixed(4)).join() + blinkA + blinkB;
    if (k === lastKey && !shadowPending) return;
    lastKey = k;

    const now = performance.now();
    const gap = now - lastRender; lastRender = now;
    if (gap < 60) {
      slowAcc = slowAcc * 0.92 + gap / 1000 * 0.08;
      if (++frames > 90 && slowAcc > 1 / 40 && dpr > minDpr && now - lastDprChange > 3000) {
        dpr = Math.max(minDpr, dpr - 0.15); renderer.setPixelRatio(dpr); resize(); frames = 0; lastDprChange = now;
      }
    }

    const moved = pose !== lastPose;
    if (moved) {
      lastPose = pose;
      lift.update({ riser: S.riser, boom, ext, jib: S.jib, turret: S.turret });
      shadowPending = true;
    }
    if (shadowPending && (++sinceShadow >= 4 || !moved)) {
      renderer.shadowMap.needsUpdate = true; shadowPending = false; sinceShadow = 0;
    }
    mats.beacon.emissiveIntensity = blinkA ? 2.4 : 0.15;
    lift.workLight.intensity = S.light * 2;
    liftGlow.material.opacity = S.light * 0.8;
    redLightMat.color.setHex(blinkB ? 0xff2a1a : 0x330805);

    const a = S.camA + mouse.x * 0.12 + sp * 0.5;
    const R = S.camR * rMul - sp * 3;
    camera.position.set(
      target.x + Math.sin(a) * R,
      target.y + S.camY - mouse.y * 1.5 + sp * 5,
      target.z + Math.cos(a) * R
    );
    camera.lookAt(target.x, target.y + sp * 3, target.z);

    lift.basket.getWorldPosition(tmpV);
    const m = Math.max(0, Math.min(48, Math.round((tmpV.y - MIN_Y) / (MAX_Y - MIN_Y) * 48)));
    if (m !== lastM) {
      lastM = m;
      if (gaugeValue) gaugeValue.textContent = m;
      if (gaugeFill) gaugeFill.style.height = (m / 48 * 100) + '%';
    }

    renderer.render(scene, camera);
  }
  renderer.compile(scene, camera);
  wake();

  api.ready = true;
  api.start = function () {
    const final = { camA: 0.5, camR: 33, camY: 2.5, riser: 1, boom: 0.86, ext: 0.42, jib: 0.85, turret: 0.62, light: 1 };
    if (reduced || !window.gsap) { Object.assign(S, final); return; }
    const tl = gsap.timeline({ defaults: { ease: 'power3.inOut' } });
    tl.to(S, { camA: final.camA, camR: final.camR, camY: final.camY, duration: 3.8, ease: 'power2.out' }, 0)
      .to(S, { riser: 1, duration: 1.6 }, 0.5)
      .to(S, { turret: final.turret, duration: 2.6 }, 1.2)
      .to(S, { boom: final.boom, duration: 2.6 }, 1.5)
      .to(S, { jib: final.jib, duration: 1.8 }, 2.3)
      .to(S, { ext: final.ext, duration: 2.4 }, 2.8)
      .to(S, { light: 1, duration: 1 }, 3.8);
  };
  api.setScroll = function (p) { scrollP = p; };
})();
