(function () {
  if (!window.THREE) return;
  const T = THREE;
  const M = {};

  function std(color, o) {
    return new T.MeshStandardMaterial(Object.assign({ color, metalness: 0.35, roughness: 0.5 }, o || {}));
  }

  M.materials = function () {
    return {
      yellow: std(0xf6b40e, { metalness: 0.45, roughness: 0.36 }),
      white: std(0xe9eaec, { metalness: 0.25, roughness: 0.35 }),
      steel: std(0x3a3f47, { metalness: 0.75, roughness: 0.35 }),
      dark: std(0x17191d, { metalness: 0.4, roughness: 0.6 }),
      rubber: std(0x0c0c0d, { metalness: 0, roughness: 0.92 }),
      chrome: std(0xd4d8dd, { metalness: 1, roughness: 0.16 }),
      glass: std(0x15222e, { metalness: 0.9, roughness: 0.06, transparent: true, opacity: 0.88 }),
      light: new T.MeshBasicMaterial({ color: 0xfff1c4 }),
      tail: new T.MeshBasicMaterial({ color: 0xff3b2f }),
      beacon: std(0xff8a00, { emissive: 0xff7a00, emissiveIntensity: 1 }),
      stripe: std(0x111111, { metalness: 0.2, roughness: 0.6 })
    };
  };

  function box(w, h, d, m) {
    const g = new T.Mesh(new T.BoxGeometry(w, h, d), m);
    g.castShadow = true; g.receiveShadow = true;
    return g;
  }
  function cyl(rt, rb, h, m, seg) {
    const g = new T.Mesh(new T.CylinderGeometry(rt, rb, h, seg || 24), m);
    g.castShadow = true; g.receiveShadow = true;
    return g;
  }
  function at(o, x, y, z) { o.position.set(x, y, z); return o; }
  function rx(o) { o.rotation.x = Math.PI / 2; return o; }


  function mergeGeos(list) {
    let n = 0;
    const parts = list.map(([geo, m]) => {
      const g2 = geo.index ? geo.toNonIndexed() : geo.clone();
      g2.applyMatrix4(m);
      n += g2.attributes.position.count;
      return g2;
    });
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2);
    let o = 0;
    parts.forEach(p => {
      const c = p.attributes.position.count;
      pos.set(p.attributes.position.array, o * 3);
      if (p.attributes.normal) nor.set(p.attributes.normal.array, o * 3);
      if (p.attributes.uv) uv.set(p.attributes.uv.array, o * 2);
      o += c; p.dispose();
    });
    const out = new T.BufferGeometry();
    out.setAttribute('position', new T.BufferAttribute(pos, 3));
    out.setAttribute('normal', new T.BufferAttribute(nor, 3));
    out.setAttribute('uv', new T.BufferAttribute(uv, 2));
    out.computeBoundingSphere();
    return out;
  }

  function bake(g, shadow) {
    if (g.userData.noMerge) return g;
    const byMat = new Map(), kill = [], moves = [];
    (function walk(node, m) {
      node.children.slice().forEach(ch => {
        ch.updateMatrix();
        const cm = new T.Matrix4().multiplyMatrices(m, ch.matrix);
        if (ch.userData.keep || ch.isLight || ch.isPoints || ch.isSprite) {
          if (node !== g) moves.push([ch, cm]);
          if (ch.userData.keep) bake(ch, shadow);
        } else if (ch.isMesh) {
          let arr = byMat.get(ch.material);
          if (!arr) byMat.set(ch.material, arr = []);
          arr.push([ch.geometry, cm]);
          if (node === g) kill.push(ch);
        } else {
          walk(ch, cm);
          if (node === g) kill.push(ch);
        }
      });
    })(g, new T.Matrix4());
    kill.forEach(k => g.remove(k));
    moves.forEach(([ch, cm]) => { ch.parent.remove(ch); cm.decompose(ch.position, ch.quaternion, ch.scale); g.add(ch); });
    byMat.forEach((list, mat) => {
      const mesh = new T.Mesh(mergeGeos(list), mat);
      mesh.castShadow = shadow !== false; mesh.receiveShadow = true;
      g.add(mesh);
    });
    return g;
  }
  M.bake = bake;
  const keep = (...gs) => gs.forEach(x => { x.userData.keep = true; });

  function wheel(r, w, mats, rimMat) {
    const g = new T.Group();
    const tire = cyl(r, r, w, mats.rubber, 32); tire.rotation.x = Math.PI / 2; g.add(tire);

    const tread = new T.Mesh(new T.TorusGeometry(r * 0.97, w * 0.09, 6, 28), mats.rubber);
    tread.position.z = w * 0.32; g.add(tread);
    const tread2 = tread.clone(); tread2.position.z = -w * 0.32; g.add(tread2);
    const rim = cyl(r * 0.58, r * 0.58, w * 1.03, rimMat || mats.chrome, 24); rim.rotation.x = Math.PI / 2; g.add(rim);
    const hub = cyl(r * 0.2, r * 0.2, w * 1.12, mats.dark, 12); hub.rotation.x = Math.PI / 2; g.add(hub);
    return g;
  }

  function railing(w, d, h, m, p) {
    p = p || 0.045;
    const g = new T.Group();
    const zs = [-d / 2, d / 2], xs = [-w / 2, w / 2];
    [-w / 2, 0, w / 2].forEach(x => zs.forEach(z => g.add(at(box(p, h, p, m), x, h / 2, z))));
    xs.forEach(x => g.add(at(box(p, h, p, m), x, h / 2, 0)));
    [h, h * 0.52].forEach(y => {
      zs.forEach(z => g.add(at(box(w + p, p, p, m), 0, y, z)));
      xs.forEach(x => g.add(at(box(p, p, d + p, m), x, y, 0)));
    });

    zs.forEach(z => g.add(at(box(w, 0.14, 0.02, m), 0, 0.07, z)));
    xs.forEach(x => g.add(at(box(0.02, 0.14, d, m), x, 0.07, 0)));
    return g;
  }

  const UP = new T.Vector3(0, 1, 0);
  function piston(mats, r) {
    const g = new T.Group(); g.userData.keep = g.userData.noMerge = true;
    const barrel = cyl(r, r, 1, mats.steel, 14);
    const rod = cyl(r * 0.55, r * 0.55, 1, mats.chrome, 12);
    g.add(barrel, rod);
    const tmp = new T.Vector3(), dir = new T.Vector3();
    g.userData.set = function (a, b) {
      dir.subVectors(b, a); const len = dir.length(); dir.normalize();
      const bl = Math.min(len * 0.6, 2.2);
      barrel.scale.y = bl; rod.scale.y = len;
      tmp.copy(a).addScaledVector(dir, bl / 2); barrel.position.copy(tmp);
      tmp.copy(a).addScaledVector(dir, len / 2); rod.position.copy(tmp);
      barrel.quaternion.setFromUnitVectors(UP, dir);
      rod.quaternion.setFromUnitVectors(UP, dir);
    };
    return g;
  }

  function basketUnit(mats, w, d) {
    const g = new T.Group();
    g.add(at(box(w, 0.12, d, mats.white), 0, 0.06, 0));
    const r = railing(w, d, 1.0, mats.white, 0.05); r.position.y = 0.12; g.add(r);

    g.add(at(box(0.32, 0.28, 0.12, mats.dark), w * 0.3, 1.0, d / 2 - 0.02));
    g.add(at(box(0.08, 0.06, 0.04, mats.tail), w * 0.3 + 0.08, 1.06, d / 2 + 0.05));
    return g;
  }

  M.truck = function (mats) {
    const root = new T.Group();

    root.add(at(box(8.4, 0.35, 1.1, mats.dark), 0, 1.0, 0));

    const cab = new T.Group(); cab.position.set(3.15, 0, 0); root.add(cab);
    cab.add(at(box(2.0, 1.9, 2.3, mats.white), 0, 2.15, 0));
    cab.add(at(box(1.7, 0.18, 2.2, mats.white), -0.1, 3.18, 0));
    cab.add(at(box(0.06, 0.85, 2.05, mats.glass), 1.0, 2.6, 0));
    [-1, 1].forEach(s => {
      cab.add(at(box(0.9, 0.65, 0.04, mats.glass), 0.45, 2.62, s * 1.16));
      cab.add(at(box(0.06, 0.06, 0.4, mats.dark), 1.1, 2.75, s * 1.3));
      cab.add(at(box(0.05, 0.35, 0.18, mats.dark), 1.12, 2.6, s * 1.48));
      cab.add(at(box(0.07, 0.2, 0.38, mats.light), 1.03, 1.5, s * 0.82));
      cab.add(at(box(0.5, 0.1, 0.3, mats.steel), 0.6, 0.95, s * 1.05));
    });
    cab.add(at(box(0.06, 0.55, 1.2, mats.dark), 1.02, 1.82, 0));
    cab.add(at(box(0.28, 0.42, 2.38, mats.steel), 1.08, 1.22, 0));
    cab.add(at(box(2.02, 0.12, 2.32, mats.yellow), 0, 1.4, 0));
    const beacon = at(box(0.22, 0.14, 0.22, mats.beacon), 0.5, 3.34, 0.85); cab.add(beacon);
    cab.add(at(box(0.22, 0.14, 0.22, mats.beacon), 0.5, 3.34, -0.85));

    [3.0, -1.6, -2.75].forEach(x => [-1, 1].forEach(s => {
      root.add(at(wheel(0.55, 0.42, mats), x, 0.55, s * 0.96));
    }));
    [-1, 1].forEach(s => root.add(at(box(2.0, 0.08, 0.5, mats.dark), -2.18, 1.18, s * 0.96)));

    root.add(at(box(5.6, 0.22, 2.35, mats.steel), -1.1, 1.3, 0));
    [-1, 1].forEach(s => {
      root.add(at(box(5.6, 0.32, 0.05, mats.yellow), -1.1, 1.06, s * 1.17));
      for (let i = 0; i < 9; i++) root.add(at(box(0.25, 0.32, 0.055, mats.stripe), -3.6 + i * 0.6, 1.06, s * 1.17));
      root.add(at(box(1.4, 0.6, 0.55, mats.white), 0.6, 1.72, s * 0.88));
      root.add(at(box(0.08, 0.14, 0.1, mats.tail), -3.9, 1.05, s * 0.9));
    });

    root.add(at(box(0.16, 1.8, 0.16, mats.dark), 1.95, 2.3, 0));
    root.add(at(box(0.16, 0.1, 0.7, mats.dark), 1.95, 3.22, 0));

    const legs = [];
    [1.7, -3.7].forEach(x => {
      root.add(at(box(0.36, 0.3, 2.2, mats.steel), x, 1.0, 0));
      [-1, 1].forEach(s => {
        const leg = new T.Group(); leg.position.set(x, 1.0, s * 0.85); root.add(leg);
        leg.add(at(box(0.27, 0.22, 1.4, mats.yellow), 0, 0, -s * 0.55));
        leg.add(at(cyl(0.13, 0.13, 0.9, mats.yellow, 16), 0, -0.05, 0));
        const rod = new T.Group(); leg.add(rod);
        rod.add(at(cyl(0.08, 0.08, 0.8, mats.chrome, 12), 0, 0, 0));
        rod.add(at(box(0.5, 0.06, 0.5, mats.dark), 0, -0.4, 0));
        legs.push({ leg, rod, s });
      });
    });

    root.add(at(cyl(0.75, 0.8, 0.25, mats.dark, 32), -2.6, 1.53, 0));
    const turret = new T.Group(); turret.position.set(-2.6, 1.6, 0); root.add(turret);
    turret.add(at(box(1.2, 1.75, 1.05, mats.yellow), 0, 0.9, 0));
    turret.add(at(box(0.9, 0.8, 1.2, mats.steel), -0.75, 0.45, 0));
    turret.add(at(box(0.5, 0.5, 0.06, mats.dark), 0.1, 0.95, 0.54));

    const boom = new T.Group(); boom.position.set(0.3, 1.95, 0); turret.add(boom);
    boom.add(rx(at(cyl(0.32, 0.32, 1.1, mats.steel, 20), 0, 0, 0)));
    const s1 = at(box(6.2, 0.56, 0.56, mats.yellow), 3.1, 0, 0); boom.add(s1);
    [-1, 1].forEach(s => boom.add(at(box(4.5, 0.08, 0.02, mats.stripe), 3.4, 0.12, s * 0.29)));
    const g2 = new T.Group(); boom.add(g2);
    g2.add(at(box(6.0, 0.43, 0.43, mats.white), 3.0, 0, 0));
    const g3 = new T.Group(); g2.add(g3);
    g3.add(at(box(5.8, 0.32, 0.32, mats.yellow), 2.9, 0, 0));

    const tip = new T.Group(); tip.position.set(5.8, 0, 0); g3.add(tip);
    tip.add(rx(at(cyl(0.2, 0.2, 0.5, mats.steel, 16), 0, 0, 0)));
    const level = new T.Group(); tip.add(level);
    level.add(at(box(0.9, 0.16, 0.16, mats.steel), 0.45, -0.1, 0));
    const basket = basketUnit(mats, 1.5, 1.0); basket.position.set(1.4, -0.2, 0); level.add(basket);
    const workLight = new T.PointLight(0xffc94a, 0, 12, 2); workLight.position.set(1.4, 1.4, 0); level.add(workLight);

    const pist = piston(mats, 0.14); turret.add(pist);
    const A = new T.Vector3(), B = new T.Vector3(), PIV = new T.Vector3(0.3, 1.95, 0);

    const state = { out: 0, down: 0, angle: 0, ext: 0, turret: 0 };
    function update(st) {
      Object.assign(state, st);
      legs.forEach(L => {
        L.leg.position.z = L.s * (0.85 + state.out * 0.9);
        L.rod.position.y = -0.57 * state.down;
      });
      root.position.y = Math.max(0, state.down - 0.85) * 0.25;
      turret.rotation.y = state.turret;
      boom.rotation.z = state.angle;
      g2.position.x = state.ext * 5.2;
      g3.position.x = state.ext * 5.0;
      level.rotation.z = -state.angle;
      A.set(1.0, 0.25, 0);
      const ca = Math.cos(state.angle), sa = Math.sin(state.angle);
      const bx = 2.4, by = -0.3;
      B.set(PIV.x + bx * ca - by * sa, PIV.y + bx * sa + by * ca, 0);
      pist.userData.set(A, B);
    }
    update(state);

    keep(turret, boom, g2, g3, tip, level, basket);
    legs.forEach(L => keep(L.leg, L.rod));
    bake(root);
    return { root, update, basket, beacon, workLight, state, maxExt: 1 };
  };

  M.scissor = function (mats) {
    const root = new T.Group();
    const body = mats.yellow;
    root.add(at(box(2.6, 0.48, 1.22, body), 0, 0.5, 0));
    root.add(at(box(2.4, 0.1, 1.1, mats.dark), 0, 0.22, 0));
    [-1, 1].forEach(sx => [-1, 1].forEach(sz => root.add(at(wheel(0.24, 0.2, mats, mats.steel), sx * 0.95, 0.24, sz * 0.56))));
    [-1, 1].forEach(s => {
      root.add(at(box(0.9, 0.3, 0.03, mats.dark), -0.5, 0.52, s * 0.62));
      root.add(at(box(0.4, 0.12, 0.035, mats.stripe), 0.7, 0.62, s * 0.62));
    });

    for (let i = 0; i < 3; i++) root.add(at(box(0.05, 0.04, 0.5, mats.steel), -1.32, 0.6 + i * 0.3, 0));

    const L = 2.3, N = 4;
    const stack = new T.Group(); stack.position.y = 0.76; root.add(stack);
    const arms = [];
    for (let i = 0; i < N; i++) {
      [-1, 1].forEach(sz => {
        const a = box(L, 0.13, 0.07, mats.dark); stack.add(a);
        const b = box(L, 0.13, 0.07, mats.dark); stack.add(b);
        arms.push({ a, b, i, sz });
      });
      const pin = cyl(0.06, 0.06, 1.2, mats.chrome, 10); pin.rotation.x = Math.PI / 2; stack.add(pin);
      arms.push({ pin, i });
    }
    const top = new T.Group(); root.add(top);
    top.add(at(box(2.7, 0.16, 1.3, body), 0, 0.08, 0));
    const ext = new T.Group(); top.add(ext);
    ext.add(at(box(1.0, 0.1, 1.2, mats.steel), 0.9, 0.2, 0));
    const rail = railing(2.6, 1.2, 1.05, body, 0.05); rail.position.y = 0.16; top.add(rail);
    top.add(at(box(0.32, 0.26, 0.14, mats.dark), -0.9, 1.05, 0.55));
    const workLight = new T.PointLight(0xffc94a, 0, 8, 2); workLight.position.set(0, 1.5, 0); top.add(workLight);

    function update(t) {
      const th = 0.08 + t * 0.56;
      const h = L * Math.sin(th);
      arms.forEach(o => {
        const y = h * (o.i + 0.5);
        if (o.pin) { o.pin.position.set(0, y, 0); return; }
        o.a.position.set(0, y, o.sz * 0.56); o.a.rotation.z = th;
        o.b.position.set(0, y, o.sz * 0.56); o.b.rotation.z = -th;
      });
      top.position.y = 0.76 + N * h + 0.02;
      ext.position.x = Math.max(0, t - 0.5) * 1.4;
    }
    update(0);
    keep(top, ext); stack.userData.keep = stack.userData.noMerge = true;
    bake(root);
    return { root, update, basket: top, workLight };
  };

  function rbox(w, h, d, r, m) {
    const b = Math.min(r, w / 4, h / 4, d / 4);
    const iw = w - 2 * b, ih = h - 2 * b;
    const s = new T.Shape();
    s.moveTo(-iw / 2, -ih / 2); s.lineTo(iw / 2, -ih / 2); s.lineTo(iw / 2, ih / 2); s.lineTo(-iw / 2, ih / 2); s.lineTo(-iw / 2, -ih / 2);
    const geo = new T.ExtrudeGeometry(s, { depth: d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 4 });
    geo.translate(0, 0, -(d - 2 * b) / 2);
    geo.computeVertexNormals();
    const g = new T.Mesh(geo, m);
    g.castShadow = true; g.receiveShadow = true;
    return g;
  }

  function lugWheel(r, w, mats, rimMat) {
    const g = new T.Group();
    const tire = cyl(r * 0.94, r * 0.94, w, mats.rubber, 36); tire.rotation.x = Math.PI / 2; g.add(tire);
    const side = new T.Mesh(new T.TorusGeometry(r * 0.8, w * 0.14, 8, 32), mats.rubber);
    side.position.z = w * 0.42; g.add(side);
    const side2 = side.clone(); side2.position.z = -w * 0.42; g.add(side2);
    const N = 20;
    for (let i = 0; i < N; i++) {
      const a = i / N * Math.PI * 2;
      [-1, 1].forEach(s => {
        const lug = box(0.09, r * 0.2, w * 0.44, mats.rubber);
        lug.castShadow = false;
        lug.position.set(Math.cos(a + s * 0.06) * r * 0.95, Math.sin(a + s * 0.06) * r * 0.95, s * w * 0.24);
        lug.rotation.z = a + s * 0.35;
        g.add(lug);
      });
    }
    const rim = cyl(r * 0.56, r * 0.56, w * 1.02, rimMat, 24); rim.rotation.x = Math.PI / 2; g.add(rim);
    const dish = cyl(r * 0.36, r * 0.46, w * 1.06, mats.dark, 18); dish.rotation.x = Math.PI / 2; g.add(dish);
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * Math.PI * 2;
      const nut = cyl(0.035, 0.035, w * 1.12, mats.chrome, 6); nut.rotation.x = Math.PI / 2;
      nut.position.set(Math.cos(a) * r * 0.22, Math.sin(a) * r * 0.22, 0); g.add(nut);
    }
    return g;
  }

  M.worker = function () {
    const g = new T.Group();
    const vest = std(0xff6a13, { metalness: 0, roughness: 0.7 });
    const refl = std(0xe8eef2, { metalness: 0.6, roughness: 0.25 });
    const pants = std(0x1d2a3d, { metalness: 0, roughness: 0.85 });
    const skin = std(0xc98d64, { metalness: 0, roughness: 0.75 });
    const helmet = std(0xf3f4f6, { metalness: 0.1, roughness: 0.3 });
    [-1, 1].forEach(s => g.add(at(rbox(0.16, 0.8, 0.18, 0.05, pants), 0, 0.4, s * 0.1)));
    g.add(at(rbox(0.3, 0.62, 0.46, 0.08, vest), 0, 1.12, 0));
    [0.98, 1.24].forEach(y => g.add(at(box(0.31, 0.04, 0.47, refl), 0, y, 0)));
    [-1, 1].forEach(s => {
      const arm = new T.Group(); arm.position.set(0, 1.36, s * 0.29); g.add(arm);
      arm.add(at(rbox(0.13, 0.58, 0.13, 0.05, vest), 0.06, -0.26, 0));
      arm.rotation.z = 0.35; arm.rotation.x = s * 0.12;
    });
    g.add(at(cyl(0.065, 0.075, 0.12, skin, 10), 0, 1.48, 0));
    const head = new T.Mesh(new T.SphereGeometry(0.13, 18, 14), skin); head.position.y = 1.62; head.castShadow = true; g.add(head);
    const hat = new T.Mesh(new T.SphereGeometry(0.155, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), helmet); hat.position.y = 1.65; hat.castShadow = true; g.add(hat);
    g.add(at(cyl(0.2, 0.2, 0.02, helmet, 20), 0.03, 1.65, 0));
    return bake(g);
  };

  M.manlift = function (mats, opt) {
    opt = Object.assign({ riser: 2.4, boom: 4.2, tele: 3.2, worker: true }, opt || {});
    const root = new T.Group();
    const body = mats.yellow;

    root.add(at(rbox(3.4, 0.62, 1.7, 0.12, body), 0, 0.92, 0));
    root.add(at(rbox(3.0, 0.32, 1.45, 0.06, mats.dark), 0, 0.5, 0));
    [-1, 1].forEach(s => {
      root.add(at(box(2.2, 0.08, 0.02, mats.stripe), 0, 1.0, s * 0.86));
      root.add(at(box(0.7, 0.22, 0.03, mats.dark), 0.2, 0.86, s * 0.86));
      [-1, 1].forEach(sx => root.add(at(box(0.14, 0.1, 0.04, sx > 0 ? mats.light : mats.tail), sx * 1.71, 1.05, s * 0.6)));
    });
    [-1, 1].forEach(sx => {
      root.add(at(box(0.3, 0.16, 2.3, mats.steel), sx * 1.15, 0.6, 0));
      [-1, 1].forEach(sz => {
        root.add(at(lugWheel(0.58, 0.46, mats, mats.steel), sx * 1.15, 0.58, sz * 1.08));
        root.add(at(rbox(0.95, 0.06, 0.5, 0.02, mats.dark), sx * 1.15, 1.22, sz * 1.04));
      });
    });

    root.add(at(cyl(0.78, 0.82, 0.16, mats.dark, 40), 0, 1.31, 0));
    const turret = new T.Group(); turret.position.set(0, 1.39, 0); root.add(turret);
    turret.add(at(rbox(1.5, 0.9, 1.62, 0.1, body), -0.35, 0.45, 0));
    const cw = at(rbox(0.75, 1.0, 1.7, 0.16, mats.dark), -1.38, 0.5, 0); turret.add(cw);
    [-1, 1].forEach(s => {
      for (let i = 0; i < 6; i++) turret.add(at(box(0.9, 0.035, 0.02, mats.stripe), -0.4, 0.2 + i * 0.1, s * 0.82));
      turret.add(at(box(0.45, 0.06, 0.02, mats.yellow), -1.38, 0.72, s * 0.86));
    });
    turret.add(at(box(0.14, 0.12, 0.14, mats.beacon), -1.38, 1.07, 0.55));
    const beacon = turret.children[turret.children.length - 1];
    turret.add(at(rbox(0.3, 0.4, 0.2, 0.04, mats.dark), 0.45, 0.4, 0.82));

    const RP = new T.Vector3(0.35, 0.95, 0), RG = 0.42, LR = opt.riser;
    const arms = [0, RG].map((dy, i) => {
      const g = new T.Group(); g.position.set(RP.x, RP.y + dy, 0); turret.add(g);
      [-1, 1].forEach(s => g.add(at(rbox(LR + 0.3, 0.2, 0.14, 0.04, i ? body : mats.white), LR / 2, 0, s * 0.28)));
      g.add(rx(at(cyl(0.09, 0.09, 0.78, mats.chrome, 12), 0, 0, 0)));
      return g;
    });
    turret.add(rx(at(cyl(0.16, 0.16, 0.5, mats.steel, 16), RP.x, RP.y + RG / 2, 0)));
    const head = new T.Group(); turret.add(head);
    head.add(at(rbox(0.5, 0.95, 0.74, 0.08, body), 0, RG / 2 + 0.1, 0));
    head.add(rx(at(cyl(0.18, 0.18, 0.86, mats.steel, 16), 0, RG + 0.45, 0)));

    const BL = opt.boom, TL = opt.tele;
    const boom = new T.Group(); boom.position.y = RG + 0.45; head.add(boom);
    boom.add(at(rbox(BL, 0.5, 0.46, 0.06, body), BL / 2 - 0.15, 0, 0));
    [-1, 1].forEach(s => boom.add(at(box(BL * 0.7, 0.07, 0.02, mats.stripe), BL * 0.45, 0.1, s * 0.24)));
    boom.add(at(box(BL * 0.8, 0.12, 0.2, mats.dark), BL * 0.45, 0.31, 0));
    const tele = new T.Group(); boom.add(tele);
    tele.add(at(rbox(TL + 0.4, 0.36, 0.33, 0.05, mats.white), BL - TL / 2 - 0.3, 0, 0));
    const tip = new T.Group(); tip.position.x = BL + 0.1; tele.add(tip);
    tip.add(at(rbox(0.44, 0.5, 0.46, 0.06, body), 0, 0, 0));
    tip.add(rx(at(cyl(0.11, 0.11, 0.6, mats.chrome, 12), 0.08, 0, 0)));

    const jib = new T.Group(); jib.position.x = 0.08; tip.add(jib);
    jib.add(at(rbox(1.3, 0.18, 0.18, 0.04, body), 0.65, 0, 0));
    const level = new T.Group(); level.position.x = 1.3; jib.add(level);
    level.add(at(rbox(0.3, 0.6, 0.3, 0.04, mats.dark), 0, -0.25, 0));
    const basket = new T.Group(); basket.position.set(0.95, -0.55, 0); level.add(basket);
    basket.add(at(rbox(1.8, 0.14, 0.95, 0.03, mats.dark), 0, 0.07, 0));
    const rail = railing(1.8, 0.95, 1.08, body, 0.05); rail.position.y = 0.14; basket.add(rail);
    basket.add(at(rbox(0.36, 0.3, 0.16, 0.04, mats.dark), -0.55, 1.08, -0.42));
    basket.add(at(box(0.07, 0.07, 0.03, mats.tail), -0.47, 1.18, -0.33));
    basket.add(at(box(0.07, 0.07, 0.03, mats.beacon), -0.6, 1.18, -0.33));
    if (opt.worker) {
      const w = M.worker(); w.position.set(0.15, 0.14, 0.05); w.rotation.y = Math.PI * 0.1; w.scale.setScalar(0.95); basket.add(w);
    }
    const workLight = new T.PointLight(0xffc94a, 0, 10, 2); workLight.position.set(0.3, 1.6, 0); basket.add(workLight);

    const pRiser = piston(mats, 0.1), pBoom = piston(mats, 0.12), pJib = piston(mats, 0.06);
    turret.add(pRiser, pBoom); jib.add(pJib);
    const A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3(), D = new T.Vector3();

    const ease = x => x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x);
    const state = { riser: 0, boom: 0, ext: 0, jib: 0, turret: 0 };
    function update(st) {
      if (typeof st === 'number') {
        const t = st;
        st = { riser: ease(t / 0.45), boom: ease((t - 0.15) / 0.6), ext: ease((t - 0.5) / 0.5), jib: ease((t - 0.3) / 0.6), turret: t * 0.55 };
      }
      Object.assign(state, st);
      const th = Math.PI - 0.07 - state.riser * 1.08;
      arms.forEach(a => { a.rotation.z = th; });
      const hx = RP.x + Math.cos(th) * LR, hy = RP.y + Math.sin(th) * LR;
      head.position.set(hx, hy, 0);
      const a2 = 0.03 + state.boom * 1.08;
      boom.rotation.z = a2;
      tele.position.x = state.ext * TL;
      const jw = -0.55 + state.jib * 0.75;
      jib.rotation.z = jw - a2;
      level.rotation.z = -jw;
      turret.rotation.y = state.turret;

      A.set(0.75, 0.3, 0);
      B.set(RP.x + Math.cos(th) * LR * 0.55, RP.y + RG + Math.sin(th) * LR * 0.55, 0);
      pRiser.userData.set(A, B);
      const ca = Math.cos(a2), sa = Math.sin(a2);
      C.set(hx + 0.12, hy - 0.05, 0);
      D.set(hx + 1.5 * ca + 0.25 * sa, hy + RG + 0.45 + 1.5 * sa - 0.25 * ca, 0);
      pBoom.userData.set(C, D);
      pJib.userData.set(A.set(-0.05, -0.22, 0), B.set(0.9, -0.12, 0));
    }
    update(state);
    keep(turret, head, boom, tele, tip, jib, level, basket);
    arms.forEach(a => keep(a));
    bake(root);
    return { root, update, basket, beacon, workLight, state };
  };

  window.Models = M;
})();
