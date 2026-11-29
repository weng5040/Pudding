'use strict';

(() => {
  const {
    V: _0x3eee63,
    mix: _0x3d778b,
    smooth: _0x2eb9d4
  } = K;
  const _0x14a777 = {
    head: K.furMaterial("HEAD"),
    body: K.furMaterial("BODY"),
    tail: K.furMaterial("TAIL"),
    ears: [K.furMaterial("EAR", -1), K.furMaterial("EAR", 1)],
    arms: [K.furMaterial("ARM", -1), K.furMaterial("ARM", 1)]
  };
  const _0x104fde = K.back("#f6f3e8");
  _0x104fde.depthWrite = false;
  const _0x2195eb = K.withArmRootPush(K.back("#8a8984"));
  const _0x60d3 = K.flat("#f7f6f0");
  const _0x4f6d6e = K.back("#8f8f8a");
  _0x4f6d6e.depthWrite = false;
  const _0x2c4b3c = _0x1a96ca => new THREE.MeshBasicMaterial({
    color: _0x1a96ca,
    depthTest: false
  });
  const _0x27073a = _0x2c4b3c("#b9b7ae");
  const _0x4cb3b3 = new THREE.MeshBasicMaterial({
    color: "#f19aa6",
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4
  });
  const _0x31f261 = _0x2c4b3c("#ffffff");
  const _0xc733d2 = [_0x2c4b3c("#dcb64a"), _0x2c4b3c("#dcb64a")];
  const _0x2d1cfa = _0x2c4b3c("#dcb64a");
  const _0x39b09d = _0x2c4b3c("#141414");
  const _0xe346bf = _0x2c4b3c("#dedcd4");
  const _0x479958 = _0x2c4b3c("#2a2a2a");
  const _0x168c89 = _0x2c4b3c("#2a2a2a");
  const _0x100efa = new THREE.MeshBasicMaterial({
    color: "#f08a8a",
    transparent: true,
    opacity: 0,
    depthTest: false
  });
  const _0x496b41 = new THREE.Group();
  // PUDDING-FORK[F020] 猫白边总系数：0 = 完全关闭，1 = 原版外观，2 = 200%。
  let _0x3a5e0e = 1;
  // PUDDING-FORK[F021] 手臂灰边单独控制，不再跟随猫白边。
  let _0x4b0b1f = 1;
  // PUDDING-FORK[F022] 小猫整体固定在画布水平中轴；尾巴不参与居中计算。
  const _0x3db8b2 = _0x3eee63(0.0, 0, 0.05);
  _0x496b41.position.copy(_0x3db8b2);
  K.scene.add(_0x496b41);
  const _0x23c9b6 = {
    head: 1,
    girth: 1,
    ears: 1,
    eyes: 1,
    tail: 1
  };
  // PUDDING-FORK[F015] Opacity is updated per frame so hover fades instead of jumping.
  const _0x6f2d1a = {
    base: 1,
    shown: 1,
    target: 1,
    hovering: false,
    enabled: false,
    hoverOpacity: 0.55,
    fadeMs: 300,
    // PUDDING-FORK[F017] Alt 接管期间强制显示基础不透明度，避免与悬停淡出叠加。
    altActive: false
  };
  function _0x3c7e21(_0x22d4e5) {
    const _0x2d8f1c = Number(_0x22d4e5.opacity);
    const _0x35c4e7 = Number(_0x22d4e5.hoverOpacity);
    const _0x4b7c90 = Number(_0x22d4e5.fadeMs);
    _0x6f2d1a.base = K.clamp(Number.isFinite(_0x2d8f1c) ? _0x2d8f1c : 1, 0.3, 1);
    _0x6f2d1a.hoverOpacity = K.clamp(Number.isFinite(_0x35c4e7) ? _0x35c4e7 : 0.55, 0, 1);
    _0x6f2d1a.fadeMs = K.clamp(Number.isFinite(_0x4b7c90) ? _0x4b7c90 : 300, 100, 2000);
    _0x6f2d1a.enabled = !!_0x22d4e5.hoverFade;
    const _0x2b7e91 = _0x6f2d1a.altActive;
    _0x6f2d1a.altActive = !!_0x22d4e5.altActive;
    _0x6f2d1a.target = _0x6f2d1a.hovering && _0x6f2d1a.enabled && !_0x6f2d1a.altActive ? _0x6f2d1a.base * _0x6f2d1a.hoverOpacity : _0x6f2d1a.base;
    if (!_0x6f2d1a.hovering || (_0x6f2d1a.altActive && !_0x2b7e91)) {
      _0x6f2d1a.shown = _0x6f2d1a.base;
    }
    K.renderer.domElement.style.opacity = _0x6f2d1a.shown.toFixed(4);
  }
  function _0x2e5b83(_0x1a6d3d, _0x4c62f7) {
    _0x6f2d1a.hovering = !!_0x1a6d3d;
    _0x6f2d1a.target = _0x6f2d1a.hovering && _0x6f2d1a.enabled && !_0x6f2d1a.altActive ? _0x6f2d1a.base * _0x6f2d1a.hoverOpacity : _0x6f2d1a.base;
    const _0x1f7bc0 = Math.min(1, Math.max(0, _0x4c62f7 / (_0x6f2d1a.fadeMs / 1000)));
    _0x6f2d1a.shown += (_0x6f2d1a.target - _0x6f2d1a.shown) * _0x1f7bc0;
    if (Math.abs(_0x6f2d1a.target - _0x6f2d1a.shown) < 0.001) {
      _0x6f2d1a.shown = _0x6f2d1a.target;
    }
    K.renderer.domElement.style.opacity = _0x6f2d1a.shown.toFixed(4);
  }
  const _0xf94d89 = {
    ..._0x23c9b6
  };
  const _0x5b7579 = 1.32;
  const _0x42a7e2 = new THREE.CatmullRomCurve3([[0, 0], [0.44, 0.005], [0.58, 0.08], [0.63, 0.26], [0.615, 0.48], [0.565, 0.7], [0.5, 0.9], [0.43, 1.06], [0.34, 1.2], [0.2, 1.29], [0, _0x5b7579]].map(([_0x4dc834, _0x1e99c6]) => _0x3eee63(_0x4dc834, _0x1e99c6, 0)), false, "centripetal");
  const _0x96fbdd = _0x42a7e2.getSpacedPoints(48).map(_0x33f30f => new THREE.Vector2(Math.max(0, _0x33f30f.x), _0x33f30f.y));
  _0x96fbdd[0].x = 0;
  _0x96fbdd[_0x96fbdd.length - 1].x = 0;
  const _0x3919a9 = new THREE.LatheGeometry(_0x96fbdd, 72);
  _0x3919a9.setAttribute("rest", _0x3919a9.attributes.position.clone());
  const _0x1dd640 = new THREE.Mesh(_0x3919a9, _0x14a777.body);
  _0x1dd640.userData.size = _0x3eee63(1, 1, 0.82);
  const _0x314282 = _0x3919a9.clone();
  const _0x25fae1 = new THREE.Mesh(_0x314282, _0x104fde);
  _0x25fae1.userData.size = _0x3eee63(1.045, 1.018, 0.86);
  _0x25fae1.renderOrder = -1;
  _0x496b41.add(_0x25fae1, _0x1dd640);
  const _0x3c2fe6 = {
    x: 0,
    z: 0,
    squash: 0
  };
  const _0x159812 = _0x296455 => _0x2eb9d4(0.15, _0x5b7579, _0x296455) ** 1.6;
  const _0x34789a = _0x43ebf3 => _0x2eb9d4(0.2, _0x5b7579, _0x43ebf3);
  const _0x3c58ba = {
    amount: 0,
    path: null,
    side: [_0x3eee63(0, 0, 1), _0x3eee63(0, 0, 1)],
    kS: [1, 1],
    kF: [1, 1],
    lead: 0.5,
    floor: null,
    tail: null,
    hind: null
  };
  const _0x55730c = -0.45;
  const _0x519ad8 = 1.5;
  const _0x3d48fc = 40;
  const _0xd466e7 = (_0x519ad8 - _0x55730c) / _0x3d48fc;
  const _0x2e1953 = Array.from({
    length: _0x3d48fc + 1
  }, () => ({
    p: _0x3eee63(0, 0, 0),
    S: _0x3eee63(1, 0, 0),
    T: _0x3eee63(0, 1, 0),
    F: _0x3eee63(0, 0, 1),
    kS: 1,
    kF: 1,
    w: 0,
    q: new THREE.Quaternion()
  }));
  const _0x53c888 = new THREE.Quaternion();
  const _0x431e39 = new THREE.Quaternion();
  const _0x57a1bb = new THREE.Matrix4();
  const _0x115f0c = _0x3eee63(0, 0, 0);
  const _0xb31399 = _0x3eee63(0, 0, 0);
  const _0x2e95be = _0x3eee63(0, 0, 0);
  const _0x10f28d = _0x3eee63(0, 0, 0);
  const _0x446cb6 = new THREE.CatmullRomCurve3([_0x3eee63(0, 0, 0), _0x3eee63(0, 1, 0)], false, "centripetal");
  const _0x4bac65 = _0x3eee63(0, 0, 0);
  const _0x537956 = _0x1bc17b => _0x3c58ba.path ? _0x2eb9d4(0, 1, _0x3c58ba.amount * (1 + _0x3c58ba.lead) - _0x3c58ba.lead * (1 - K.clamp(_0x1bc17b / _0x5b7579, 0, 1))) : 0;
  function _0x5404cf() {
    const _0x400c93 = _0x3c58ba;
    const _0x91d947 = Math.round(-_0x55730c / _0xd466e7);
    const _0x3a261e = _0x400c93.path && _0x400c93.amount > 0;
    let _0x427ad0 = 1;
    if (_0x3a261e) {
      _0x446cb6.points = _0x400c93.path;
      _0x446cb6.updateArcLengths();
      _0x427ad0 = _0x446cb6.getLength() / (_0x519ad8 - _0x55730c);
      _0x446cb6.getPointAt(-_0x55730c / (_0x519ad8 - _0x55730c), _0x4bac65);
    } else {
      _0x4bac65.set(0, 0, 0);
    }
    for (let _0x55cad5 = 0; _0x55cad5 <= _0x3d48fc; _0x55cad5++) {
      const _0x231110 = _0x2e1953[_0x55cad5];
      const _0x289335 = _0x55730c + _0x55cad5 * _0xd466e7;
      const _0x3003c9 = K.clamp(_0x289335 / _0x5b7579, 0, 1);
      const _0x160d13 = _0x3a261e ? _0x537956(_0x289335) : 0;
      _0x231110.w = _0x160d13;
      if (_0x160d13 > 0) {
        _0x446cb6.getTangentAt(_0x55cad5 / _0x3d48fc, _0xb31399);
        _0x115f0c.lerpVectors(_0x400c93.side[0], _0x400c93.side[1], _0x3003c9);
        _0x2e95be.crossVectors(_0x115f0c, _0xb31399).normalize();
        _0x115f0c.crossVectors(_0xb31399, _0x2e95be);
        _0x57a1bb.makeBasis(_0x115f0c, _0xb31399, _0x2e95be);
        _0x53c888.setFromRotationMatrix(_0x57a1bb);
        _0x231110.q.copy(_0x431e39).slerp(_0x53c888, _0x160d13);
      } else {
        _0x231110.q.identity();
      }
      _0x231110.S.set(1, 0, 0).applyQuaternion(_0x231110.q);
      _0x231110.T.set(0, 1, 0).applyQuaternion(_0x231110.q);
      _0x231110.F.set(0, 0, 1).applyQuaternion(_0x231110.q);
      _0x231110.kS = _0x3d778b(1, _0x3d778b(_0x400c93.kS[0], _0x400c93.kS[1], _0x3003c9), _0x160d13);
      _0x231110.kF = _0x3d778b(1, _0x3d778b(_0x400c93.kF[0], _0x400c93.kF[1], _0x3003c9), _0x160d13);
    }
    _0x2e1953[_0x91d947].p.copy(_0x4bac65).multiplyScalar(_0x2e1953[_0x91d947].w);
    for (let _0x57f62e = _0x91d947 + 1; _0x57f62e <= _0x3d48fc; _0x57f62e++) {
      _0x2e1953[_0x57f62e].p.copy(_0x2e1953[_0x57f62e - 1].p).addScaledVector(_0x2e1953[_0x57f62e - 1].T, _0xd466e7 * _0x3d778b(1, _0x427ad0, _0x2e1953[_0x57f62e - 1].w));
    }
    for (let _0x5a2711 = _0x91d947 - 1; _0x5a2711 >= 0; _0x5a2711--) {
      _0x2e1953[_0x5a2711].p.copy(_0x2e1953[_0x5a2711 + 1].p).addScaledVector(_0x2e1953[_0x5a2711 + 1].T, -_0xd466e7 * _0x3d778b(1, _0x427ad0, _0x2e1953[_0x5a2711 + 1].w));
    }
    for (let _0x3b80f6 = 0; _0x3b80f6 <= _0x3d48fc; _0x3b80f6++) {
      const _0x3cfd44 = _0x55730c + _0x3b80f6 * _0xd466e7;
      const _0xf1802c = 1 - _0x2e1953[_0x3b80f6].w;
      const _0x1d48ce = Math.max(0, _0x3cfd44);
      const _0x1554d = _0x159812(_0x1d48ce);
      _0x2e1953[_0x3b80f6].p.x += _0x3c2fe6.x * _0x1554d * _0xf1802c;
      _0x2e1953[_0x3b80f6].p.y -= _0x1d48ce * _0x3c2fe6.squash * _0x34789a(_0x1d48ce) * _0xf1802c;
      _0x2e1953[_0x3b80f6].p.z += _0x3c2fe6.z * _0x1554d * _0xf1802c;
    }
  }
  const _0x3643ca = _0x3b2007 => {
    const _0x34ca14 = (_0x3b2007 - _0x55730c) / _0xd466e7;
    const _0x3cced5 = K.clamp(Math.floor(_0x34ca14), 0, _0x3d48fc - 1);
    return [_0x2e1953[_0x3cced5], _0x2e1953[_0x3cced5 + 1], _0x34ca14 - _0x3cced5];
  };
  const _0x257838 = _0x3eee63(0, 0, 0);
  let _0x4be1c3 = 0;
  function _0x55735(_0x93488, _0x480e4f, _0x3298b1, _0x5a1884, _0x128cc1 = _0x480e4f) {
    const [_0x3fe766, _0x15c928, _0x4318e9] = _0x3643ca(_0x128cc1);
    const _0x7b949f = _0x3d778b(_0x3fe766.kS, _0x15c928.kS, _0x4318e9);
    const _0x2bc2ca = _0x3d778b(_0x3fe766.kF, _0x15c928.kF, _0x4318e9);
    _0x257838.lerpVectors(_0x3fe766.p, _0x15c928.p, _0x4318e9);
    _0x4be1c3 = _0x3d778b(_0x3fe766.w, _0x15c928.w, _0x4318e9);
    return _0x5a1884.copy(_0x257838).addScaledVector(_0x115f0c.lerpVectors(_0x3fe766.S, _0x15c928.S, _0x4318e9), _0x93488 * _0x7b949f).addScaledVector(_0x2e95be.lerpVectors(_0x3fe766.F, _0x15c928.F, _0x4318e9), _0x3298b1 * _0x2bc2ca);
  }
  const _0x590840 = [_0x3919a9, _0x314282].map(_0x57e7bf => Float32Array.from(_0x57e7bf.attributes.position.array));
  const _0x50045c = _0x3eee63(0, 0, 0);
  function _0x2e5225() {
    _0x5404cf();
    const _0x565749 = _0x3c58ba.amount > 0.001 && _0x3c58ba.floor;
    const _0x1b83d6 = _0x496b41.position;
    [[_0x3919a9, _0x1dd640], [_0x314282, _0x25fae1]].forEach(([_0x4b06c1, _0x54d02c], _0x1c0c26) => {
      const _0x41b582 = _0x590840[_0x1c0c26];
      const _0x472c06 = _0x4b06c1.attributes.position.array;
      const _0x58e181 = _0x54d02c.userData.size;
      const _0x3a2d7b = _0x10f28d;
      for (let _0x2d5d6c = 0; _0x2d5d6c < _0x472c06.length; _0x2d5d6c += 3) {
        const _0x305929 = _0x41b582[_0x2d5d6c] * _0x58e181.x;
        const _0xfef960 = _0x41b582[_0x2d5d6c + 1] * _0x58e181.y;
        const _0x5bb325 = _0x41b582[_0x2d5d6c + 2] * _0x58e181.z;
        const _0x277a1f = Math.hypot(_0x305929, _0x5bb325 / 0.82) / _0xf94d89.girth;
        const _0x3ff94f = _0x2e1953[Math.round(-_0x55730c / _0xd466e7)].w;
        const _0x1d0823 = _0xfef960 - _0x3ff94f * 0.26 * Math.sqrt(Math.max(0, 1 - (_0x277a1f / 0.66) ** 2)) * (1 - _0x2eb9d4(0.05, 0.4, _0xfef960));
        _0x55735(_0x305929, _0xfef960, _0x5bb325, _0x3a2d7b, _0x1d0823);
        if (_0x565749 && _0x4be1c3 > 0) {
          const _0x45fccf = _0x565749(_0x3a2d7b.x + _0x1b83d6.x, _0x3a2d7b.z + _0x1b83d6.z) - _0x1b83d6.y - (_0x1c0c26 ? 0.014 : 0);
          const _0x28a863 = (_0x4a77e3(_0x3a2d7b.y, _0x45fccf, 0.07) - _0x3a2d7b.y) * _0x4be1c3;
          if (_0x28a863 > 0) {
            _0x50045c.set(_0x3a2d7b.x - _0x257838.x, 0, _0x3a2d7b.z - _0x257838.z);
            const _0x2fe510 = _0x50045c.length();
            if (_0x2fe510 > 0.0001) {
              _0x3a2d7b.addScaledVector(_0x50045c, _0x28a863 * 0.5 / _0x2fe510);
            }
            _0x3a2d7b.y += _0x28a863;
          }
        }
        _0x472c06[_0x2d5d6c] = _0x3a2d7b.x;
        _0x472c06[_0x2d5d6c + 1] = _0x3a2d7b.y;
        _0x472c06[_0x2d5d6c + 2] = _0x3a2d7b.z;
      }
      _0x4b06c1.attributes.position.needsUpdate = true;
      if (_0x3c58ba.amount > 0.001) {
        _0x4b06c1.computeVertexNormals();
      }
      _0x4b06c1.computeBoundingSphere();
    });
  }
  const _0x1ffc77 = new THREE.Quaternion();
  const _0x21a5f4 = new THREE.Euler();
  function _0x243be3() {
    if (!_0x36f12e.visible) {
      return;
    }
    const _0x31563a = _0x3d51d4 - K.clamp(_0x234024.rotation.x + 0.1, 0, 0.6) * 0.3 * (1 - _0x3c58ba.amount);
    const [_0x3f557a, _0x72be07, _0x20b53f] = _0x3643ca(_0x31563a);
    const _0x11810f = _0xc4ab59(_0x31563a) / _0x1a2736;
    _0x36f12e.scale.set(_0x11810f * _0x3d778b(_0x3f557a.kS, _0x72be07.kS, _0x20b53f), 1, _0x11810f * _0x3d778b(_0x3f557a.kF, _0x72be07.kF, _0x20b53f) / 1);
    _0x55735(0, _0x31563a, 0, _0x36f12e.position);
    const _0x17d2dc = _0x159812(_0x31563a);
    const _0x130595 = (_0x159812(_0x31563a + 0.01) - _0x159812(_0x31563a - 0.01)) / 0.02;
    const _0xa32c16 = 1 - _0x3f557a.w;
    const _0x1e5a39 = K.clamp(Math.atan(_0x3c2fe6.z * _0x130595) * 0.5, -0.18, 0.18) * _0xa32c16;
    const _0x4cc119 = K.clamp(-Math.atan(_0x3c2fe6.x * _0x130595) * 0.5, -0.18, 0.18) * _0xa32c16;
    _0x36f12e.quaternion.copy(_0x3f557a.q).slerp(_0x72be07.q, _0x20b53f).multiply(_0x1ffc77.setFromEuler(_0x21a5f4.set(_0x1e5a39, 0, _0x4cc119)));
    _0x39495f.rotation.set(-_0x1e5a39, 0, -_0x4cc119);
  }
  function _0x3c8fe7(_0x5a81d0, _0x48756c) {
    _0x496b41.updateMatrixWorld();
    return _0x55735(_0x5a81d0.x, _0x5a81d0.y, _0x5a81d0.z, _0x48756c).applyMatrix4(_0x496b41.matrixWorld);
  }
  function _0x346bf2(_0x45a01, _0x4fb0e4 = {
    p: _0x3eee63(0, 0, 0),
    S: _0x3eee63(0, 0, 0),
    T: _0x3eee63(0, 0, 0),
    F: _0x3eee63(0, 0, 0)
  }) {
    _0x496b41.updateMatrixWorld();
    const [_0x18dc7b, _0x35d528, _0x5a7c67] = _0x3643ca(_0x45a01);
    _0x4fb0e4.p.lerpVectors(_0x18dc7b.p, _0x35d528.p, _0x5a7c67).applyMatrix4(_0x496b41.matrixWorld);
    for (const _0xcbfbc5 of ["S", "T", "F"]) {
      _0x4fb0e4[_0xcbfbc5].lerpVectors(_0x18dc7b[_0xcbfbc5], _0x35d528[_0xcbfbc5], _0x5a7c67).transformDirection(_0x496b41.matrixWorld);
    }
    _0x4fb0e4.w = _0x3d778b(_0x18dc7b.w, _0x35d528.w, _0x5a7c67);
    return _0x4fb0e4;
  }
  const _0x26cbc6 = new THREE.SphereGeometry(1, 32, 20);
  {
    const _0x71c32f = _0x26cbc6.attributes.position;
    for (let _0x37dc6e = 0; _0x37dc6e < _0x71c32f.count; _0x37dc6e++) {
      const _0xd89b14 = _0x71c32f.getX(_0x37dc6e);
      const _0x7c430b = _0x71c32f.getY(_0x37dc6e);
      const _0xb52a93 = _0x71c32f.getZ(_0x37dc6e);
      _0x71c32f.setXYZ(_0x37dc6e, _0xd89b14 * (1 + _0xb52a93 * 0.12), _0x7c430b < 0 ? _0x7c430b * 0.45 : _0x7c430b, _0xb52a93);
    }
  }
  const _0x496f84 = new THREE.PlaneGeometry(0.03, 0.34);
  _0x496f84.rotateX(-Math.PI / 2);
  const _0x324f6b = new THREE.CircleGeometry(1, 20);
  _0x324f6b.rotateX(Math.PI / 2);
  const _0x1ef984 = [[0, -0.18, 0.4, 0.32], [-0.6, 0.3, 0.17, 0.2], [-0.22, 0.56, 0.17, 0.2], [0.22, 0.56, 0.17, 0.2], [0.6, 0.3, 0.17, 0.2]];
  function _0x515d8e(_0x181925, _0x1734e0) {
    const _0x3a95b9 = new THREE.Mesh(_0x26cbc6, _0x60d3);
    _0x3a95b9.renderOrder = _0x1734e0 + 2;
    const _0x5b849b = new THREE.Mesh(_0x26cbc6, _0x4f6d6e);
    _0x5b849b.renderOrder = _0x1734e0 - 2;
    for (const _0x12a324 of [-0.3, 0.3]) {
      const _0x3d0b3d = new THREE.Mesh(_0x496f84, _0x27073a);
      _0x3d0b3d.position.set(_0x12a324, 0.66, 0.72);
      _0x3d0b3d.renderOrder = _0x1734e0 + 3;
      _0x3a95b9.add(_0x3d0b3d);
    }
    for (const [_0x55f174, _0xd5086f, _0x3f45e9, _0x3b907d] of _0x1ef984) {
      const _0x265a1f = new THREE.Mesh(_0x324f6b, _0x4cb3b3);
      _0x265a1f.position.set(_0x55f174 * (1 + _0xd5086f * 0.12), Math.sqrt(Math.max(0, 1 - _0x55f174 * _0x55f174 - _0xd5086f * _0xd5086f)) * -0.45 - 0.012, _0xd5086f);
      _0x265a1f.scale.set(_0x3f45e9, 1, _0x3b907d);
      _0x265a1f.renderOrder = _0x1734e0 + 3;
      _0x3a95b9.add(_0x265a1f);
    }
    _0x181925.add(_0x5b849b, _0x3a95b9);
    return {
      paw: _0x3a95b9,
      rim: _0x5b849b
    };
  }
  const _0x358afb = [-1, 1].map(_0x20f259 => {
    const {
      paw: _0x5256da,
      rim: _0x28dee5
    } = _0x515d8e(_0x496b41, 0);
    _0x5256da.scale.set(0.17, 0.1, 0.15);
    _0x5256da.position.set(_0x20f259 * 0.44, 0.06, 0.4);
    _0x5256da.rotation.y = _0x20f259 * 0.25;
    _0x28dee5.scale.set(0.186, 0.114, 0.166);
    _0x28dee5.position.copy(_0x5256da.position);
    _0x28dee5.rotation.copy(_0x5256da.rotation);
    _0x5256da.userData.rim = _0x28dee5;
    _0x5256da.userData.home = _0x5256da.position.clone();
    return _0x5256da;
  });
  function _0x1b2884(_0x3a28e1, _0x474245, _0x37ad2f, _0x39bd65) {
    if (_0x3a28e1.line.outer === _0x474245) {
      return;
    }
    _0x3a28e1.line.outer = _0x474245;
    for (const _0x118293 of _0x3a28e1.rims) {
      _0x118293.material = _0x474245 ? _0x104fde : _0x37ad2f;
      _0x118293.renderOrder = _0x474245 ? -1 : _0x39bd65;
    }
  }
  const _0x2314a6 = [-1, 1].map(_0x23fd51 => {
    const _0x2872c7 = _0x496b41.children.length;
    const _0x319b1a = {
      outer: false
    };
    const _0x4103cb = K.limb(_0x496b41, {
      segments: 30,
      radial: 12,
      fill: _0x14a777.arms[_0x23fd51 < 0 ? 0 : 1],
      outline: _0x2195eb,
      order: 1,
      edge: _0x2a8370 => (_0x319b1a.outer ? 0.022 : _0x3d778b(-0.03, 0.012, _0x2eb9d4(0.06, 0.2, _0x2a8370))) * _0x4b0b1f
    });
    _0x4103cb.line = _0x319b1a;
    _0x4103cb.all = _0x496b41.children.slice(_0x2872c7);
    for (const _0x2ea7fb of _0x4103cb.all) {
      _0x2ea7fb.visible = false;
    }
    _0x4103cb.joints = [_0x3eee63(0, 0, 0), _0x3eee63(0, 0, 0), _0x3eee63(0, 0, 0), _0x3eee63(0, 0, 0)];
    _0x4103cb.runs = Array.from({
      length: 5
    }, () => ({
      a: _0x3eee63(0, 0, 0),
      b: _0x3eee63(0, 0, 0),
      c: _0x3eee63(0, 0, 0),
      bent: false,
      len: 0
    }));
    return _0x4103cb;
  });
  const _0x5c8745 = _0x3eee63(0, 0, 0);
  const _0x424ddb = _0x3eee63(0, 0, 0);
  function _0x136512(_0x4ecfa5, _0xd0201f) {
    const _0x444843 = _0x4ecfa5.joints;
    const _0x1484fa = _0x4ecfa5.runs;
    let _0x231ba0 = 0;
    let _0x3fda25 = 0;
    let _0xfbca07 = _0x444843[0];
    _0x4ecfa5.at = [];
    for (let _0x1f4713 = 1; _0x1f4713 < _0x444843.length - 1; _0x1f4713++) {
      const _0x22eef8 = _0x5c8745.subVectors(_0x444843[_0x1f4713], _0x444843[_0x1f4713 - 1]).length();
      const _0x3521f0 = _0x424ddb.subVectors(_0x444843[_0x1f4713 + 1], _0x444843[_0x1f4713]).length();
      _0x5c8745.divideScalar(_0x22eef8 || 1);
      _0x424ddb.divideScalar(_0x3521f0 || 1);
      const _0x4db8ed = Math.min(_0xd0201f[_0x1f4713 - 1], _0x22eef8 * 0.45, _0x3521f0 * 0.45);
      const _0x4599d7 = _0x1484fa[_0x231ba0++];
      const _0x14d68e = _0x1484fa[_0x231ba0++];
      _0x4599d7.bent = false;
      _0x4599d7.a.copy(_0xfbca07);
      _0x4599d7.b.copy(_0x444843[_0x1f4713]).addScaledVector(_0x5c8745, -_0x4db8ed);
      _0x4599d7.len = _0x4599d7.a.distanceTo(_0x4599d7.b);
      _0x14d68e.bent = true;
      _0x14d68e.a.copy(_0x4599d7.b);
      _0x14d68e.c.copy(_0x444843[_0x1f4713]);
      _0x14d68e.b.copy(_0x444843[_0x1f4713]).addScaledVector(_0x424ddb, _0x4db8ed);
      _0x14d68e.len = _0x4db8ed * (1 + _0x5c8745.dot(_0x424ddb) * 0.5 + 0.5);
      _0x3fda25 += _0x4599d7.len;
      _0x4ecfa5.at.push(_0x3fda25 + _0x14d68e.len / 2);
      _0x3fda25 += _0x14d68e.len;
      _0xfbca07 = _0x14d68e.b;
    }
    const _0x315991 = _0x1484fa[_0x231ba0++];
    _0x315991.bent = false;
    _0x315991.a.copy(_0xfbca07);
    _0x315991.b.copy(_0x444843[_0x444843.length - 1]);
    _0x315991.len = _0x315991.a.distanceTo(_0x315991.b);
    _0x3fda25 += _0x315991.len;
    _0x4ecfa5.n = _0x231ba0;
    _0x4ecfa5.total = _0x3fda25;
    _0x4ecfa5.at = _0x4ecfa5.at.map(_0x50b65f => _0x50b65f / _0x3fda25);
  }
  function _0x48aa7a(_0x5ecbf2, _0xe451c3, _0xca9b93) {
    let _0x3e1480 = _0xe451c3 * _0x5ecbf2.total;
    for (let _0x1f4614 = 0; _0x1f4614 < _0x5ecbf2.n; _0x1f4614++) {
      const _0x1219a6 = _0x5ecbf2.runs[_0x1f4614];
      if (_0x3e1480 <= _0x1219a6.len || _0x1f4614 === _0x5ecbf2.n - 1) {
        const _0x42bbd9 = _0x1219a6.len > 0 ? Math.min(1, _0x3e1480 / _0x1219a6.len) : 0;
        const _0xfe0ee8 = 1 - _0x42bbd9;
        if (!_0x1219a6.bent) {
          return _0xca9b93.lerpVectors(_0x1219a6.a, _0x1219a6.b, _0x42bbd9);
        }
        return _0xca9b93.set(_0xfe0ee8 * _0xfe0ee8 * _0x1219a6.a.x + _0xfe0ee8 * 2 * _0x42bbd9 * _0x1219a6.c.x + _0x42bbd9 * _0x42bbd9 * _0x1219a6.b.x, _0xfe0ee8 * _0xfe0ee8 * _0x1219a6.a.y + _0xfe0ee8 * 2 * _0x42bbd9 * _0x1219a6.c.y + _0x42bbd9 * _0x42bbd9 * _0x1219a6.b.y, _0xfe0ee8 * _0xfe0ee8 * _0x1219a6.a.z + _0xfe0ee8 * 2 * _0x42bbd9 * _0x1219a6.c.z + _0x42bbd9 * _0x42bbd9 * _0x1219a6.b.z);
      }
      _0x3e1480 -= _0x1219a6.len;
    }
    return _0xca9b93;
  }
  const _0x4752d3 = new THREE.Quaternion();
  const _0xc82338 = _0x3eee63(0, 0, 0);
  const _0x4b3873 = _0x3eee63(0, 0, 0);
  const _0x462bfa = _0x3eee63(0, 1, 0);
  const _0x541a08 = _0x3eee63(0, 0, 0);
  const _0x3f2483 = _0x3eee63(0, 0, 0);
  const _0x5dd2ce = _0x3eee63(0, 0, 0);
  const _0x53f6c4 = _0x3eee63(0, 0, 0);
  const _0x3515ec = _0x3eee63(0, 0, 0);
  const _0x4f5dcf = _0x3eee63(0, 0, 0);
  const _0x4fb360 = _0x3eee63(0, 1, 0.6);
  const _0x58b53e = new THREE.Matrix4();
  function _0x49f0e1(_0x5a7156, _0x71f773, _0x3e29fa = _0x4fb360) {
    _0x4f5dcf.copy(_0x5a7156).normalize();
    _0x53f6c4.copy(_0x3e29fa).addScaledVector(_0x4f5dcf, -_0x4f5dcf.dot(_0x3e29fa));
    if (_0x53f6c4.lengthSq() < 0.0001) {
      _0x53f6c4.set(0, 1, 0);
    }
    _0x53f6c4.normalize();
    _0x3515ec.crossVectors(_0x53f6c4, _0x4f5dcf);
    return _0x71f773.setFromRotationMatrix(_0x58b53e.makeBasis(_0x3515ec, _0x53f6c4, _0x4f5dcf));
  }
  function _0x529d8b(_0x24c0af) {
    const _0x1655ca = _0x537956(0.1);
    _0x358afb.forEach((_0x218246, _0x48a129) => {
      _0x5dd2ce.copy(_0x218246.userData.home).add(_0x24c0af[_0x48a129]);
      _0x55735(_0x5dd2ce.x, _0x5dd2ce.y, _0x5dd2ce.z, _0x218246.position);
      _0x55735((_0x48a129 ? 1 : -1) * 0.3 * _0xf94d89.girth, 0.34, 0.08, _0x541a08);
      _0x218246.quaternion.setFromAxisAngle(_0x3eee63(0, 1, 0), (_0x48a129 ? 1 : -1) * 0.25);
      const _0x2f6e0e = _0x3c58ba.hind && _0x3c58ba.hind[_0x48a129];
      const [, _0x542f04, _0x58ae39] = _0x2314a6[_0x48a129].joints;
      _0x542f04.lerpVectors(_0x541a08, _0x218246.position, 0.5);
      if (_0x2f6e0e && _0x1655ca > 0) {
        _0x218246.position.lerp(_0x3f2483.copy(_0x2f6e0e.paw).add(_0x24c0af[_0x48a129]), _0x1655ca);
        _0x542f04.lerp(_0x2f6e0e.knee, _0x1655ca);
        _0xc82338.subVectors(_0x218246.position, _0x542f04).normalize();
        _0x4b3873.set(_0xc82338.x, 0, Math.max(_0xc82338.z, 0) + 0.6);
        _0x218246.quaternion.slerp(_0x49f0e1(_0x2f6e0e.toes || _0x4b3873, _0x4752d3, _0x2f6e0e.top || _0x462bfa), _0x1655ca);
      }
      _0x58ae39.lerpVectors(_0x542f04, _0x218246.position, 0.5);
      _0x218246.scale.set(0.17, 0.1, 0.15);
      _0x218246.userData.rim.scale.copy(_0x218246.scale).addScalar(0.016 * _0x4b0b1f);
      _0x218246.userData.rim.visible = _0x4b0b1f > 0.001;
      _0x218246.userData.rim.position.copy(_0x218246.position);
      _0x218246.userData.rim.quaternion.copy(_0x218246.quaternion);
      const _0x20b685 = _0x2314a6[_0x48a129];
      const _0xff27c = _0x1655ca > 0.15;
      for (const _0x25458a of _0x20b685.all) {
        _0x25458a.visible = _0xff27c;
      }
      if (!_0xff27c) {
        return;
      }
      _0x1b2884(_0x20b685, true, _0x2195eb, 0);
      const _0x15d03e = _0x20b685.joints;
      _0x15d03e[0].copy(_0x541a08);
      _0x15d03e[3].copy(_0x218246.position).addScaledVector(_0xc82338.set(0, 1, 0).applyQuaternion(_0x218246.quaternion), 0.07).addScaledVector(_0xc82338.set(0, 0, 1).applyQuaternion(_0x218246.quaternion), -0.08);
      _0x136512(_0x20b685, [0.3, 0.3]);
      _0x20b685.update((_0x2f48a0, _0x29c41c) => _0x48aa7a(_0x20b685, _0x2f48a0, _0x29c41c), _0x5f0972 => _0x3d778b(0.15, 0.09, _0x2eb9d4(0, 1, _0x5f0972)));
    });
  }
  const _0x234024 = new THREE.Group();
  _0x234024.position.set(0, _0x5b7579 - 0.12, 0.06);
  _0x496b41.add(_0x234024);
  const _0x3d51d4 = 1.13;
  const _0x3b85ab = _0x42a7e2.getSpacedPoints(400);
  const _0xc4ab59 = _0x51e181 => _0x3b85ab.reduce((_0x5134cd, _0xca1942) => Math.abs(_0xca1942.y - _0x51e181) < Math.abs(_0x5134cd.y - _0x51e181) ? _0xca1942 : _0x5134cd).x * _0xf94d89.girth;
  const _0x1a2736 = _0xc4ab59(_0x3d51d4);
  const _0x3caadc = 0.07;
  const [_0x51780b, _0x27b94b, _0x566e17, _0x4d6679] = [K.flat("#d9483b"), K.back("#1d1d1b"), K.flat("#e8b93a"), K.back("#1d1d1b")].map(_0x5de8ce => K.towardEye(_0x5de8ce, _0x3caadc));
  const _0x36f12e = new THREE.Group();
  const _0x6dae92 = K.limb(_0x36f12e, {
    segments: 40,
    radial: 8,
    fill: _0x51780b,
    outline: _0x27b94b,
    order: 1,
    edge: _0x53d669 => _0x2eb9d4(0, 0.22, Math.min(_0x53d669, 1 - _0x53d669)) * 0.01
  });
  _0x6dae92.update((_0x508823, _0x1fb74e) => {
    const _0x156c2a = _0x3d778b(-1.3, 1.3, _0x508823);
    return _0x1fb74e.set(Math.sin(_0x156c2a) * (_0x1a2736 + 0.004), (1 - Math.cos(_0x156c2a)) * 0.012, Math.cos(_0x156c2a) * (_0x1a2736 + 0.004) * 0.82);
  }, _0x3d1041 => (0.25 + _0x2eb9d4(0, 0.22, Math.min(_0x3d1041, 1 - _0x3d1041)) * 0.75) * 0.032);
  const _0x39495f = new THREE.Group();
  {
    const _0x1c3482 = 0.064;
    const _0x2d0edd = new THREE.Mesh(new THREE.SphereGeometry(_0x1c3482, 24, 16), _0x566e17);
    const _0x1fbacb = new THREE.Mesh(new THREE.SphereGeometry(_0x1c3482 + 0.012, 24, 16), _0x4d6679);
    const _0x3eab37 = _0x49e2b6 => {
      const _0x4b1124 = K.towardEye(K.flat(_0x49e2b6), _0x3caadc);
      _0x4b1124.polygonOffset = true;
      _0x4b1124.polygonOffsetFactor = -2;
      _0x4b1124.polygonOffsetUnits = -2;
      return _0x4b1124;
    };
    const _0x8cfd27 = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.013), _0x3eab37("#1d1d1b"));
    _0x8cfd27.position.set(0, -0.022, Math.sqrt(_0x1c3482 ** 2 - 0.00048399999999999995) + 0.002);
    _0x8cfd27.rotation.x = -0.33;
    const _0x4cb039 = new THREE.Mesh(new THREE.CircleGeometry(0.015, 12), _0x3eab37("#fff6d8"));
    _0x4cb039.position.set(-0.022, 0.024, Math.sqrt(_0x1c3482 ** 2 - 0.00048399999999999995 - 0.000576) + 0.002);
    _0x4cb039.rotation.set(-0.35, -0.35, 0);
    const _0x26a77e = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.007, 8, 16), K.towardEye(K.flat("#1d1d1b"), _0x3caadc));
    _0x26a77e.position.y = _0x1c3482 + 0.01;
    const _0x5e69a0 = new THREE.Group();
    _0x5e69a0.position.y = -(_0x1c3482 + 0.018);
    _0x5e69a0.add(_0x1fbacb, _0x2d0edd, _0x8cfd27, _0x4cb039, _0x26a77e);
    _0x39495f.add(_0x5e69a0);
    _0x39495f.position.set(0, -0.012, (_0x1a2736 + 0.04) * 0.82);
  }
  _0x36f12e.add(_0x39495f);
  _0x36f12e.visible = false;
  _0x496b41.add(_0x36f12e);
  const _0x13da3e = [..._0x36f12e.children];
  const _0x590cef = new THREE.Group();
  _0x590cef.position.set(0, 0.42, 0.04);
  _0x234024.add(_0x590cef);
  const _0x7fcdb7 = _0x3eee63(0.56, 0.47, 0.47);
  const _0x4c9e6d = new THREE.SphereGeometry(1, 64, 44);
  const _0x3c626b = _0x4c9e6d.attributes.position;
  for (let _0x4e2bec = 0; _0x4e2bec < _0x3c626b.count; _0x4e2bec++) {
    const _0x171cfa = _0x3c626b.getY(_0x4e2bec);
    const _0x595848 = 1 + Math.exp(-(((_0x171cfa + 0.38) / 0.4) ** 2)) * 0.08 - (_0x171cfa + 0.2) * 0.08;
    _0x3c626b.setXYZ(_0x4e2bec, _0x3c626b.getX(_0x4e2bec) * _0x595848, _0x171cfa > 0 ? _0x171cfa * (1 - _0x171cfa * 0.06) : _0x171cfa * 0.96, _0x3c626b.getZ(_0x4e2bec));
  }
  _0x4c9e6d.computeVertexNormals();
  const _0x516b0f = new THREE.Mesh(_0x4c9e6d, _0x14a777.head);
  _0x516b0f.scale.copy(_0x7fcdb7);
  _0x516b0f.renderOrder = 0.6;
  const _0x5281a9 = new THREE.Mesh(_0x4c9e6d, _0x104fde);
  _0x5281a9.scale.set(_0x7fcdb7.x + 0.024, _0x7fcdb7.y + 0.024, _0x7fcdb7.z + 0.02);
  _0x5281a9.renderOrder = -1;
  const _0x31f17c = new THREE.ShaderMaterial({
    uniforms: {
      uColor: {
        value: new THREE.Color("#151515")
      },
      uWidth: {
        value: 0.05
      }
    },
    side: THREE.BackSide,
    vertexShader: "\n      uniform float uWidth;\n      void main() {\n        float w = uWidth * (1.0 - smoothstep(-0.55, 0.05, position.y));\n        gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * w, 1.0);\n      }",
    fragmentShader: "uniform vec3 uColor; void main() { gl_FragColor = vec4(uColor, 1.0); }"
  });
  const _0x2e8e16 = new THREE.Mesh(_0x4c9e6d, _0x31f17c);
  _0x2e8e16.scale.copy(_0x7fcdb7);
  _0x590cef.add(_0x5281a9, _0x2e8e16, _0x516b0f);
  const _0x9e3e0c = _0x3eee63(0.26, 0.21, -0.06);
  const _0x30a982 = 1.12;
  const _0xb09c2e = _0x2f00f8 => 0.2 + (_0x2f00f8 - 1) * 0.5;
  const _0x17a3cf = [[0.225, 0.1], [0.185, 0.19], [0.135, 0.27], [0.08, 0.33], [0.035, 0.36], [0, 0.37]];
  const _0x59e971 = (_0x327439, _0x2ec3e6) => {
    const _0x446cfa = _0xb09c2e(_0x327439);
    const _0x15d6ae = Math.cos(_0x446cfa);
    const _0x49e21d = Math.sin(_0x446cfa);
    const _0x6ea7f1 = [];
    for (let _0x31ba8c = 0; _0x31ba8c <= 200; _0x31ba8c++) {
      const _0xa57336 = -0.6 + _0x31ba8c * 1.6 / 200;
      const _0x5c4134 = 1 + Math.exp(-(((_0xa57336 + 0.38) / 0.4) ** 2)) * 0.08 - (_0xa57336 + 0.2) * 0.08;
      const _0x269998 = (_0x7fcdb7.x + _0x2ec3e6) * _0x5c4134 * Math.sqrt(Math.max(0, 1 - _0xa57336 * _0xa57336)) - _0x9e3e0c.x;
      const _0x5b81d8 = (_0x7fcdb7.y + _0x2ec3e6) * (_0xa57336 > 0 ? _0xa57336 * (1 - _0xa57336 * 0.06) : _0xa57336 * 0.96) - _0x9e3e0c.y;
      _0x6ea7f1.push([_0x15d6ae * _0x269998 - _0x49e21d * _0x5b81d8, (_0x49e21d * _0x269998 + _0x15d6ae * _0x5b81d8) / _0x30a982]);
    }
    return _0x540b80 => {
      for (let _0x4c17bc = 1; _0x4c17bc < _0x6ea7f1.length; _0x4c17bc++) {
        const [_0x301ea8, _0x9dd797] = _0x6ea7f1[_0x4c17bc - 1];
        const [_0x25b385, _0x294cbb] = _0x6ea7f1[_0x4c17bc];
        if ((_0x9dd797 - _0x540b80) * (_0x294cbb - _0x540b80) <= 0 && _0x9dd797 !== _0x294cbb) {
          return _0x301ea8 + (_0x25b385 - _0x301ea8) * (_0x540b80 - _0x9dd797) / (_0x294cbb - _0x9dd797);
        }
      }
      return 0;
    };
  };
  const _0x4a77e3 = (_0x43577d, _0x529aa1, _0x47432c) => {
    const _0x61b3b3 = K.clamp(0.5 + (_0x43577d - _0x529aa1) * 0.5 / _0x47432c, 0, 1);
    return _0x3d778b(_0x529aa1, _0x43577d, _0x61b3b3) + _0x47432c * _0x61b3b3 * (1 - _0x61b3b3);
  };
  const _0x10a82c = (_0x244a04, _0x1537dd) => {
    const _0x592465 = ([_0x588bd4, _0x5d37eb]) => [_0x588bd4 * (1 + (_0x244a04 - 1) * _0x2eb9d4(-0.06, 0.2, _0x5d37eb)), -0.06 + (_0x5d37eb + 0.06) * (1 + (_0x244a04 - 1) * 0.6)];
    const _0x43c7fd = _0x17a3cf.length - 1;
    const _0x239afb = _0x17a3cf.map(_0x592465).map(([_0x3beb3b, _0x1b5273], _0x203b6e) => [_0x3beb3b && _0x3beb3b + _0x1537dd, _0x1b5273 + _0x1537dd * (_0x203b6e / _0x43c7fd) ** 2]);
    const _0x470261 = _0x59e971(_0x244a04, _0x1537dd && 0.024 * _0x3a5e0e);
    const [[_0x436cab, _0x3817c7], [_0x24149e, _0x34b8ec]] = _0x239afb;
    const _0x3294a0 = _0x1ac034 => _0x436cab + (_0x24149e - _0x436cab) * (_0x1ac034 - _0x3817c7) / (_0x34b8ec - _0x3817c7);
    let _0x50d1e8 = _0x3817c7;
    while (_0x50d1e8 > -0.2 && _0x3294a0(_0x50d1e8) > _0x470261(_0x50d1e8)) {
      _0x50d1e8 -= 0.002;
    }
    const _0x158536 = _0x1134c0 => _0x4a77e3(_0x3294a0(_0x1134c0), _0x470261(_0x1134c0) - 0.006, 0.03);
    const _0x19ee24 = _0x45b7d3 => _0x45b7d3 > _0x50d1e8 ? _0x158536(_0x45b7d3) : _0x3d778b(_0x158536(_0x45b7d3), _0x470261(_0x45b7d3) - 0.09, _0x2eb9d4(_0x50d1e8, _0x50d1e8 - 0.12, _0x45b7d3));
    const _0x3b050e = [[0, -0.25], [0.2, -0.24]];
    for (let _0x3aa75c = 0; _0x3aa75c < 16; _0x3aa75c++) {
      const _0x19b129 = -0.2 + (_0x3817c7 + 0.2) * _0x3aa75c / 16;
      _0x3b050e.push([_0x19ee24(_0x19b129), _0x19b129]);
    }
    return {
      pts: _0x3b050e.concat(_0x239afb),
      meet: [_0x19ee24(_0x50d1e8 - 0.03), _0x50d1e8 - 0.03],
      join: _0x50d1e8
    };
  };
  const _0x50e4a7 = ({
    pts: _0x64e198,
    join: _0x1886f8
  }) => {
    const _0x57ffef = new THREE.LatheGeometry(new THREE.SplineCurve(_0x64e198.map(([_0x1f7507, _0x16e6f5]) => new THREE.Vector2(_0x1f7507, _0x16e6f5))).getPoints(48), 40);
    const _0x21ed1f = _0x57ffef.attributes.position;
    for (let _0x17a340 = 0; _0x17a340 < _0x21ed1f.count; _0x17a340++) {
      _0x21ed1f.setZ(_0x17a340, _0x21ed1f.getZ(_0x17a340) * _0x3d778b(1, 0.3, _0x2eb9d4(_0x1886f8, _0x1886f8 - 0.1, _0x21ed1f.getY(_0x17a340))));
    }
    return _0x57ffef;
  };
  const _0x556745 = {};
  const _0x10a135 = _0x41d229 => _0x556745[_0x41d229 + ":" + _0x3a5e0e.toFixed(4)] ||= (() => {
    const _0x737fe1 = [0, 0.026 * _0x3a5e0e].map(_0x47774c => {
      const _0x3671da = _0x50e4a7(_0x10a82c(_0x41d229, _0x47774c));
      _0x3671da.setAttribute("rest", _0x50e4a7(_0x10a82c(1, _0x47774c)).attributes.position);
      _0x3671da.computeVertexNormals();
      return _0x3671da;
    });
    return {
      geos: _0x737fe1,
      meet: _0x10a82c(_0x41d229, 0).meet
    };
  })();
  const _0x51f72b = new THREE.Euler();
  const _0x4c2a92 = _0x3eee63();
  const _0x343395 = _0x3eee63();
  const _0x3d4901 = (_0x1108af, _0x4d302b, _0x56be79) => {
    _0x1108af.group.rotation.set(_0x56be79, 0, _0x4d302b);
    _0x4c2a92.copy(_0x1108af.meet).multiplyScalar(_0x2eb9d4(0, 0.1, _0x1108af.tilt + _0x1108af.s * _0x4d302b)).multiply(_0x1108af.group.scale);
    _0x343395.copy(_0x4c2a92).applyEuler(_0x51f72b.set(-0.12, 0, -_0x1108af.s * _0x1108af.tilt));
    _0x1108af.group.position.set(_0x1108af.s * _0x9e3e0c.x, _0x9e3e0c.y, _0x9e3e0c.z).add(_0x343395).sub(_0x4c2a92.applyEuler(_0x1108af.group.rotation));
  };
  const _0x595a0a = (_0x5697a3, _0x2dbf11) => {
    const {
      geos: [_0x564ab4, _0x3a6c12],
      meet: _0x363dcf
    } = _0x10a135(_0x2dbf11);
    _0x5697a3.mesh.geometry = _0x564ab4;
    _0x5697a3.rim.geometry = _0x3a6c12;
    _0x5697a3.rim.visible = _0x3a5e0e > 0.001;
    _0x5697a3.tilt = _0xb09c2e(_0x2dbf11);
    _0x5697a3.meet = _0x3eee63(_0x5697a3.s * _0x363dcf[0], _0x363dcf[1], 0);
    _0x3d4901(_0x5697a3, -_0x5697a3.s * _0x5697a3.tilt, -0.12);
  };
  const _0x331ba5 = [-1, 1].map(_0x5c389d => {
    const _0x39263c = new THREE.Group();
    _0x39263c.scale.set(1, _0x30a982, 1);
    const _0x26e3a2 = new THREE.Mesh(undefined, _0x14a777.ears[_0x5c389d < 0 ? 0 : 1]);
    _0x26e3a2.scale.set(1, 1, 0.5);
    const _0x13c401 = new THREE.Mesh(undefined, _0x104fde);
    _0x13c401.scale.set(1, 1, 0.56);
    _0x13c401.renderOrder = 0.5;
    _0x26e3a2.renderOrder = 0.6;
    _0x39263c.add(_0x13c401, _0x26e3a2);
    _0x590cef.add(_0x39263c);
    const _0x1d7b76 = {
      group: _0x39263c,
      mesh: _0x26e3a2,
      rim: _0x13c401,
      s: _0x5c389d,
      tilt: 0.2,
      meet: _0x3eee63()
    };
    _0x595a0a(_0x1d7b76, 1);
    return _0x1d7b76;
  });
  const _0x2b8fda = new THREE.CircleGeometry(1, 36);
  const _0x590117 = [-1, 1].map(_0x3b3ef3 => {
    const _0x1c14f2 = _0x3b3ef3 * 0.235;
    const _0xb115bd = 0.04;
    const _0x1a6df5 = _0x7fcdb7.z * Math.sqrt(Math.max(0, 1 - (_0x1c14f2 / _0x7fcdb7.x) ** 2 - (_0xb115bd / _0x7fcdb7.y) ** 2));
    const _0x32b6c5 = new THREE.Group();
    _0x32b6c5.position.set(_0x1c14f2, _0xb115bd, _0x1a6df5 + 0.005);
    const _0x50acfd = _0x3eee63(_0x1c14f2 / (_0x7fcdb7.x * _0x7fcdb7.x), _0xb115bd / (_0x7fcdb7.y * _0x7fcdb7.y), _0x1a6df5 / (_0x7fcdb7.z * _0x7fcdb7.z)).normalize();
    _0x32b6c5.quaternion.setFromUnitVectors(_0x3eee63(0, 0, 1), _0x50acfd);
    const _0x4101f7 = _0xc733d2[_0x3b3ef3 < 0 ? 0 : 1];
    const _0x195874 = new THREE.Mesh(_0x2b8fda, _0x4101f7);
    _0x195874.scale.set(0.155, 0.14, 1);
    _0x195874.renderOrder = 10;
    const _0x5c46cb = new THREE.Mesh(_0x2b8fda, _0x39b09d);
    _0x5c46cb.scale.set(0.05, 0.11, 1);
    _0x5c46cb.position.z = 0.002;
    _0x5c46cb.renderOrder = 11;
    const _0x11f8e0 = new THREE.Group();
    for (let _0xecc79e = 0; _0xecc79e < 3; _0xecc79e++) {
      const _0x54d6b0 = new THREE.Mesh(_0x2b8fda, _0x31f261);
      _0x54d6b0.renderOrder = 12;
      _0x11f8e0.add(_0x54d6b0);
    }
    const _0x1a6715 = new K.TaperTube(16, 6, _0x2d1cfa, 11);
    _0x1a6715.mesh.visible = false;
    _0x32b6c5.add(_0x195874, _0x5c46cb, _0x11f8e0, _0x1a6715.mesh);
    const _0xe6956e = new THREE.Mesh(_0x2b8fda, _0x100efa);
    _0xe6956e.scale.set(0.085, 0.048, 1);
    _0xe6956e.position.set(_0x3b3ef3 * 0.06, -0.15, 0.001);
    _0xe6956e.renderOrder = 10;
    _0x32b6c5.add(_0xe6956e);
    _0x590cef.add(_0x32b6c5);
    const _0x41d8d0 = {
      s: _0x3b3ef3,
      group: _0x32b6c5,
      iris: _0x195874,
      pupil: _0x5c46cb,
      shine: _0x11f8e0,
      arc: _0x1a6715.mesh,
      lid: _0x1a6715,
      lidK: 0
    };
    _0x3c273d(_0x41d8d0, 1);
    return _0x41d8d0;
  });
  function _0x3c273d(_0x29e83b, _0x34f88e) {
    if (Math.abs(_0x29e83b.lidK - _0x34f88e) < 0.02) {
      return;
    }
    _0x29e83b.lidK = _0x34f88e;
    const _0x152be1 = _0x2eb9d4(0.2, -1, _0x34f88e);
    _0x29e83b.lid.update((_0x90c1e7, _0x44ff4d) => _0x44ff4d.set(_0x3d778b(-0.12, 0.12, _0x90c1e7), _0x34f88e * -0.045 * Math.sin(_0x90c1e7 * Math.PI) + (_0x34f88e - 1) * 0.0125, 0.004), _0x49b32e => 0.011 + _0x152be1 * 0.004 + (0.006 + _0x152be1 * 0.004) * Math.sin(_0x49b32e * Math.PI));
  }
  const _0x38b5e7 = [];
  for (const _0x5a189c of [-1, 1]) {
    for (let _0x365fd4 = 0; _0x365fd4 < 3; _0x365fd4++) {
      const _0x453af6 = new K.TaperTube(10, 4, _0xe346bf, 12);
      const _0x21619b = -0.17 - _0x365fd4 * 0.04;
      const _0x31ba02 = _0x3eee63(_0x5a189c * 0.31, _0x21619b, 0.4);
      const _0x1161a7 = _0x3eee63(_0x5a189c * 0.54, _0x21619b + 0.012 - _0x365fd4 * 0.014, 0.29);
      const _0x161f1a = _0x3eee63(_0x5a189c * 0.74, _0x21619b - 0.015 - _0x365fd4 * 0.055, 0.13);
      _0x453af6.update((_0x5cba7d, _0x40f161) => _0x40f161.set((1 - _0x5cba7d) ** 2 * _0x31ba02.x + (1 - _0x5cba7d) * 2 * _0x5cba7d * _0x1161a7.x + _0x5cba7d * _0x5cba7d * _0x161f1a.x, (1 - _0x5cba7d) ** 2 * _0x31ba02.y + (1 - _0x5cba7d) * 2 * _0x5cba7d * _0x1161a7.y + _0x5cba7d * _0x5cba7d * _0x161f1a.y, (1 - _0x5cba7d) ** 2 * _0x31ba02.z + (1 - _0x5cba7d) * 2 * _0x5cba7d * _0x1161a7.z + _0x5cba7d * _0x5cba7d * _0x161f1a.z), _0x2ffebe => (1 - _0x2ffebe * 0.5) * 0.006);
      _0x590cef.add(_0x453af6.mesh);
      _0x38b5e7.push(_0x453af6.mesh);
    }
  }
  const _0x2f8093 = (_0xb8d28, _0x41ba6a) => _0x7fcdb7.z * Math.sqrt(Math.max(0, 1 - (_0xb8d28 / _0x7fcdb7.x) ** 2 - (_0x41ba6a / _0x7fcdb7.y) ** 2));
  const _0x4b8f20 = new THREE.Group();
  {
    const _0x57d902 = -0.15;
    const _0x3761d1 = new THREE.Shape();
    _0x3761d1.moveTo(-0.045, 0.012);
    _0x3761d1.quadraticCurveTo(0, 0.026, 0.045, 0.012);
    _0x3761d1.quadraticCurveTo(0.05, 0.004, 0.012, -0.024);
    _0x3761d1.quadraticCurveTo(0, -0.032, -0.012, -0.024);
    _0x3761d1.quadraticCurveTo(-0.05, 0.004, -0.045, 0.012);
    const _0x38cc2c = new THREE.Mesh(new THREE.ShapeGeometry(_0x3761d1, 10), _0x479958);
    _0x38cc2c.position.set(0, _0x57d902, _0x2f8093(0, _0x57d902) + 0.006);
    _0x38cc2c.quaternion.setFromUnitVectors(_0x3eee63(0, 0, 1), _0x3eee63(0, _0x57d902 / (_0x7fcdb7.y * _0x7fcdb7.y), _0x2f8093(0, _0x57d902) / (_0x7fcdb7.z * _0x7fcdb7.z)).normalize());
    _0x38cc2c.scale.setScalar(1.2);
    _0x38cc2c.renderOrder = 12;
    const _0x29a7a7 = new K.TaperTube(24, 4, _0x168c89, 12);
    _0x29a7a7.update((_0x4f95fd, _0x363462) => {
      const _0x50ce56 = _0x3d778b(-0.07, 0.07, _0x4f95fd);
      const _0x10a7b9 = _0x57d902 - 0.035 - Math.sin(Math.abs(_0x50ce56) / 0.07 * Math.PI) * 0.022;
      return _0x363462.set(_0x50ce56, _0x10a7b9, _0x2f8093(_0x50ce56, _0x10a7b9) + 0.006);
    }, () => 0.0055);
    _0x4b8f20.add(_0x38cc2c, _0x29a7a7.mesh);
  }
  _0x590cef.add(_0x4b8f20);
  const _0xd6e4bf = new THREE.Group();
  {
    const _0x2cf668 = -0.25;
    const _0x20d116 = new THREE.Mesh(_0x2b8fda, _0x2c4b3c("#5b2128"));
    _0x20d116.scale.set(0.105, 0.1, 1);
    const _0x4a31f1 = new THREE.Mesh(_0x2b8fda, _0x2c4b3c("#1d1d1b"));
    _0x4a31f1.scale.set(0.122, 0.117, 1);
    const _0x2e4245 = new THREE.Mesh(_0x2b8fda, _0x2c4b3c("#ee8f98"));
    _0x2e4245.scale.set(0.07, 0.042, 1);
    _0x2e4245.position.y = -0.052;
    const _0x3ab940 = [-1, 1].map(_0x4e2b7c => {
      const _0x21dbaa = new THREE.Mesh(new THREE.CircleGeometry(1, 3), _0x2c4b3c("#fbfaf3"));
      _0x21dbaa.scale.set(0.02, 0.03, 1);
      _0x21dbaa.rotation.z = -Math.PI / 2;
      _0x21dbaa.position.set(_0x4e2b7c * 0.055, 0.075, 0);
      return _0x21dbaa;
    });
    _0x4a31f1.renderOrder = 13;
    _0x20d116.renderOrder = 14;
    _0x2e4245.renderOrder = 15;
    for (const _0x30ead6 of _0x3ab940) {
      _0x30ead6.renderOrder = 15;
    }
    _0xd6e4bf.add(_0x4a31f1, _0x20d116, _0x2e4245, ..._0x3ab940);
    _0xd6e4bf.position.set(0, _0x2cf668, _0x2f8093(0, _0x2cf668) + 0.008);
    _0xd6e4bf.quaternion.setFromUnitVectors(_0x3eee63(0, 0, 1), _0x3eee63(0, _0x2cf668 / (_0x7fcdb7.y * _0x7fcdb7.y), _0x2f8093(0, _0x2cf668) / (_0x7fcdb7.z * _0x7fcdb7.z)).normalize());
    _0xd6e4bf.scale.set(1, 0.001, 1);
    _0xd6e4bf.visible = false;
    _0xd6e4bf.userData.y = _0x2cf668;
  }
  _0x590cef.add(_0xd6e4bf);
  const _0x151f8d = new THREE.Group();
  {
    const _0x473ce6 = -0.21;
    const _0x257ac9 = new THREE.Mesh(_0x2b8fda, _0x2c4b3c("#ee8f98"));
    const _0x4fcfb4 = new THREE.Mesh(_0x2b8fda, _0x2c4b3c("#c9606e"));
    _0x257ac9.scale.set(0.03, 1, 1);
    _0x257ac9.position.y = -0.6;
    _0x4fcfb4.scale.set(0.038, 1.12, 1);
    _0x4fcfb4.position.y = -0.6;
    _0x4fcfb4.renderOrder = 13;
    _0x257ac9.renderOrder = 14;
    _0x151f8d.add(_0x4fcfb4, _0x257ac9);
    _0x151f8d.position.set(0, _0x473ce6, _0x2f8093(0, _0x473ce6) + 0.01);
    _0x151f8d.quaternion.setFromUnitVectors(_0x3eee63(0, 0, 1), _0x3eee63(0, _0x473ce6 / (_0x7fcdb7.y * _0x7fcdb7.y), _0x2f8093(0, _0x473ce6) / (_0x7fcdb7.z * _0x7fcdb7.z)).normalize());
    _0x151f8d.visible = false;
  }
  _0x590cef.add(_0x151f8d);
  function _0x3d4357(_0xe90e01) {
    _0x151f8d.visible = _0xe90e01 > 0.02;
    _0x151f8d.scale.set(1, Math.max(0.02, _0xe90e01) * 0.06, 1);
  }
  function _0xd1f7ec(_0x81de78) {
    _0xd6e4bf.visible = _0x81de78 > 0.02;
    _0xd6e4bf.scale.set(0.7 + _0x81de78 * 0.7, Math.max(0.001, _0x81de78 * 1.8), 1);
    _0xd6e4bf.position.y = _0xd6e4bf.userData.y - _0x81de78 * 0.08;
  }
  const _0x290a9e = {
    kind: null
  };
  const _0x3d8640 = {};
  {
    const _0x478e54 = (_0x496319, _0x544840, _0x28b8a2, _0x56264a) => {
      const _0x49fc2b = new THREE.Mesh(_0x496319, K.back(_0x544840));
      _0x49fc2b.scale.setScalar(1 + _0x28b8a2);
      _0x49fc2b.renderOrder = _0x56264a;
      return _0x49fc2b;
    };
    const _0x322801 = (_0x1520df, _0x47b513, _0x925c01) => {
      const _0x29a4fa = new THREE.ConeGeometry(_0x1520df, _0x47b513, 32);
      _0x29a4fa.translate(0, _0x47b513 / 2, 0);
      const _0x2631c8 = new THREE.Mesh(_0x29a4fa, K.flat(_0x925c01));
      _0x2631c8.renderOrder = 16;
      return [_0x478e54(_0x29a4fa, "#1d1d1b", 0.07, 15), _0x2631c8];
    };
    const _0x566da2 = (_0xca5517, _0x4e0f6b, _0x1bf9da) => {
      const _0x517012 = new THREE.SphereGeometry(_0xca5517, 16, 12);
      const _0x122ab9 = new THREE.Mesh(_0x517012, K.flat(_0x4e0f6b));
      _0x122ab9.position.y = _0x1bf9da;
      _0x122ab9.renderOrder = 18;
      const _0x14aa50 = _0x478e54(_0x517012, "#1d1d1b", 0.22, 17);
      _0x14aa50.position.y = _0x1bf9da;
      return [_0x14aa50, _0x122ab9];
    };
    const _0x1313b5 = (_0x4dcf30, _0x2d2155, _0x35549e, _0x595ebf = 18) => {
      const _0x529ab1 = new THREE.TorusGeometry(_0x4dcf30, _0x2d2155, 10, 32);
      _0x529ab1.rotateX(Math.PI / 2);
      const _0x4b25c0 = new THREE.Mesh(_0x529ab1, K.flat(_0x35549e));
      _0x4b25c0.renderOrder = _0x595ebf;
      const _0x354087 = new THREE.Mesh(new THREE.TorusGeometry(_0x4dcf30, _0x2d2155 + 0.012, 10, 32).rotateX(Math.PI / 2), K.back("#1d1d1b"));
      _0x354087.renderOrder = _0x595ebf - 1;
      return [_0x354087, _0x4b25c0];
    };
    const _0x5b80da = (_0x4a5c62, _0x236cdf, _0x53f501, _0x52efe7) => {
      const _0x1d6e5d = new THREE.Group();
      _0x1d6e5d.add(..._0x4a5c62);
      _0x1d6e5d.position.set(_0x236cdf, _0x53f501, 0.02);
      _0x1d6e5d.rotation.set(-0.15, 0, _0x52efe7);
      _0x1d6e5d.visible = false;
      _0x590cef.add(_0x1d6e5d);
      return _0x1d6e5d;
    };
    _0x3d8640.xmas = _0x5b80da([..._0x322801(0.28, 0.56, "#d9483b"), ..._0x1313b5(0.28, 0.065, "#fbf9f3"), ..._0x566da2(0.085, "#fbf9f3", 0.56)], 0.06, 0.3, -0.38);
    const _0x544df9 = new THREE.CylinderGeometry(0.45, 0.45, 0.025, 40);
    const _0x25b291 = new THREE.Mesh(_0x544df9, K.flat("#2b2440"));
    _0x25b291.renderOrder = 16;
    _0x3d8640.halloween = _0x5b80da([_0x478e54(_0x544df9, "#f6f3e8", 0.06, 14), _0x25b291, ..._0x322801(0.22, 0.6, "#2b2440"), ..._0x1313b5(0.21, 0.035, "#9a6bd1", 19)], 0.04, 0.38, -0.25);
    const _0xbfc719 = document.createElement("canvas");
    _0xbfc719.width = 64;
    _0xbfc719.height = 128;
    const _0x300caa = _0xbfc719.getContext("2d");
    ["#6eb2e6", "#fbf9f3", "#ee8fb4", "#fbf9f3", "#93c255", "#fbf9f3"].forEach((_0x20ce53, _0x131cc8) => {
      _0x300caa.fillStyle = _0x20ce53;
      _0x300caa.fillRect(0, _0x131cc8 * 22, 64, 22);
    });
    const _0x52b228 = _0x322801(0.21, 0.54, "#ffffff");
    _0x52b228[1].material = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(_0xbfc719)
    });
    _0x3d8640.birthday = _0x5b80da([..._0x52b228, ..._0x566da2(0.075, "#f2c94c", 0.54)], 0.05, 0.32, -0.3);
  }
  const _0x5713fa = new THREE.Group();
  const _0x194215 = K.towardEye(K.flat("#d9363e"), 0.07);
  const _0x119386 = K.towardEye(K.back("#1d1d1b"), 0.07);
  const _0x1aff9a = K.limb(_0x5713fa, {
    segments: 40,
    radial: 10,
    fill: _0x194215,
    outline: _0x119386,
    order: 2,
    edge: 0.012
  });
  const _0x28ef16 = K.limb(_0x5713fa, {
    segments: 12,
    radial: 10,
    fill: _0x194215,
    outline: _0x119386,
    order: 3,
    edge: 0.012
  });
  const _0x25a467 = () => _0x1a2736 + 0.03;
  _0x1aff9a.update((_0x50b611, _0xb50f08) => {
    const _0x5e8a56 = _0x3d778b(-1.45, 1.45, _0x50b611);
    return _0xb50f08.set(Math.sin(_0x5e8a56) * _0x25a467(), (1 - Math.cos(_0x5e8a56)) * 0.02, Math.cos(_0x5e8a56) * _0x25a467() * 0.86);
  }, _0x392c02 => (0.35 + _0x2eb9d4(0, 0.2, Math.min(_0x392c02, 1 - _0x392c02)) * 0.65) * 0.06);
  const _0x2fda5c = _0x160beb => _0x28ef16.update((_0x3672ff, _0x2bf71c) => _0x2bf71c.set(0.16 + _0x3672ff * 0.05 + _0x160beb * _0x3672ff * _0x3672ff, _0x3672ff * -0.36, _0x25a467() * 0.86 + 0.06 + _0x3672ff * 0.05), _0xd73147 => 0.05 - _0xd73147 * 0.008);
  _0x2fda5c(0);
  _0x5713fa.visible = false;
  _0x36f12e.add(_0x5713fa);
  const _0x385afb = [_0x3eee63(0.42, 0.42, -0.25), _0x3eee63(0.72, 0.24, -0.3), _0x3eee63(0.98, 0.3, -0.32), _0x3eee63(1.12, 0.52, -0.3), _0x3eee63(1.13, 0.76, -0.28), _0x3eee63(1.02, 0.9, -0.26)];
  const _0x1e4f0c = [_0x3eee63(0.42, 0.12, -0.25), _0x3eee63(0.85, 0.1, -0.15), _0x3eee63(1.05, 0.1, 0.1), _0x3eee63(1, 0.1, 0.35), _0x3eee63(0.82, 0.1, 0.5), _0x3eee63(0.6, 0.1, 0.55)];
  const _0x10f012 = [_0x3eee63(0.42, 0.36, -0.25), _0x3eee63(0.7, 0.16, -0.24), _0x3eee63(0.94, 0.07, -0.14), _0x3eee63(1.12, 0.05, -0.02), _0x3eee63(1.28, 0.05, 0.06), _0x3eee63(1.42, 0.06, 0.1)];
  const _0x2ccf92 = _0x3eee63(0.04, -0.16, -0.16);
  const _0x3ecaa9 = 12;
  const _0x4015c2 = 1.25;
  const _0xacddb2 = _0x4015c2 / _0x3ecaa9;
  const _0x15e259 = new THREE.CatmullRomCurve3(_0x385afb.map(_0x57e31e => _0x57e31e.clone()), false, "catmullrom", 0.5);
  const _0x807d3c = new THREE.CatmullRomCurve3(Array.from({
    length: _0x3ecaa9 + 1
  }, () => _0x3eee63()), false, "catmullrom", 0.5);
  const _0x33e9ed = _0x807d3c.points.map(() => _0x3eee63());
  const _0x16c57d = _0x33e9ed.map(() => _0x3eee63());
  const _0x1361a5 = _0x33e9ed.map(() => _0x3eee63());
  let _0x4dfdb0 = true;
  const _0x15adaf = _0x3eee63();
  const _0x117483 = _0x3eee63();
  const _0x2fe8cd = _0x3eee63();
  const _0x2a36ee = _0x3eee63();
  const _0xbe05bc = new THREE.Quaternion();
  const _0x8bd11c = new THREE.Quaternion();
  const _0x2c5fa6 = K.limb(K.scene, {
    segments: 28,
    radial: 14,
    fill: _0x14a777.tail,
    outline: _0x104fde,
    edge: () => 0.022 * _0x3a5e0e,
    capStart: false
  });
  const _0x3f16ce = _0x3eee63(0, 0, 0);
  const _0x5ed157 = _0x3eee63(0, 0, 0);
  const _0x5f2be7 = _0x3eee63(0, 0, 0);
  const _0x3f11c0 = 0.034;
  const _0x1776b1 = [-1, 1].map(_0x3bcbaf => {
    const _0x10c050 = {
      outer: false
    };
    const _0x5ca7c9 = K.limb(K.scene, {
      segments: 24,
      radial: 18,
      fill: _0x14a777.arms[_0x3bcbaf < 0 ? 0 : 1],
      outline: _0x2195eb,
      order: 20,
      edge: _0x344079 => (_0x10c050.outer ? 0.022 : _0x3d778b(-0.03, 0.012, _0x2eb9d4(0.14, 0.42, _0x344079))) * _0x4b0b1f,
      halo: {
        material: _0x104fde,
        edge: () => _0x3f11c0 * _0x3a5e0e,
        order: -1
      }
    });
    _0x5ca7c9.line = _0x10c050;
    const {
      paw: _0x42d107,
      rim: _0x45820c
    } = _0x515d8e(K.scene, 20);
    const _0x157417 = new THREE.Mesh(_0x26cbc6, _0x104fde);
    _0x157417.renderOrder = -1;
    K.scene.add(_0x157417);
    return {
      s: _0x3bcbaf,
      limb: _0x5ca7c9,
      paw: _0x42d107,
      rim: _0x45820c,
      halo: _0x157417,
      shoulderLocal: _0x3eee63(_0x3bcbaf * 0.27, 0.94, 0.22),
      shoulder: _0x3eee63(0, 0, 0),
      c1: _0x3eee63(0, 0, 0),
      c2: _0x3eee63(0, 0, 0),
      hand: _0x3eee63(0, 0, 0)
    };
  });
  const _0x193a97 = _0x3eee63(0, 0, 0);
  const _0x2276a5 = _0x3eee63(0, 0, 0);
  const _0x479adc = new THREE.Quaternion();
  const _0x2679b7 = 0.085;
  const _0x5969af = _0x108fe5 => _0x3d778b(0.135, 0.092, _0x2eb9d4(0, 0.72, _0x108fe5)) + _0x2eb9d4(0.8, 1, _0x108fe5) * 0.014;
  const _0x122585 = 0.44;
  const _0x45953e = 0.5;
  const _0x8cf9b7 = 0.36;
  const _0x2f130a = _0x3eee63(0, 0, 0);
  const _0x152cf6 = _0x3eee63(0, 0, 0);
  const _0x39ed46 = _0x3eee63(0, 0, 0);
  const _0x2eb931 = _0x3eee63(0, 0, 0);
  function _0x50fe88(_0x125d0e, _0x5204c4, _0x12eb7e, _0x33959b, _0x8f0e6e) {
    const _0x39cf29 = _0x122585 + _0x45953e;
    let _0x1c4f8b = _0x5204c4.distanceTo(_0x12eb7e);
    _0x152cf6.subVectors(_0x12eb7e, _0x5204c4).normalize();
    if (_0x1c4f8b > _0x39cf29 * 0.96) {
      _0x5204c4.addScaledVector(_0x152cf6, Math.min(_0x8cf9b7, _0x1c4f8b - _0x39cf29 * 0.96) * _0x33959b);
      _0x1c4f8b = _0x5204c4.distanceTo(_0x12eb7e);
    }
    _0x1c4f8b = Math.min(_0x1c4f8b, _0x39cf29 * 0.999);
    const _0x30f5a1 = (_0x122585 * _0x122585 - _0x45953e * _0x45953e + _0x1c4f8b * _0x1c4f8b) / (_0x1c4f8b * 2);
    const _0x4e8a40 = Math.sqrt(Math.max(0, _0x122585 * _0x122585 - _0x30f5a1 * _0x30f5a1));
    _0x2eb931.copy(_0x5204c4).addScaledVector(_0x152cf6, _0x30f5a1);
    _0x39ed46.set(_0x125d0e.s * 0.55, -1, -0.3);
    _0x39ed46.addScaledVector(_0x152cf6, -_0x39ed46.dot(_0x152cf6)).normalize();
    _0x8f0e6e.copy(_0x2eb931).addScaledVector(_0x39ed46, _0x4e8a40);
    const _0x261006 = (_0x3c58ba.floor ? _0x3c58ba.floor(_0x8f0e6e.x, _0x8f0e6e.z) : 0) + 0.08;
    if (_0x8f0e6e.y < _0x261006) {
      _0x39ed46.subVectors(_0x8f0e6e, _0x2eb931);
      _0x39ed46.y += _0x261006 - _0x8f0e6e.y;
      _0x39ed46.addScaledVector(_0x152cf6, -_0x39ed46.dot(_0x152cf6));
      if (_0x39ed46.lengthSq() > 1e-8) {
        _0x8f0e6e.copy(_0x2eb931).addScaledVector(_0x39ed46.normalize(), _0x4e8a40);
      }
    }
    return _0x8f0e6e;
  }
  const _0x16b93a = [];
  for (let _0x3512e4 = 0; _0x3512e4 < 24; _0x3512e4++) {
    const _0x221d16 = (_0x3512e4 + 0.5) / 24;
    const _0x211928 = Math.sqrt(1 - _0x221d16 * _0x221d16);
    const _0xd708c4 = _0x3512e4 * 2.39996;
    _0x16b93a.push(_0x3eee63(_0x211928 * Math.cos(_0xd708c4), _0x211928 * Math.sin(_0xd708c4), _0x221d16));
  }
  const _0x55d757 = new THREE.Quaternion();
  const _0x1e9577 = new THREE.Quaternion();
  const _0x218ffe = _0x3eee63(0, 0, 0);
  const _0x3e5c12 = _0x3eee63(0, 0, 1);
  const _0x80e693 = 0.14;
  function _0xb39b32(_0x28014e, _0x106bc7, _0x523c32, _0x534213, _0x463d89, _0x508aab) {
    let _0x5afb26 = 0;
    for (const [_0x3be372, _0x3678e3] of [[_0x463d89, 0], [_0x463d89 + _0x508aab, 0.013]]) {
      for (const _0x2ad8a6 of _0x16b93a) {
        _0x218ffe.copy(_0x2ad8a6).applyQuaternion(_0x55d757).multiplyScalar(_0x3be372).addScaledVector(_0x523c32, -_0x534213).add(_0x106bc7).sub(_0x28014e.position).applyQuaternion(_0x1e9577);
        const _0xabc39d = _0x218ffe.z / (_0x28014e.scale.z + _0x3678e3);
        const _0x72489 = _0x218ffe.y / (_0x28014e.scale.y + _0x3678e3);
        const _0xdfbf2 = _0x218ffe.x / (_0x28014e.scale.x + _0x3678e3) / (1 + _0xabc39d * 0.12);
        if (_0xdfbf2 * _0xdfbf2 + _0xabc39d * _0xabc39d + (_0x72489 < 0 ? (_0x72489 / 0.45) ** 2 : 0) > 1) {
          _0x5afb26++;
        }
      }
    }
    return _0x5afb26;
  }
  function _0x2e649b(_0x5e2259, _0x195a5a, _0xb574de, _0x40499f, _0xd3495) {
    _0x55d757.setFromUnitVectors(_0x3e5c12, _0xb574de);
    _0x1e9577.copy(_0x5e2259.paw.quaternion).invert();
    let _0xa11610 = 0;
    let _0x345d06 = Infinity;
    for (let _0x4c34f7 = 0; _0x4c34f7 <= _0x80e693 + 0.000001; _0x4c34f7 += 0.02) {
      const _0x391114 = _0xb39b32(_0x5e2259.paw, _0x195a5a, _0xb574de, _0x4c34f7, _0x40499f, _0xd3495);
      if (_0x391114 === 0) {
        let _0x1e94ab = Math.max(0, _0x4c34f7 - 0.02);
        let _0x5710a4 = _0x4c34f7;
        if (_0x4c34f7 > 0) {
          for (let _0x207e1e = 0; _0x207e1e < 6; _0x207e1e++) {
            const _0x73e5cb = (_0x1e94ab + _0x5710a4) / 2;
            if (_0xb39b32(_0x5e2259.paw, _0x195a5a, _0xb574de, _0x73e5cb, _0x40499f, _0xd3495) === 0) {
              _0x5710a4 = _0x73e5cb;
            } else {
              _0x1e94ab = _0x73e5cb;
            }
          }
        }
        return _0x5710a4;
      }
      if (_0x391114 < _0x345d06) {
        _0x345d06 = _0x391114;
        _0xa11610 = _0x4c34f7;
      }
    }
    return _0xa11610;
  }
  function _0x1ccb68(_0xc6af65, _0xba4685, _0x3a0ae3 = 0, _0x3f374e = null, _0x1360c1 = null) {
    _0x3c8fe7(_0xc6af65.shoulderLocal, _0xc6af65.shoulder);
    _0xc6af65.hand.copy(_0xba4685);
    const _0x28f61b = _0xc6af65.shoulder;
    const _0x9b6673 = _0xc6af65.hand;
    const _0x585868 = _0x28f61b.distanceTo(_0x9b6673);
    const _0x20771a = K.clamp(1.4 - _0x585868 / 0.9, 0.25, 1);
    const _0x4cdcc5 = K.smooth(0.7, 1.3, _0x585868);
    _0xc6af65.c1.set(_0x28f61b.x + _0xc6af65.s * 0.1 * _0x20771a + (_0x9b6673.x - _0x28f61b.x) * _0x3d778b(0.15, 0.4, _0x4cdcc5), _0x28f61b.y - _0x585868 * _0x3d778b(0.32, 0.2, _0x4cdcc5), _0x28f61b.z + 0.06 + (_0x9b6673.z - _0x28f61b.z) * 0.25);
    _0xc6af65.c2.set(_0x9b6673.x - (_0x9b6673.x - _0x28f61b.x) * 0.12, _0x9b6673.y + _0x585868 * 0.3, _0x9b6673.z - (_0x9b6673.z - _0x28f61b.z) * 0.18);
    const {
      c1: _0x31097a,
      c2: _0x17a6ce
    } = _0xc6af65;
    const _0x4e6563 = _0x537956(_0xc6af65.shoulderLocal.y);
    _0x1b2884(_0xc6af65.limb, _0x4e6563 > 0.5, _0x2195eb, 19);
    if (_0x4e6563 > 0) {
      const _0x341b26 = _0x50fe88(_0xc6af65, _0x28f61b, _0x9b6673, _0x4e6563, _0x2f130a);
      if (_0x3f374e && _0x3f374e.k > 0) {
        _0x341b26.lerp(_0x3f374e.at, _0x3f374e.k);
      }
      _0x31097a.lerp(_0x2276a5.subVectors(_0x341b26, _0x28f61b).multiplyScalar(4 / 3).add(_0x28f61b), _0x4e6563);
      _0x17a6ce.lerp(_0x2276a5.subVectors(_0x341b26, _0x9b6673).multiplyScalar(4 / 3).add(_0x9b6673), _0x4e6563);
    }
    const _0x1e1c62 = _0x1360c1 ? _0x1360c1.k * (1 - _0x4e6563) : 0;
    if (_0x1e1c62 > 0) {
      _0x31097a.z += _0x1e1c62 * 0.14;
      _0x17a6ce.lerp(_0x2276a5.copy(_0x1360c1.toes).normalize().multiplyScalar(_0x585868 * -0.32).add(_0x9b6673), _0x1e1c62);
    }
    const _0x61c908 = Math.atan2(_0x9b6673.x - _0x17a6ce.x, _0x9b6673.z - _0x17a6ce.z);
    _0xc6af65.paw.position.copy(_0x9b6673);
    _0xc6af65.paw.scale.set(0.135, _0x2679b7, 0.13);
    _0xc6af65.paw.rotation.set(0, _0x61c908, 0);
    if (_0x1e1c62 > 0) {
      _0xc6af65.paw.quaternion.slerp(_0x49f0e1(_0x1360c1.toes, _0x479adc, _0x1360c1.top), _0x1e1c62);
    }
    if (_0x4e6563 > 0) {
      _0x193a97.subVectors(_0x9b6673, _0x17a6ce).normalize();
      if (_0x3f374e) {
        _0x193a97.multiplyScalar(0.5).add(_0x2276a5.set(0, -1, 0.6).multiplyScalar(_0x3a0ae3));
      } else {
        _0x193a97.z += _0x3a0ae3 * 0.9;
      }
      _0xc6af65.paw.quaternion.slerp(_0x49f0e1(_0x193a97, _0x479adc), _0x4e6563);
      _0x193a97.normalize();
      let _0x286c5b = 0.08;
      if (_0x1360c1 && _0x1360c1.k > 0) {
        _0xc6af65.paw.quaternion.slerp(_0x49f0e1(_0x1360c1.toes, _0x479adc, _0x1360c1.top), _0x1360c1.k * _0x4e6563);
        _0x193a97.lerp(_0x1360c1.toes, _0x1360c1.k).normalize();
        _0x286c5b = _0x3d778b(0.08, 0.12, _0x1360c1.k);
        _0xc6af65.paw.position.addScaledVector(_0x2276a5.subVectors(K.camera.position, _0x9b6673).normalize(), _0x1360c1.k * 0.05 * _0x4e6563);
      }
      _0xc6af65.paw.position.addScaledVector(_0x193a97, _0x286c5b * _0x4e6563);
    }
    _0xc6af65.rim.position.copy(_0xc6af65.paw.position);
    _0xc6af65.rim.quaternion.copy(_0xc6af65.paw.quaternion);
    _0xc6af65.rim.scale.copy(_0xc6af65.paw.scale).addScalar(0.013 * _0x4b0b1f);
    _0xc6af65.rim.visible = _0x4b0b1f > 0.001;
    _0xc6af65.halo.position.copy(_0xc6af65.paw.position);
    _0xc6af65.halo.quaternion.copy(_0xc6af65.paw.quaternion);
    _0xc6af65.halo.scale.copy(_0xc6af65.paw.scale).addScalar(_0x3f11c0 * _0x3a5e0e + 0.001);
    for (const _0xe4322a of [_0xc6af65.halo, ..._0xc6af65.limb.halo]) {
      _0xe4322a.visible = !_0xc6af65.limb.line.outer && _0x3a5e0e > 0.001;
    }
    for (const _0xe4322a of _0xc6af65.limb.rims) {
      _0xe4322a.visible = _0x4b0b1f > 0.001;
    }
    const _0x309294 = _0x4e6563 > 0 && _0x3a0ae3 > 0 ? _0x4d081a => _0x5969af(_0x4d081a) * (1 - _0x3a0ae3 * 0.18 * _0x4e6563 * _0x2eb9d4(0.2, 0.6, _0x4d081a)) : _0x5969af;
    const _0x30fd19 = _0x193a97.subVectors(_0x9b6673, _0x17a6ce).normalize();
    const _0x149b4d = _0x2e649b(_0xc6af65, _0x9b6673, _0x30fd19, _0x309294(1), _0xc6af65.limb.line.outer ? 0.022 : 0.012);
    const _0x4ddd19 = _0x2f130a.copy(_0x9b6673).addScaledVector(_0x30fd19, -_0x149b4d);
    _0x17a6ce.addScaledVector(_0x30fd19, -_0x149b4d);
    _0xc6af65.limb.update((_0xb416c5, _0x25c79b) => {
      const _0x2316d4 = 1 - _0xb416c5;
      return _0x25c79b.set(_0x2316d4 * _0x2316d4 * _0x2316d4 * _0x28f61b.x + _0x2316d4 * 3 * _0x2316d4 * _0xb416c5 * _0x31097a.x + _0x2316d4 * 3 * _0xb416c5 * _0xb416c5 * _0x17a6ce.x + _0xb416c5 * _0xb416c5 * _0xb416c5 * _0x4ddd19.x, _0x2316d4 * _0x2316d4 * _0x2316d4 * _0x28f61b.y + _0x2316d4 * 3 * _0x2316d4 * _0xb416c5 * _0x31097a.y + _0x2316d4 * 3 * _0xb416c5 * _0xb416c5 * _0x17a6ce.y + _0xb416c5 * _0xb416c5 * _0xb416c5 * _0x4ddd19.y, _0x2316d4 * _0x2316d4 * _0x2316d4 * _0x28f61b.z + _0x2316d4 * 3 * _0x2316d4 * _0xb416c5 * _0x31097a.z + _0x2316d4 * 3 * _0xb416c5 * _0xb416c5 * _0x17a6ce.z + _0xb416c5 * _0xb416c5 * _0xb416c5 * _0x4ddd19.z);
    }, _0x309294);
  }
  const _0x322552 = [_0x3eee63(), _0x3eee63(), _0x3eee63(), _0x3eee63(), _0x3eee63()];
  function _0x480fbb(_0x5f097e, _0x29e2ac) {
    _0x322552[0].set(_0x5f097e.x + 0.36, 0.3, _0x5f097e.z + 0.14);
    _0x322552[1].set(_0x29e2ac.x + 0.34, 0.31, _0x3d778b(_0x5f097e.z, _0x29e2ac.z, 0.55));
    _0x322552[2].set(_0x29e2ac.x + 0.24, 0.33, _0x29e2ac.z - 0.06);
    _0x322552[3].set(_0x29e2ac.x + 0.11, _0x3d778b(0.33, _0x29e2ac.y + 0.02, 0.5), _0x29e2ac.z + 0.02);
    _0x322552[4].copy(_0x29e2ac);
  }
  function _0x384b63(_0x1efaab, _0x1efb2d, _0x22eb5b, _0x1311c3 = 0, _0x3abf00 = 0, _0x3a0cc5 = 0, _0xef13cd = 0, _0x1d6dc9 = null, _0x299767 = 0, _0x5467e7 = 0, _0x297ebe = 1 / 60) {
    _0x496b41.updateMatrixWorld();
    const _0x1096a6 = _0x15e259.points;
    for (let _0x35e5d6 = 0; _0x35e5d6 < _0x385afb.length; _0x35e5d6++) {
      const _0x1fc048 = _0x35e5d6 / (_0x385afb.length - 1);
      const _0x8d330b = _0x1096a6[_0x35e5d6].lerpVectors(_0x385afb[_0x35e5d6], _0x1e4f0c[_0x35e5d6], Math.max(_0x22eb5b, _0x5467e7));
      if (_0x299767 > 0 && _0x35e5d6 === 0) {
        _0x8d330b.lerp(_0x2ccf92, _0x299767);
      }
      if (_0x1311c3 > 0) {
        _0x5f2be7.copy(_0x10f012[_0x35e5d6]);
        _0x5f2be7.y += _0x3abf00 * 1.05 * _0x1fc048 ** 1.4;
        _0x5f2be7.x -= _0x3abf00 * 0.22 * _0x1fc048 ** 2;
        _0x5f2be7.z += _0x3a0cc5 * 0.35 * _0x1fc048 ** 1.5;
        _0x8d330b.lerp(_0x5f2be7, _0x1311c3);
      }
      _0x3c8fe7(_0x8d330b, _0x3f16ce);
      _0x5ed157.copy(_0x8d330b).add(_0x3db8b2).addScaledVector(_0x496b41.position, 0.3).addScaledVector(_0x3db8b2, -0.3);
      _0x8d330b.lerpVectors(_0x3f16ce, _0x5ed157, K.smooth(0.1, 0.7, _0x1fc048) * (1 - _0x299767));
      if (_0x299767 > 0 && _0x35e5d6 > 0 && _0x3c58ba.tail) {
        _0x5f2be7.copy(_0x3c58ba.tail[_0x35e5d6 - 1]).add(_0x496b41.position);
        _0x8d330b.lerp(_0x5f2be7, _0x299767 * (_0x35e5d6 === 1 ? 0.6 : 1));
      }
    }
    if (_0xef13cd > 0 && _0x1d6dc9) {
      _0x480fbb(_0x1096a6[0], _0x1d6dc9);
      for (let _0xda003c = 1; _0xda003c < _0x1096a6.length; _0xda003c++) {
        _0x1096a6[_0xda003c].lerp(_0x322552[_0xda003c - 1], _0xef13cd * (_0xda003c === 1 ? 0.6 : 1));
      }
    }
    _0x15e259.updateArcLengths();
    const _0x5d6742 = _0x1361a5;
    const _0x4055f7 = _0x1efb2d * (1 - _0x299767 * 0.45);
    const _0x27a9e5 = _0x4055f7 + _0x299767 * 0.6 * (1 - _0x22eb5b);
    _0x15e259.getPointAt(0, _0x5d6742[0]);
    _0xbe05bc.identity();
    for (let _0x55ae3f = 1; _0x55ae3f <= _0x3ecaa9; _0x55ae3f++) {
      const _0x204934 = _0x55ae3f / _0x3ecaa9;
      _0x15e259.getPointAt((_0x55ae3f - 1) / _0x3ecaa9, _0x15adaf);
      _0x15e259.getPointAt(_0x204934, _0x117483);
      _0x2fe8cd.subVectors(_0x117483, _0x15adaf).normalize();
      _0xbe05bc.premultiply(_0x8bd11c.setFromAxisAngle(_0x462bfa, _0x4055f7 * 0.05 * (1 - _0x299767 * 0.6) * Math.sin(_0x1efaab * 1.6 - _0x55ae3f * 0.45)));
      _0x2a36ee.crossVectors(_0x2fe8cd, _0x462bfa);
      if (_0x2a36ee.lengthSq() < 0.0001) {
        _0x2a36ee.set(0, 0, 1);
      }
      _0xbe05bc.premultiply(_0x8bd11c.setFromAxisAngle(_0x2a36ee.normalize(), _0x27a9e5 * 0.06 * _0x204934 * _0x204934 * Math.sin(_0x1efaab * 1.3 - _0x55ae3f * 0.6)));
      _0x5d6742[_0x55ae3f].copy(_0x5d6742[_0x55ae3f - 1]).addScaledVector(_0x2fe8cd.applyQuaternion(_0xbe05bc), _0xacddb2);
    }
    if (_0x4dfdb0 || _0x297ebe > 0.25 || _0x33e9ed[0].distanceToSquared(_0x5d6742[0]) > 0.04) {
      _0x33e9ed.forEach((_0x24a954, _0x221543) => {
        _0x24a954.copy(_0x5d6742[_0x221543]);
        _0x16c57d[_0x221543].copy(_0x5d6742[_0x221543]);
      });
      _0x4dfdb0 = false;
    } else {
      const _0x59c568 = Math.min(_0x297ebe * 60, 3);
      const _0x15737d = Math.pow(0.86, _0x59c568);
      _0x33e9ed[0].copy(_0x5d6742[0]);
      for (let _0x1d957d = 1; _0x1d957d <= _0x3ecaa9; _0x1d957d++) {
        const _0x3a03b6 = _0x33e9ed[_0x1d957d];
        _0x15adaf.subVectors(_0x3a03b6, _0x16c57d[_0x1d957d]).multiplyScalar(_0x15737d);
        _0x16c57d[_0x1d957d].copy(_0x3a03b6);
        _0x3a03b6.add(_0x15adaf).lerp(_0x5d6742[_0x1d957d], 1 - Math.pow(1 - _0x3d778b(0.5, 0.17, _0x1d957d / _0x3ecaa9), _0x59c568));
        _0x3a03b6.sub(_0x33e9ed[_0x1d957d - 1]).setLength(_0xacddb2).add(_0x33e9ed[_0x1d957d - 1]);
        if (_0x3a03b6.y < 0.05) {
          _0x3a03b6.y = 0.05;
        }
      }
    }
    const _0x3751e1 = _0x807d3c.points;
    for (let _0x34e1b3 = 0; _0x34e1b3 <= _0x3ecaa9; _0x34e1b3++) {
      _0x3751e1[_0x34e1b3].copy(_0x33e9ed[_0x34e1b3]);
      if (_0xef13cd > 0) {
        _0x3751e1[_0x34e1b3].lerp(_0x15e259.getPointAt(_0x34e1b3 / _0x3ecaa9, _0x15adaf), _0xef13cd);
      }
    }
    _0x2c5fa6.update((_0x3392e6, _0x248c31) => _0x807d3c.getPoint(_0x3392e6, _0x248c31), _0x3403fa => (_0x3d778b(0.085, 0.068, _0x3403fa) + K.smooth(0.8, 1, _0x3403fa) * 0.014) * _0xf94d89.tail);
    for (const _0x4d7f8a of _0x2c5fa6.rims) {
      _0x4d7f8a.visible = _0x3a5e0e > 0.001;
    }
  }
  const _0x3d2f55 = {
    none: [],
    classic: [[0.04, 0.05, 0.03], [-0.035, -0.045, 0.014]],
    sparkle: [[0.035, 0.045, 0.042], [-0.04, -0.045, 0.02], [0.06, -0.03, 0.011]]
  };
  const _0x2a2c50 = {
    red: "#d9483b",
    blue: "#4f8fd8",
    pink: "#ee8fb4",
    green: "#5fae6a"
  };
  const _0x49156f = {
    cheek: 0
  };
  const _0xce8cc1 = {
    style: "2d",
    coat: "black",
    outline: 1,
    armOutline: 1,
    pattern: "auto",
    eye: "auto",
    shine: "classic",
    blush: false,
    whiskers: true,
    collar: "none",
    softPoints: true,
    cable: true,
    board: "cream",
    opacity: 1,
    gloves: "auto",
    custom: null,
    boardCustom: null
  };
  const _0x3d54ea = {
    white: {
      paw: "#f7f6f0",
      toe: "#b9b7ae"
    },
    black: {
      paw: "#1d1d1c",
      toe: "#4a4a46"
    },
    pink: {
      paw: "#f7c9d3",
      toe: "#d998a7"
    }
  };
  const _0x198434 = _0x590cef.position.y;
  function _0x1c03fc(_0x1064d4) {
    Object.assign(_0xf94d89, _0x23c9b6, _0x1064d4);
    const _0x5a8968 = _0xf94d89.girth;
    _0x590cef.scale.setScalar(_0xf94d89.head);
    _0x590cef.position.y = _0x198434 + _0x7fcdb7.y * 0.8 * (_0xf94d89.head - 1);
    _0x1dd640.userData.size.set(_0x5a8968, 1, _0x5a8968 * 0.82);
    _0x25fae1.userData.size.set(_0x5a8968 + 0.045 * _0x3a5e0e, 1 + 0.018 * _0x3a5e0e, _0x5a8968 * 0.82 + 0.04 * _0x3a5e0e);
    _0x25fae1.visible = _0x3a5e0e > 0.001;
    _0x5281a9.scale.set(_0x7fcdb7.x + 0.024 * _0x3a5e0e, _0x7fcdb7.y + 0.024 * _0x3a5e0e, _0x7fcdb7.z + 0.02 * _0x3a5e0e);
    _0x5281a9.visible = _0x3a5e0e > 0.001;
    _0x31f17c.uniforms.uWidth.value = 0.05 * _0x3a5e0e;
    _0x2e8e16.visible = _0xce8cc1.style !== "3d" && _0x3a5e0e > 0.001;
    for (const _0x332f2f of _0x1776b1) {
      _0x332f2f.shoulderLocal.x = _0x332f2f.s * 0.27 * _0x5a8968;
    }
    _0x358afb.forEach((_0x172f27, _0x2bf62b) => {
      _0x172f27.userData.home.x = (_0x2bf62b ? 1 : -1) * 0.44 * _0x5a8968;
    });
    for (const _0x4a5a96 of _0x331ba5) {
      _0x595a0a(_0x4a5a96, Math.round(_0xf94d89.ears * 20) / 20);
    }
    _0x2e5225();
    _0x238228();
  }
  function _0x360105(_0x4991f6) {
    Object.assign(_0xce8cc1, _0x4991f6);
    const _0x261f88 = _0xce8cc1.coat === "custom" ? CUSTOM_DERIVE(CUSTOM_SANITIZE(_0xce8cc1.custom)) : null;
    const _0xa4f6a6 = _0x261f88 || COATS[_0xce8cc1.coat] || COATS.black;
    const _0x229fd3 = _0xa4f6a6.tabby && (_0xce8cc1.pattern === "tabby" || _0xce8cc1.pattern === "auto" && _0xa4f6a6.striped);
    const _0x243c4a = _0xce8cc1.style === "3d";
    _0x3a5e0e = K.clamp(Number(_0xce8cc1.outline), 0, 2);
    if (!Number.isFinite(_0x3a5e0e)) _0x3a5e0e = 1;
    _0x4b0b1f = K.clamp(Number(_0xce8cc1.armOutline), 0, 2);
    if (!Number.isFinite(_0x4b0b1f)) _0x4b0b1f = 1;
    _0x49156f.cheek = _0xa4f6a6.cheek || 0;
    K.setFur({
      ..._0xa4f6a6,
      dark: _0xa4f6a6.tabby || _0xa4f6a6.fur,
      stripes: _0x229fd3 ? 1 : 0,
      softPoints: _0xce8cc1.softPoints ? 1 : 0,
      shade: _0x243c4a ? _0xa4f6a6.shade : 0
    });
    _0x1c03fc(_0x261f88 ? _0x261f88.shape : {
      ears: _0xa4f6a6.ears || 1
    });
    const _0x25a866 = _0xce8cc1.board === "custom" ? BOARD_DERIVE(BOARD_SANITIZE(_0xce8cc1.boardCustom)) : null;
    K.keyboard.setTheme(_0xce8cc1.board, _0x25a866);
    K.mouseProp.setStyle(_0xce8cc1.style);
    K.mouseProp.setCable(_0xce8cc1.cable !== false);
    _0x3c7e21(_0xce8cc1);
    _0x2e8e16.visible = !_0x243c4a && _0x3a5e0e > 0.001;
    _0x31f17c.uniforms.uWidth.value = 0.05 * _0x3a5e0e;
    _0x31f17c.uniforms.uColor.value.set(_0xa4f6a6.ink || _0xa4f6a6.arm);
    _0x104fde.color.set(_0xa4f6a6.rim);
    _0x2195eb.color.set(_0xa4f6a6.arm);
    const _0x3778c8 = _0x3d54ea[_0xce8cc1.gloves] || _0xa4f6a6;
    _0x60d3.color.set(_0x3778c8.paw);
    _0x4cb3b3.color.set(_0xa4f6a6.pad || "#f19aa6");
    _0x27073a.color.set(_0x3778c8.toe);
    _0xe346bf.color.set(_0xa4f6a6.whisker);
    _0x479958.color.set(_0xa4f6a6.nose || _0xa4f6a6.fur);
    _0x168c89.color.set(_0xa4f6a6.mouth || _0xa4f6a6.fur);
    _0x4b8f20.visible = !!_0xa4f6a6.nose;
    const _0x52a5d7 = _0xce8cc1.eye === "auto" ? _0xa4f6a6.eye : _0xce8cc1.eye;
    const _0x15f50b = _0x261f88 && _0xce8cc1.eye === "auto";
    _0xc733d2[0].color.set(_0x15f50b ? _0x261f88.eyeL : EYES[_0x52a5d7 === "odd" ? "blue" : _0x52a5d7] || EYES.gold);
    _0xc733d2[1].color.set(_0x15f50b ? _0x261f88.eyeR : EYES[_0x52a5d7 === "odd" ? "gold" : _0x52a5d7] || EYES.gold);
    _0x2d1cfa.color.set(_0xa4f6a6.lid || _0xc733d2[0].color);
    for (const _0x64dbd6 of _0x590117) {
      const _0x59450e = _0x3d2f55[_0xce8cc1.shine] || _0x3d2f55.classic;
      _0x64dbd6.shine.children.forEach((_0x32a5ac, _0x482cf1) => {
        _0x32a5ac.visible = _0x482cf1 < _0x59450e.length;
        if (_0x32a5ac.visible) {
          _0x32a5ac.position.set(_0x64dbd6.s * _0x59450e[_0x482cf1][0], _0x59450e[_0x482cf1][1], 0.004);
          _0x32a5ac.scale.set(_0x59450e[_0x482cf1][2], _0x59450e[_0x482cf1][2], 1);
        }
      });
    }
    for (const _0x49eb2b of _0x38b5e7) {
      _0x49eb2b.visible = _0xce8cc1.whiskers;
    }
    if (_0xce8cc1.collar in _0x2a2c50) {
      _0x51780b.color.set(_0x2a2c50[_0xce8cc1.collar]);
    }
    _0x5ea144(_0x290a9e.kind);
  }
  function _0x5ea144(_0x25939f) {
    _0x290a9e.kind = _0x25939f;
    for (const [_0x35c9e8, _0x18f46c] of Object.entries(_0x3d8640)) {
      _0x18f46c.visible = _0x35c9e8 === _0x25939f;
    }
    const _0x1b3e95 = _0x25939f === "cny";
    const _0x3523f9 = _0xce8cc1.collar in _0x2a2c50 && !_0x1b3e95;
    _0x5713fa.visible = _0x1b3e95;
    for (const _0x3d65d3 of _0x13da3e) {
      _0x3d65d3.visible = _0x3523f9;
    }
    _0x36f12e.visible = _0x1b3e95 || _0x3523f9;
    _0x243be3();
  }
  const _0x5e462a = _0x234024.position.clone();
  function _0x238228() {
    _0x55735(_0x5e462a.x, _0x5e462a.y, _0x5e462a.z, _0x234024.position);
    _0x5281a9.renderOrder = _0x3c58ba.amount > 0.5 ? 0.5 : -1;
  }
  K.cat = {
    body: _0x496b41,
    home: _0x3db8b2,
    headPivot: _0x234024,
    head: _0x590cef,
    ears: _0x331ba5,
    eyes: _0x590117,
    whiskers: _0x38b5e7,
    hind: _0x358afb,
    arms: _0x1776b1,
    blushMat: _0x100efa,
    bend: _0x3c2fe6,
    bendBody: _0x2e5225,
    attach: _0x3c8fe7,
    placeHead: _0x238228,
    placeCollar: _0x243be3,
    lying: _0x3c58ba,
    frameAt: _0x346bf2,
    lieAt: _0x537956,
    NECK_S: _0x5e462a.y,
    tailTip: _0x20d29a => _0x807d3c.getPoint(1, _0x20d29a),
    tailPoints: _0x807d3c.points,
    petMeshes: [_0x516b0f, ..._0x331ba5.map(_0x60a31e => _0x60a31e.mesh)],
    dragMeshes: [_0x1dd640, _0x2c5fa6.body, ..._0x1776b1.flatMap(_0x267446 => [_0x267446.limb.body, _0x267446.paw]), ..._0x358afb],
    updateArm: _0x1ccb68,
    updateTail: _0x384b63,
    turnEar: _0x3d4901,
    setLook: _0x360105,
    setHoverOptions: _0x3c7e21,
    setHover: _0x2e5b83,
    look: _0xce8cc1,
    coat: _0x49156f,
    shape: _0xf94d89,
    setYawn: _0xd1f7ec,
    setLick: _0x3d4357,
    kickHind: _0x529d8b,
    setOutfit: _0x5ea144,
    outfit: _0x290a9e,
    setLid: _0x3c273d,
    swingScarf: _0x2fda5c,
    radiusAt: _0xc4ab59
  };
  _0x360105({});
})();