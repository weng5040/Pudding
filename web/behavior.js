'use strict';

(() => {
  const {
    V: _0x1cdb26,
    mix: _0x548e56,
    clamp: _0x3d9992,
    approach: _0xca0836,
    smooth: _0x42588b
  } = K;
  const {
    camera: _0xae7062,
    scene: _0xb35ef1,
    renderer: _0x32256d,
    keyboard: _0x2460b2,
    mouseProp: _0x150b3a,
    cat: _0x4bb248,
    cup: _0x38717b,
    life: _0x290165,
    sound: _0x347f31
  } = K;
  let _0x449479 = null;
  const _0x3f0a78 = () => _0x449479 ?? performance.now() / 1000;
  const {
    Spring: _0x1f9c34
  } = K;
  const _0x2a97ed = {
    privacy: false,
    sleepAfter: 60,
    sound: false,
    keySound: "off",
    volume: 0.6,
    hoverFade: false,
    hoverOpacity: 0.55,
    fadeMs: 300,
    // PUDDING-FORK[F020] 猫白边和键盘白边宽度，0 = 关闭，1 = 原版。
    outline: 1,
    boardOutline: 1,
    // PUDDING-FORK[F021] 手臂灰边宽度单独控制。
    armOutline: 1,
    altActive: false,
    // PUDDING-FORK[F019] 关掉后猫不再抓鼠标，键盘可用 boardShift 居中到两只前脚之间。
    mouseCat: true,
    boardShift: "auto",
    festival: true,
    mouseMirror: false,
    persist: true,
    outfit: null
  };
  const _0x55cf5c = {
    lastInput: _0x3f0a78(),
    lastKey: -100,
    lastMouse: -100,
    mouseDown: false,
    buttons: {
      left: false,
      right: false,
      other: false
    },
    cursor: null,
    cursorSeen: -100,
    petting: false,
    petUntil: 0,
    petX: 0,
    sleep: 0,
    asleep: false,
    wakeAt: -100,
    nextBlink: _0x3f0a78() + 3,
    nextZ: 0,
    rub: 0,
    busyUntil: _0x3f0a78() + 2,
    lastPaw: "R",
    hit: "none",
    excite: 0,
    strokes: [],
    tailPhase: 0,
    act: null,
    nextAct: _0x3f0a78() + 4,
    annoy: 0,
    cross: false,
    crossSince: 0,
    thumpPhase: 0,
    thumpLift: 0,
    lastSlam: 0,
    petStart: -1,
    moves: [],
    mouseSpeed: 0,
    curiousUntil: -100,
    scene: null,
    nextPush: _0x3f0a78() + 90,
    nextNudge: 0,
    keysQuietSince: _0x3f0a78(),
    yawn: null,
    yawnAt: 0,
    stretchUntil: 0,
    nextNightYawn: _0x3f0a78() + 60,
    nightSaidAt: 0,
    lieAt: "board",
    sleepPose: "loaf",
    trimAt: -100,
    purr: 0,
    breath: 0,
    nextHeart: 0,
    rubCursor: false,
    lastPetDown: -100,
    blinkAskAt: 0,
    breathSit: 0,
    breathLie: 0,
    mods: new Set(),
    backs: [],
    lastOops: -100,
    clip: null,
    lastInputWall: 0,
    workStart: Date.now(),
    nag: null,
    lastWall: Date.now(),
    greetPending: false,
    sulkUntil: 0,
    sulkPet: 0,
    rec: null,
    lying: null,
    twitch: null,
    nextTwitch: _0x3f0a78() + 3,
    lean: 0,
    nextLean: _0x3f0a78() + 6,
    dream: null,
    nextDream: 0,
    lastUserKey: -100,
    stop: null,
    play: null,
    nextPlay: 0
  };
  const _0x578727 = [];
  const _0x3c393c = {
    shift: new _0x1f9c34(0, 1.8, 0.72),
    hunch: new _0x1f9c34(0, 1.6, 0.8),
    squash: new _0x1f9c34(0, 2.2, 0.55),
    yaw: new _0x1f9c34(0, 2.6, 0.7),
    pitch: new _0x1f9c34(-0.28, 2.4, 0.68),
    roll: new _0x1f9c34(0, 2.2, 0.6),
    gazeX: new _0x1f9c34(0, 7, 0.9),
    gazeY: new _0x1f9c34(0, 7, 0.9),
    ears: new _0x1f9c34(0, 5, 0.35),
    cross: new _0x1f9c34(0, 1.6, 0.9),
    curious: new _0x1f9c34(0, 3.5, 0.75),
    desk: new _0x1f9c34(0, 9, 0.35),
    lie: new _0x1f9c34(0, 1.5, 0.8),
    tailLie: new _0x1f9c34(0, 1.4, 0.7),
    melt: new _0x1f9c34(0, 0.3, 1),
    doze: new _0x1f9c34(0, 0.4, 1),
    purr: new _0x1f9c34(0, 1.2, 1),
    flinch: new _0x1f9c34(0, 4, 0.5),
    hunt: new _0x1f9c34(0, 3, 0.8)
  };
  const _0x364911 = {
    L: {
      side: -1,
      pos: _0x1cdb26(-0.36, 0.26, 0.68),
      from: _0x1cdb26(),
      key: null,
      t0: -100,
      dur: 0.08,
      down: false
    },
    R: {
      side: 1,
      pos: _0x1cdb26(0.36, 0.26, 0.68),
      from: _0x1cdb26(),
      key: null,
      t0: -100,
      dur: 0.08,
      down: false
    }
  };
  for (const _0x12125b of Object.values(_0x364911)) {
    Object.assign(_0x12125b, {
      spring: new _0x1f9c34(_0x12125b.pos, 3.2, 0.78),
      last: _0x12125b.pos.clone(),
      hang: 0,
      limp: 0,
      elbow: {
        at: _0x1cdb26(),
        k: 0
      },
      elbowWant: null,
      aim: {
        toes: _0x1cdb26(0, 0, 1),
        top: _0x1cdb26(0, 1, 0),
        k: 0
      },
      aimWant: null
    });
    Object.assign(_0x12125b, {
      held: [],
      liftedAt: -100
    });
  }
  const _0x2cc7cf = {
    toes: _0x1cdb26(0.1, 1, 0.15),
    top: _0x1cdb26(0, -0.3, -1)
  };
  const _0x2528c9 = {
    toes: _0x1cdb26(-0.35, 1, -0.2),
    top: _0x1cdb26(0.3, 0, 1)
  };
  const _0x16989f = _0x507f07 => 0.5 - Math.cos(_0x507f07 * 11) * 0.5;
  const _0x5d8d45 = _0x1cdb26(-0.62, 0.32, 0.86);
  const _0x44677b = {
    key: null,
    t0: -100,
    dur: 0.18,
    from: 0,
    down: false,
    landAt: -100,
    reach: 0,
    hover: 0.12,
    tip: _0x1cdb26()
  };
  const _0x4045ab = [];
  const _0x50a94d = [];
  const _0x4eb54f = _0x1cdb26(0, 0, 0);
  const _0x285ef6 = _0x1cdb26(0, 0, 0);
  const _0x272eb = _0x1cdb26(0, 0, 0);
  const _0x19d692 = new THREE.Raycaster();
  const _0x17c37f = new THREE.Vector2();
  const _0x48e5b6 = new Set(["MetaLeft", "MetaRight", "ControlLeft", "ControlRight"]);
  const _0x499c23 = {
    board: {
      lead: 0.6,
      loaf: {
        path: [_0x1cdb26(0.5, 0.86, -0.5), _0x1cdb26(0.42, 0.9, -0.34), _0x1cdb26(0.3, 0.84, -0.12), _0x1cdb26(0.17, 0.7, 0.1), _0x1cdb26(0.06, 0.55, 0.3), _0x1cdb26(-0.02, 0.46, 0.45), _0x1cdb26(-0.06, 0.43, 0.54)],
        side: [_0x1cdb26(1, 0, 0), _0x1cdb26(1, 0, 0)],
        kS: [1, 0.95],
        kF: [0.88, 0.85],
        head: _0x1cdb26(-0.14, 0.64, 0.86),
        roll: 0.22,
        pitch: 0.28,
        paws: [_0x1cdb26(-0.4, 0.25, 0.98), _0x1cdb26(0.26, 0.25, 1.04)],
        hang: [0, 0],
        hind: [{
          knee: _0x1cdb26(0.1, 0.3, 0.02),
          paw: _0x1cdb26(0.05, 0.06, -0.08)
        }, {
          knee: _0x1cdb26(0.78, 0.3, -0.05),
          paw: _0x1cdb26(0.74, 0.06, -0.12)
        }],
        tail: [_0x1cdb26(0.8, 0.94, -0.58), _0x1cdb26(0.98, 1.14, -0.58), _0x1cdb26(1.02, 1.38, -0.56), _0x1cdb26(0.9, 1.55, -0.54), _0x1cdb26(0.73, 1.52, -0.52)]
      },
      awake: {
        path: [_0x1cdb26(0.8, 0.44, -0.55), _0x1cdb26(0.66, 0.5, -0.4), _0x1cdb26(0.48, 0.52, -0.2), _0x1cdb26(0.3, 0.5, 0.02), _0x1cdb26(0.14, 0.47, 0.24), _0x1cdb26(0.03, 0.45, 0.4), _0x1cdb26(-0.03, 0.45, 0.5)],
        side: [_0x1cdb26(0.87, 0, 0.5), _0x1cdb26(0.95, 0, 0.3)],
        kS: [1.1, 1],
        kF: [0.84, 0.82],
        head: _0x1cdb26(0, 0.67, 0.84),
        roll: 0,
        pitch: -0.05,
        paws: [_0x1cdb26(-0.52, 0.25, 1), _0x1cdb26(0.58, 0.25, 1.04)],
        hang: [0, 0],
        hind: [{
          knee: _0x1cdb26(0.24, 0.28, -0.05),
          paw: _0x1cdb26(0.2, 0.06, -0.16)
        }, {
          knee: _0x1cdb26(0.96, 0.28, -0.12),
          paw: _0x1cdb26(0.94, 0.06, -0.24)
        }],
        tail: [_0x1cdb26(1.1, 0.58, -0.62), _0x1cdb26(1.24, 0.8, -0.62), _0x1cdb26(1.26, 1.04, -0.6), _0x1cdb26(1.14, 1.2, -0.58), _0x1cdb26(0.98, 1.17, -0.56)]
      }
    }
  };
  _0x499c23.board.asleep = {
    ..._0x499c23.board.awake,
    head: _0x1cdb26(0, 0.64, 0.82),
    pitch: 0.04,
    kF: [0.8, 0.78],
    tail: [_0x1cdb26(0.98, 0.3, -0.5), _0x1cdb26(1.12, 0.2, -0.28), _0x1cdb26(1.16, 0.16, -0.02), _0x1cdb26(1.06, 0.15, 0.2), _0x1cdb26(0.88, 0.15, 0.3)]
  };
  const _0xd3fea = [_0x1cdb26(1.18, 0.3, -0.52), _0x1cdb26(1.36, 0.12, -0.38), _0x1cdb26(1.48, 0.06, -0.2), _0x1cdb26(1.54, 0.05, -0.02), _0x1cdb26(1.56, 0.05, 0.14)];
  const _0x16d28b = {
    body: [0, 0.7],
    head: [0, 0.6],
    near: [0.15, 0.55],
    far: [0.35, 0.8],
    tail: [0.25, 0.85],
    hind: [0.4, 0.95]
  };
  const _0x47d4e5 = (_0x2d2de9, _0x14b886) => _0x42588b(_0x16d28b[_0x2d2de9][0], _0x16d28b[_0x2d2de9][1], _0x14b886);
  const _0x377db1 = () => ({
    path: _0x499c23.board.loaf.path.map(() => _0x1cdb26()),
    side: [_0x1cdb26(), _0x1cdb26()],
    kS: [1, 1],
    kF: [1, 1],
    head: _0x1cdb26(),
    roll: 0,
    pitch: 0,
    paws: [_0x1cdb26(), _0x1cdb26()],
    hang: [0, 0],
    aims: [0, 1].map(() => ({
      toes: _0x1cdb26(),
      top: _0x1cdb26()
    })),
    aimed: false,
    hind: [0, 1].map(() => ({
      knee: _0x1cdb26(),
      paw: _0x1cdb26(),
      toes: _0x1cdb26(),
      top: _0x1cdb26(),
      aimed: false
    })),
    tail: _0x499c23.board.loaf.tail.map(() => _0x1cdb26())
  });
  function _0x202024(_0x3d969e, _0x516f3b, _0x3013e3, _0x3d5e00) {
    const _0x3cf27b = _0x3013e3("body");
    const _0x4e42f1 = _0x3013e3("hind");
    const _0x3ff78c = _0x3013e3("tail");
    const _0x2f4b6e = _0x3013e3("head");
    _0x3d5e00.aimed = "aimed" in _0x3d969e ? _0x3d969e.aimed : !!_0x3d969e.aims;
    _0x3d969e.path.forEach((_0x45048a, _0x2b7ee4) => _0x3d5e00.path[_0x2b7ee4].lerpVectors(_0x45048a, _0x516f3b.path[_0x2b7ee4], _0x3cf27b));
    for (const _0x4aa00d of [0, 1]) {
      _0x3d5e00.side[_0x4aa00d].lerpVectors(_0x3d969e.side[_0x4aa00d], _0x516f3b.side[_0x4aa00d], _0x3cf27b).normalize();
      _0x3d5e00.kS[_0x4aa00d] = _0x548e56(_0x3d969e.kS[_0x4aa00d], _0x516f3b.kS[_0x4aa00d], _0x3cf27b);
      _0x3d5e00.kF[_0x4aa00d] = _0x548e56(_0x3d969e.kF[_0x4aa00d], _0x516f3b.kF[_0x4aa00d], _0x3cf27b);
      const _0x4f8b20 = _0x3d969e.hind[_0x4aa00d];
      const _0x3ec2eb = _0x516f3b.hind[_0x4aa00d];
      const _0x53c0ea = _0x3d5e00.hind[_0x4aa00d];
      for (const _0x15eaff of ["knee", "paw"]) {
        _0x53c0ea[_0x15eaff].lerpVectors(_0x4f8b20[_0x15eaff], _0x3ec2eb[_0x15eaff], _0x4e42f1);
      }
      _0x53c0ea.aimed = "aimed" in _0x4f8b20 ? _0x4f8b20.aimed : !!_0x4f8b20.toes;
      if (_0x53c0ea.aimed) {
        _0x53c0ea.toes.lerpVectors(_0x4f8b20.toes, _0x3ec2eb.toes, _0x4e42f1);
        _0x53c0ea.top.lerpVectors(_0x4f8b20.top, _0x3ec2eb.top, _0x4e42f1);
      }
      const _0x70c02d = _0x3013e3(_0x4aa00d ? "near" : "far");
      _0x3d5e00.paws[_0x4aa00d].lerpVectors(_0x3d969e.paws[_0x4aa00d], _0x516f3b.paws[_0x4aa00d], _0x70c02d);
      _0x3d5e00.hang[_0x4aa00d] = _0x548e56(_0x3d969e.hang[_0x4aa00d], _0x516f3b.hang[_0x4aa00d], _0x70c02d);
      if (_0x3d5e00.aimed) {
        for (const _0x13e737 of ["toes", "top"]) {
          _0x3d5e00.aims[_0x4aa00d][_0x13e737].lerpVectors(_0x3d969e.aims[_0x4aa00d][_0x13e737], _0x516f3b.aims[_0x4aa00d][_0x13e737], _0x70c02d);
        }
      }
    }
    _0x3d969e.tail.forEach((_0x1b2850, _0x1edac3) => _0x3d5e00.tail[_0x1edac3].lerpVectors(_0x1b2850, _0x516f3b.tail[_0x1edac3], _0x3ff78c));
    _0x3d5e00.head.lerpVectors(_0x3d969e.head, _0x516f3b.head, _0x2f4b6e);
    _0x3d5e00.roll = _0x548e56(_0x3d969e.roll, _0x516f3b.roll, _0x2f4b6e);
    _0x3d5e00.pitch = _0x548e56(_0x3d969e.pitch, _0x516f3b.pitch, _0x2f4b6e);
    return _0x3d5e00;
  }
  const _0x1a9b0e = _0x377db1();
  const _0x3ef533 = _0x377db1();
  function _0x1b2e65(_0x21ee81, _0x142c1d, _0x254cd3, _0x11146a) {
    _0x202024(_0x21ee81.awake, _0x21ee81.asleep, () => _0x254cd3, _0x1a9b0e);
    return _0x202024(_0x11146a ? _0x1a9b0e : _0x21ee81.loaf, _0x1a9b0e, _0xc83e => _0x47d4e5(_0xc83e, _0x142c1d), _0x3ef533);
  }
  Object.assign(_0x4bb248.lying, {
    path: _0x3ef533.path.map(() => _0x1cdb26()),
    side: [_0x1cdb26(), _0x1cdb26()],
    kS: [1, 1],
    kF: [1, 1],
    hind: [0, 1].map(() => ({
      knee: _0x1cdb26(),
      paw: _0x1cdb26(),
      toes: null,
      top: null
    })),
    tail: _0x3ef533.tail.map(() => _0x1cdb26()),
    floor: (_0x6e6207, _0x55f4a6) => _0x2460b2.surfaceAt(_0x6e6207, _0x55f4a6)
  });
  function _0x3c3beb(_0x282d02, _0x54f5c8, _0x41c8fa) {
    const _0x3dd747 = _0x4bb248.lying;
    _0x3dd747.lead = _0x54f5c8;
    _0x282d02.path.forEach((_0x20b6ed, _0xebb9bd) => _0x3dd747.path[_0xebb9bd].subVectors(_0x20b6ed, _0x41c8fa));
    for (const _0x1565c9 of [0, 1]) {
      _0x3dd747.side[_0x1565c9].copy(_0x282d02.side[_0x1565c9]);
      _0x3dd747.kS[_0x1565c9] = _0x282d02.kS[_0x1565c9];
      _0x3dd747.kF[_0x1565c9] = _0x282d02.kF[_0x1565c9];
      const _0xf44cb0 = _0x3dd747.hind[_0x1565c9];
      const _0xeb8d1d = _0x282d02.hind[_0x1565c9];
      for (const _0x5ba667 of ["knee", "paw"]) {
        _0xf44cb0[_0x5ba667].subVectors(_0xeb8d1d[_0x5ba667], _0x41c8fa);
      }
      _0xf44cb0.toes = _0xeb8d1d.aimed ? _0xeb8d1d.toes : null;
      _0xf44cb0.top = _0xeb8d1d.aimed ? _0xeb8d1d.top : null;
    }
    _0x282d02.tail.forEach((_0x2388cf, _0x51bbc6) => _0x3dd747.tail[_0x51bbc6].subVectors(_0x2388cf, _0x41c8fa));
  }
  const _0x31d16c = new THREE.Quaternion();
  const _0x13d0d8 = new THREE.Euler();
  const _0x113ceb = [_0x1cdb26(), _0x1cdb26(), _0x1cdb26()];
  const _0x1b5a3d = {
    board: 0.6
  };
  const _0x59d827 = 2.2;
  const _0x56f3a9 = _0x5953d0 => window.webkit?.messageHandlers?.cat?.postMessage(_0x5953d0);
  function _0x372fdc(_0x58122e, _0x458168, _0x2c9ab1 = false) {
    if (!TUNING.annoyOn && !_0x2c9ab1) {
      return;
    }
    _0x55cf5c.annoy = _0x3d9992(_0x55cf5c.annoy + _0x58122e, 0, 1);
    _0x55cf5c.lastPoke = _0x458168;
  }
  function _0x5f2ea8(_0x20b5a1) {
    if (_0x55cf5c.asleep || _0x55cf5c.sleep > 0.3) {
      _0x55cf5c.wakeAt = _0x20b5a1;
      _0x372fdc(TUNING.wakeAnnoy / 100, _0x20b5a1);
      _0x55cf5c.yawnAt = _0x20b5a1 + 0.35;
    }
    _0x55cf5c.asleep = false;
    _0x55cf5c.lastInput = _0x20b5a1;
    _0x55cf5c.busyUntil = _0x20b5a1 + 3;
    _0x55cf5c.act = null;
    _0x55cf5c.nextAct = _0x20b5a1 + 4 + Math.random() * 4;
    if (_0x55cf5c.scene && !_0x46734e(_0x20b5a1)) {
      _0x1fbbd3(_0x20b5a1, true);
    }
  }
  function _0xd59d8(_0x1077e5) {
    const _0x2ffc0e = Date.now();
    if (_0x55cf5c.lastInputWall && _0x2ffc0e - _0x55cf5c.lastInputWall > 10800000) {
      _0x55cf5c.greetPending = true;
    }
    if (!_0x55cf5c.lastInputWall || _0x2ffc0e - _0x55cf5c.lastInputWall > 180000) {
      _0x55cf5c.workStart = _0x2ffc0e;
    }
    _0x55cf5c.lastInputWall = _0x2ffc0e;
    if (_0x1077e5 === "key") {
      _0x290165.add("keys");
    }
    if (_0x55cf5c.greetPending && _0x55cf5c.sulkUntil < _0x3f0a78()) {
      _0x55cf5c.greetPending = false;
      _0x415a02(new Date().getHours() < 11 ? "早呀" : "回来啦", 2.4);
      _0x1f64a3(_0x3f0a78());
    }
  }
  function _0x4b58f1(_0x9659be) {
    return _0x2a97ed.role !== "keys" && _0x2a97ed.mouseCat !== false && (_0x55cf5c.mouseDown || _0x9659be - _0x55cf5c.lastMouse < 1.4);
  }
  function _0x497cdb() {
    return !!_0x55cf5c.nag;
  }
  function _0x17715b(_0x5fdffc) {
    _0x5fdffc.up.k.down = false;
    _0x364911[_0x5fdffc.up.side].down = false;
    _0x5fdffc.up = null;
  }
  function _0x5d2680() {
    if (_0x55cf5c.play && _0x55cf5c.play.up) {
      _0x17715b(_0x55cf5c.play);
    }
    _0x55cf5c.play = null;
  }
  const _0x536d97 = 1.1;
  function _0x10fe15(_0x4e67e7) {
    return !!_0x55cf5c.stop && _0x4e67e7 - _0x55cf5c.stop.last < _0x536d97 && _0x55cf5c.lying && _0x55cf5c.lieAt === "board" && !_0x55cf5c.lying.up;
  }
  function _0x26b67c(_0xd24df1, _0x4f3c88) {
    const _0x3d4ae9 = _0x3f0a78();
    if (_0x48e5b6.has(_0xd24df1)) {
      if (_0x4f3c88) {
        _0x55cf5c.mods.add(_0xd24df1);
      } else {
        _0x55cf5c.mods.delete(_0xd24df1);
      }
    }
    if (_0x4f3c88) {
      _0xd59d8("key");
      _0x55cf5c.lastUserKey = _0x3d4ae9;
    }
    if (_0x2a97ed.role === "mouse") {
      if (_0x4f3c88) {
        _0x5f2ea8(_0x3d4ae9);
      }
      return;
    }
    const _0x1c667c = _0x2460b2.resolve(_0xd24df1);
    if (!_0x1c667c) {
      return;
    }
    if (_0x4f3c88 && _0xd24df1 === "CapsLock") {
      setTimeout(() => _0x26b67c(_0xd24df1, false), 120);
    }
    if (!_0x4f3c88) {
      if (_0x1c667c.down || _0x44677b.key === _0x1c667c && _0x44677b.down) {
        _0x347f31.key(_0xd24df1, false);
      }
      if (_0x44677b.key === _0x1c667c) {
        _0x44677b.down = false;
        return;
      }
      _0x1c667c.down = false;
      for (const _0x4afaa0 of Object.values(_0x364911)) {
        _0x4afaa0.held = _0x4afaa0.held.filter(_0x47a325 => _0x47a325 !== _0x1c667c);
        if (_0x4afaa0.key === _0x1c667c) {
          // PUDDING-FORK[F013] 上一键已按住超过 0.1s 时直接短移到该键，避免先收爪再伸出。
          const _0x2f2a4a = _0x4afaa0.held[_0x4afaa0.held.length - 1];
          if (_0x2f2a4a && _0x3d4ae9 - (_0x2f2a4a.pressedAt ?? -100) > 0.1) {
            _0x4afaa0.from.copy(_0x4afaa0.pos);
            _0x4afaa0.key = _0x2f2a4a;
            _0x4afaa0.t0 = _0x3d4ae9;
            _0x4afaa0.dur = _0x3d9992(_0x4afaa0.pos.distanceTo(_0x2460b2.keyTop(_0x2f2a4a, _0x4eb54f)) * 0.09, 0.05, 0.1);
            _0x4afaa0.down = true;
            _0x4afaa0.lift = 1;
            _0x4afaa0.liftedAt = -100;
          } else {
            _0x4afaa0.down = false;
            _0x4afaa0.liftedAt = _0x3d4ae9;
          }
        }
      }
      return;
    }
    if (_0x55cf5c.scene && _0x55cf5c.scene.kind === "push") {
      _0x1fbbd3(_0x3d4ae9, true);
    }
    _0x5f2ea8(_0x3d4ae9);
    _0x55cf5c.keysQuietSince = _0x3d4ae9;
    if (_0x1c667c.down || _0x44677b.key === _0x1c667c && _0x44677b.down) {
      return;
    }
    _0x347f31.key(_0xd24df1, true);
    if (_0x497cdb()) {
      _0x1c667c.down = true;
      _0x55cf5c.lastKey = _0x3d4ae9;
      _0x55cf5c.strokes.push(_0x3d4ae9);
      if (!_0x2a97ed.privacy) {
        _0x5a5c4c(_0x1c667c, _0x3d4ae9, 1, _0x2460b2.label(_0xd24df1));
      }
      if (_0x55cf5c.lying && _0x55cf5c.lieAt === "board" && _0x3c393c.lie.x > 0.6) {
        if (!_0x10fe15(_0x3d4ae9)) {
          _0x55cf5c.stop = {
            t0: _0x3d4ae9,
            last: _0x3d4ae9
          };
          _0xa47bce("marks", _0x3ef533.head.clone().add(_0x1cdb26(-0.92, 0.7, 0.26)), 0.7, 0.26, _0x1cdb26(-0.05, 0.12, 0), 44);
          _0x3c393c.squash.kick(0.2);
        } else {
          _0x55cf5c.stop.last = _0x3d4ae9;
        }
        _0x5d2680();
      }
      return;
    }
    if (_0x1c667c.code === "Space" && !_0x55cf5c.cross) {
      _0x5504c4(_0x1c667c, _0x3d4ae9);
      _0x55cf5c.strokes.push(_0x3d4ae9);
      if (_0x55cf5c.strokes.filter(_0x3a95f6 => _0x3d4ae9 - _0x3a95f6 < 0.15).length >= TUNING.mashKeys) {
        _0x372fdc(0.3, _0x3d4ae9);
      }
      return;
    }
    let _0x28ef8b = _0x2460b2.leftHand(_0xd24df1) ? "R" : "L";
    if (_0x4b58f1(_0x3d4ae9)) {
      _0x28ef8b = "R";
    }
    _0x1c667c.pressedAt = _0x3d4ae9;
    const _0x2c52b3 = _0x24abaf(_0x1c667c, _0x28ef8b, _0x3d4ae9);
    _0x2c52b3.held.push(_0x1c667c);
    _0x55cf5c.strokes.push(_0x3d4ae9);
    if (_0x55cf5c.strokes.filter(_0x37a221 => _0x3d4ae9 - _0x37a221 < 0.15).length >= TUNING.mashKeys) {
      _0x372fdc(0.3, _0x3d4ae9);
    }
    if (!_0x2a97ed.privacy) {
      _0x5a5c4c(_0x1c667c, _0x3d4ae9, _0x2c52b3.side, _0x2460b2.label(_0xd24df1));
    }
    _0x308c50(_0x1c667c.code, _0xd24df1, _0x3d4ae9, _0x2c52b3);
  }
  function _0x5504c4(_0x234915, _0x3845e7) {
    _0x44677b.from = _0x44677b.reach;
    _0x44677b.dur = _0x548e56(0.18, 0.07, _0x44677b.reach);
    _0x44677b.key = _0x234915;
    _0x44677b.t0 = _0x3845e7;
    _0x44677b.down = true;
  }
  function _0x24abaf(_0x723f10, _0x50f5c6, _0x1447f6) {
    const _0x483fe5 = _0x364911[_0x50f5c6];
    _0x483fe5.from.copy(_0x483fe5.pos);
    _0x483fe5.key = _0x723f10;
    _0x483fe5.t0 = _0x1447f6;
    _0x483fe5.dur = _0x3d9992(_0x483fe5.pos.distanceTo(_0x2460b2.keyTop(_0x723f10, _0x4eb54f)) * 0.09, 0.05, 0.1);
    _0x483fe5.down = true;
    _0x483fe5.lift = _0x548e56(0.8, 1.25, Math.random());
    _0x723f10.down = true;
    _0x55cf5c.lastKey = _0x1447f6;
    _0x55cf5c.lastPaw = _0x50f5c6;
    _0x3c393c.squash.kick(0.35);
    _0x3c393c.pitch.kick(_0x548e56(0.65, 1.1, Math.random()));
    return _0x483fe5;
  }
  function _0x308c50(_0x54d997, _0x2d4a9e, _0x892d7b, _0x4c9cf9) {
    const _0x183cdd = _0x55cf5c.mods.size > 0;
    if (_0x54d997 === "Enter") {
      _0x4c9cf9.lift = 2.2;
      _0x3c393c.squash.kick(0.5);
      _0x3c393c.desk.kick(0.12);
      _0xa47bce("bang", _0x2460b2.keyTop(_0x2460b2.resolve(_0x2d4a9e), _0x1cdb26()).add(_0x1cdb26(0, 0.12, 0)), 0.2, 0.22, _0x1cdb26(0, 0.2, 0), 42);
    } else if (_0x54d997 === "Backspace") {
      _0x55cf5c.backs.push(_0x892d7b);
      while (_0x55cf5c.backs.length && _0x892d7b - _0x55cf5c.backs[0] > 1.6) {
        _0x55cf5c.backs.shift();
      }
      if (_0x55cf5c.backs.length >= 5 && _0x892d7b - _0x55cf5c.lastOops > 3) {
        _0x55cf5c.lastOops = _0x892d7b;
        _0x55cf5c.backs = [];
        _0x55cf5c.act = {
          kind: "oops",
          t0: _0x892d7b,
          dur: 1.4,
          side: Math.random() < 0.5 ? -1 : 1
        };
        _0x4bb248.head.getWorldPosition(_0x272eb);
        _0xa47bce("sweat", _0x272eb.clone().add(_0x1cdb26(0.5, 0.35, 0.1)), 1.2, 0.2, _0x1cdb26(0, -0.12, 0), 44);
      }
    } else if (_0x183cdd && _0x54d997 === "KeyS") {
      _0x55cf5c.act = {
        kind: "nod",
        t0: _0x892d7b + 0.05,
        dur: 0.7,
        side: 1
      };
      _0x4bb248.head.getWorldPosition(_0x272eb);
      _0xa47bce("check", _0x272eb.clone().add(_0x1cdb26(-0.55, 0.4, 0.1)), 0.9, 0.2, _0x1cdb26(0, 0.2, 0), 44);
    } else if (_0x183cdd && _0x54d997 === "KeyC") {
      if (_0x55cf5c.clip) {
        _0xb35ef1.remove(_0x55cf5c.clip.sprite);
      }
      const _0x5d0315 = _0x294e23("card", 44);
      _0x2460b2.keyTop(_0x2460b2.resolve(_0x2d4a9e), _0x5d0315.position);
      _0x55cf5c.clip = {
        sprite: _0x5d0315,
        t0: _0x892d7b,
        from: _0x5d0315.position.clone(),
        pasteAt: -1
      };
      _0xb35ef1.add(_0x5d0315);
    } else if (_0x183cdd && _0x54d997 === "KeyV" && _0x55cf5c.clip && _0x55cf5c.clip.pasteAt < 0) {
      _0x55cf5c.clip.pasteAt = _0x892d7b;
      _0x55cf5c.clip.from = _0x55cf5c.clip.sprite.position.clone();
      _0x55cf5c.clip.to = _0x2460b2.keyTop(_0x2460b2.resolve(_0x2d4a9e), _0x1cdb26());
    }
  }
  const _0x294e23 = (_0x586491, _0x12ceed) => {
    const _0x5196d4 = new THREE.Sprite(new THREE.SpriteMaterial({
      map: K.fxTexture(_0x586491),
      depthTest: false,
      transparent: true
    }));
    _0x5196d4.renderOrder = _0x12ceed;
    return _0x5196d4;
  };
  const _0x131642 = _0x294e23("anger", 45);
  _0x131642.visible = false;
  _0xb35ef1.add(_0x131642);
  function _0xa47bce(_0x490ca5, _0x266b3d, _0x440f4c, _0x201dfa, _0x20674d, _0x582aca) {
    const _0x4b3087 = _0x294e23(_0x490ca5, _0x582aca);
    _0x4b3087.position.copy(_0x266b3d);
    _0xb35ef1.add(_0x4b3087);
    _0x578727.push({
      kind: _0x490ca5,
      sprite: _0x4b3087,
      t0: _0x3f0a78(),
      life: _0x440f4c,
      size: _0x201dfa,
      from: _0x266b3d.clone(),
      vel: _0x20674d
    });
  }
  function _0x45bf46(_0x43906d) {
    _0x55cf5c.lastSlam = _0x43906d;
    const _0x225945 = _0x4bb248.tailTip(_0x1cdb26());
    _0x225945.y = _0x2460b2.surfaceAt(_0x225945.x, _0x225945.z) + 0.08;
    _0xa47bce("bang", _0x225945, 0.24, 0.36, _0x1cdb26(0, 0.15, 0), 42);
    for (const _0x16e49e of [-1, 0, 1]) {
      _0xa47bce("dust", _0x225945, 0.5, 0.13 + Math.random() * 0.04, _0x1cdb26(_0x16e49e * 0.5 + 0.1, 0.3 + Math.random() * 0.15, 0.1), 41);
    }
    _0x3c393c.desk.kick(0.35);
    _0x3c393c.squash.kick(0.25);
  }
  function _0x5a5c4c(_0x2ea476, _0xe89802, _0x562f93, _0x201b11 = _0x2ea476.label) {
    for (let _0x3792ff = _0x4045ab.length - 1; _0x3792ff >= 0; _0x3792ff--) {
      if (_0x4045ab[_0x3792ff].key === _0x2ea476) {
        _0xb35ef1.remove(_0x4045ab[_0x3792ff].sprite);
        _0x4045ab.splice(_0x3792ff, 1);
      }
    }
    const {
      tex: _0xfce616,
      aspect: _0x484f04
    } = K.labelTexture(_0x201b11);
    const _0x460538 = new THREE.Sprite(new THREE.SpriteMaterial({
      map: _0xfce616,
      depthTest: false,
      transparent: true
    }));
    _0x460538.renderOrder = 40;
    _0x2460b2.keyTop(_0x2ea476, _0x460538.position).add(_0x1cdb26(_0x562f93 * 0.3, 0.2, -0.1));
    _0x460538.userData.base = _0x460538.position.clone();
    _0x460538.userData.aspect = _0x484f04;
    _0xb35ef1.add(_0x460538);
    _0x4045ab.push({
      key: _0x2ea476,
      sprite: _0x460538,
      t0: _0xe89802,
      upAt: null
    });
  }
  let _0x7e19e3 = null;
  function _0x415a02(_0x54af2d, _0x4fa8d4 = 2.6) {
    if (_0x7e19e3) {
      _0xb35ef1.remove(_0x7e19e3.sprite);
    }
    const {
      tex: _0x260730,
      aspect: _0x23d136
    } = K.bubbleTexture(_0x54af2d);
    const _0x5a5484 = new THREE.Sprite(new THREE.SpriteMaterial({
      map: _0x260730,
      depthTest: false,
      transparent: true
    }));
    _0x5a5484.renderOrder = 46;
    _0xb35ef1.add(_0x5a5484);
    _0x7e19e3 = {
      sprite: _0x5a5484,
      aspect: _0x23d136,
      t0: _0x3f0a78(),
      dur: _0x4fa8d4
    };
    _0x55cf5c.busyUntil = Math.max(_0x55cf5c.busyUntil, _0x3f0a78() + 0.6);
  }
  const _0x28bb7e = new THREE.Sprite(new THREE.SpriteMaterial({
    depthTest: false,
    transparent: true
  }));
  _0x28bb7e.renderOrder = 46;
  _0x28bb7e.visible = false;
  _0xb35ef1.add(_0x28bb7e);
  function _0x25af48(_0x2bd489, _0x4579f5) {
    const _0x2ca6fe = _0x44677b.key;
    if (!_0x2ca6fe) {
      _0x44677b.reach += (0 - _0x44677b.reach) * _0xca0836(10, _0x4579f5);
      return;
    }
    const _0xe3ee57 = _0x2bd489 - _0x44677b.t0;
    const _0x33b645 = _0xe3ee57 < _0x44677b.dur;
    if (_0x33b645) {
      _0x44677b.reach = _0x548e56(_0x44677b.from, 1, _0x42588b(0, 1, _0xe3ee57 / _0x44677b.dur));
    } else if (_0x44677b.landAt < _0x44677b.t0) {
      _0x44677b.landAt = _0x2bd489;
      _0x3c393c.squash.kick(0.15);
      _0x3c393c.pitch.kick(0.4);
      if (!_0x2a97ed.privacy) {
        _0x5a5c4c(_0x2ca6fe, _0x2bd489, 1);
      }
    }
    const _0x34ad05 = !_0x33b645 && (_0x44677b.down || _0x2bd489 - _0x44677b.landAt < 0.09);
    _0x2ca6fe.down = _0x34ad05;
    let _0x2a22a1 = 0.12;
    if (_0x33b645) {
      _0x2a22a1 = 0.12 + Math.sin(_0xe3ee57 / _0x44677b.dur * Math.PI) * 0.1 * (1 - _0x44677b.from);
    } else if (_0x34ad05) {
      _0x2a22a1 = 0;
    }
    _0x44677b.hover += (_0x2a22a1 - _0x44677b.hover) * _0xca0836(_0x33b645 ? 60 : _0x34ad05 ? 70 : 18, _0x4579f5);
    if (!_0x34ad05 && !_0x33b645 && _0x2bd489 - _0x44677b.landAt > 0.8) {
      _0x44677b.key = null;
      return;
    }
    _0x55cf5c.busyUntil = Math.max(_0x55cf5c.busyUntil, _0x2bd489 + 1);
  }
  function _0x4a2197(_0x46cf42, _0x59cf4e, _0x11661b) {
    const _0x125ae8 = _0x55cf5c.scene;
    const _0xd247ac = _0x125ae8 ? (_0x11661b - _0x125ae8.t0) / _0x125ae8.dur : 0;
    if (_0x125ae8 && _0x125ae8.kind === "push" && _0x46cf42 === "L") {
      const _0x81baa9 = _0x56a233(_0x125ae8, _0x11661b);
      if (_0x81baa9) {
        return _0x81baa9;
      }
    }
    if (_0x125ae8 && _0x125ae8.kind === "swat" && _0x46cf42 === _0x125ae8.paw && _0xd247ac < 0.6) {
      const _0x2c0a90 = _0x4bb248.arms[_0x59cf4e.side < 0 ? 0 : 1];
      _0x4bb248.attach(_0x2c0a90.shoulderLocal, _0x2c0a90.shoulder);
      return [_0x4eb54f.copy(_0x2c0a90.shoulder).add(_0x1cdb26(_0x59cf4e.side * 0.85, -0.38 + Math.sin(_0xd247ac / 0.6 * Math.PI) * 0.15, 0.35)), 12];
    }
    const _0x273f08 = _0x3c393c.lie.x;
    const _0x10789c = _0x55cf5c.lying;
    if (_0x10789c && !_0x10789c.up && _0x10789c.at === "board" && _0x273f08 < 0.45) {
      if (_0x11661b - _0x10789c.t0 < (_0x59cf4e.side < 0 ? 0.05 : 0.25)) {
        return null;
      }
      return [_0x4eb54f.copy(_0x499c23.board.loaf.paws[_0x59cf4e.side < 0 ? 0 : 1]), 6];
    }
    if (_0x273f08 > 0.45) {
      const _0x170bbc = _0x59cf4e.side < 0 ? 0 : 1;
      if (_0x170bbc === 0 && _0x10fe15(_0x11661b)) {
        _0x59cf4e.hang = 0;
        _0x59cf4e.aimWant = _0x2cc7cf;
        _0x59cf4e.elbowWant = _0x5d8d45;
        return [_0x4eb54f.copy(_0x5d8d45).add(_0x1cdb26(-0.1 + Math.sin(_0x11661b * 13) * 0.04, 0.49 + Math.sin(_0x11661b * 26) * 0.02, 0.07)), 7];
      }
      _0x4eb54f.copy(_0x3ef533.paws[_0x170bbc]);
      _0x59cf4e.hang = _0x3ef533.hang[_0x170bbc];
      const _0x2ede36 = _0x55cf5c.dream;
      if (_0x2ede36 && _0x2ede36.part === _0x170bbc) {
        const _0x1f16a5 = (_0x11661b - _0x2ede36.t0) / 0.9;
        if (_0x1f16a5 < 1) {
          _0x4eb54f.add(_0x1cdb26(Math.sin(_0x1f16a5 * 26) * 0.05 * (1 - _0x1f16a5), Math.max(0, Math.sin(_0x1f16a5 * 26)) * 0.03 * (1 - _0x1f16a5), Math.sin(_0x1f16a5 * 13) * 0.03 * (1 - _0x1f16a5)));
        }
      }
      return [_0x4eb54f, _0x59cf4e.hang > 0.5 ? 3 : 4];
    }
    if (_0x46cf42 === "L" && _0x4b58f1(_0x11661b)) {
      return null;
    }
    const _0x3d64ef = _0x55cf5c.act;
    const _0x186762 = _0x3d64ef ? (_0x11661b - _0x3d64ef.t0) / _0x3d64ef.dur : 0;
    if (_0x3d64ef && _0x3d64ef.kind === "groom" && _0x46cf42 === "R" && _0x186762 > 0.08 && _0x186762 < 0.86) {
      _0x4bb248.head.getWorldPosition(_0x285ef6);
      _0x59cf4e.aimWant = _0x2528c9;
      return [_0x4eb54f.copy(_0x285ef6).add(_0x1cdb26(0.12, -0.35 + _0x16989f(_0x11661b) * 0.025, 0.5)), 4.5];
    }
    if (_0x125ae8 && _0x125ae8.kind === "stretch") {
      const _0xa60301 = _0x42588b(0, 0.3, _0xd247ac) * (1 - _0x42588b(0.7, 1, _0xd247ac));
      return [_0x202361(_0x59cf4e, _0x4eb54f).add(_0x1cdb26(_0x59cf4e.side * 0.08 * _0xa60301, _0xa60301 * 0.06, _0xa60301 * 0.62)), 2.4];
    }
    if (_0x55cf5c.purr > 0.6 && _0x11661b - _0x55cf5c.lastKey > 1.2 && !_0x125ae8) {
      const _0x46eb8c = Math.sin(_0x55cf5c.breath * Math.PI * 4 + (_0x59cf4e.side < 0 ? 0 : Math.PI));
      return [_0x202361(_0x59cf4e, _0x4eb54f).add(_0x1cdb26(0, Math.max(0, _0x46eb8c) * 0.07, Math.max(0, _0x46eb8c) * -0.03)), 5];
    }
    if (_0x55cf5c.sleep > 0.5 && _0x55cf5c.sleepPose === "tuck") {
      return [_0x4bb248.attach(_0x285ef6.set(_0x59cf4e.side * 0.13, 0.1, _0x4bb248.shape.girth * 0.56), _0x4eb54f), 2];
    }
    return null;
  }
  function _0x202361(_0xfdea12, _0x1e1e27) {
    const _0x3dd6ef = _0x4bb248.arms[_0xfdea12.side < 0 ? 0 : 1];
    _0x4bb248.attach(_0x3dd6ef.shoulderLocal, _0x3dd6ef.shoulder);
    return _0x1e1e27.set(_0x3dd6ef.shoulder.x + _0xfdea12.side * 0.02, _0x2460b2.group.visible ? 0.26 : 0.07, 0.68);
  }
  function _0x3ef6ac(_0x231ab6, _0x4a0312, _0x1661fd, _0x47ef1a) {
    const _0x335754 = _0x4a0312.held[_0x4a0312.held.length - 1];
    if (_0x335754 && !_0x4a0312.down && _0x1661fd - _0x4a0312.liftedAt > 0.1 && (_0x231ab6 !== "L" || !_0x4b58f1(_0x1661fd))) {
      _0x4a0312.from.copy(_0x4a0312.pos);
      _0x4a0312.key = _0x335754;
      _0x4a0312.t0 = _0x1661fd;
      _0x4a0312.dur = _0x3d9992(_0x4a0312.pos.distanceTo(_0x2460b2.keyTop(_0x335754, _0x4eb54f)) * 0.09, 0.05, 0.1);
      _0x4a0312.down = true;
      _0x4a0312.lift = 1;
    }
    const _0x875a94 = _0x4a0312.key;
    const _0x424ec5 = _0x1661fd - _0x4a0312.t0;
    if (_0x875a94 && (_0x4a0312.down || _0x424ec5 < _0x4a0312.dur + 0.06)) {
      const _0x3a3d44 = _0x2460b2.keyTop(_0x875a94, _0x285ef6);
      const _0x3c25a0 = _0x4eb54f.copy(_0x3a3d44).add(_0x1cdb26(0, 0.12, 0));
      const _0x4e037f = _0x3a3d44.clone().add(_0x1cdb26(0, 0.07, 0));
      if (_0x424ec5 < _0x4a0312.dur) {
        const _0x3b7492 = _0x42588b(0, 1, _0x424ec5 / _0x4a0312.dur);
        _0x4a0312.pos.lerpVectors(_0x4a0312.from, _0x3c25a0, _0x3b7492);
        _0x4a0312.pos.y += Math.sin(Math.sqrt(_0x3b7492) * Math.PI) * _0x3d9992(_0x4a0312.from.distanceTo(_0x3c25a0) * 0.3, 0.04, 0.2) * (_0x4a0312.lift || 1);
      } else if (_0x4a0312.down) {
        _0x4a0312.pos.lerpVectors(_0x3c25a0, _0x4e037f, _0x3d9992((_0x424ec5 - _0x4a0312.dur) / 0.035, 0, 1));
      } else {
        _0x4a0312.pos.lerp(_0x3c25a0, _0xca0836(30, _0x47ef1a));
      }
      _0x4a0312.spring.x.copy(_0x4a0312.pos);
      if (_0x47ef1a > 0) {
        _0x4a0312.spring.v.subVectors(_0x4a0312.pos, _0x4a0312.last).divideScalar(_0x47ef1a).multiplyScalar(0.5);
      }
      _0x4a0312.last.copy(_0x4a0312.pos);
      return;
    }
    let _0xc67ecc;
    let _0x274805 = 3.2;
    let _0x5a49a3 = 0.78;
    _0x4a0312.hang = 0;
    _0x4a0312.elbowWant = null;
    _0x4a0312.aimWant = _0x55cf5c.lying && _0x3ef533.aimed ? _0x3ef533.aims[_0x4a0312.side < 0 ? 0 : 1] : null;
    const _0x546c59 = _0x4a2197(_0x231ab6, _0x4a0312, _0x1661fd);
    if (_0x546c59) {
      [_0xc67ecc, _0x274805] = _0x546c59;
    } else if (_0x231ab6 === "L" && _0x4b58f1(_0x1661fd)) {
      _0xc67ecc = _0x150b3a.top(_0x4eb54f);
      _0x274805 = _0x1661fd - _0x55cf5c.lastMouse < 0.05 || _0x55cf5c.mouseDown ? 9 : 6;
      _0x5a49a3 = 0.9;
    } else if (_0x875a94 && _0x1661fd - _0x4a0312.t0 < 0.45) {
      _0xc67ecc = _0x2460b2.keyTop(_0x875a94, _0x4eb54f).add(_0x1cdb26(0, 0.13, 0));
      _0x274805 = 5;
    } else if (_0x1661fd - _0x55cf5c.lastKey < 1.2) {
      _0xc67ecc = _0x4bb248.attach(_0x285ef6.set(_0x4a0312.side * 0.55 * _0x4bb248.shape.girth, 0.6, _0x4bb248.shape.girth * 0.44), _0x4eb54f);
      _0x274805 = 3.6;
    } else {
      _0xc67ecc = _0x202361(_0x4a0312, _0x4eb54f);
      _0x274805 = 2.4;
    }
    _0x4a0312.spring.hz = _0x274805;
    _0x4a0312.spring.damping = _0x5a49a3;
    _0x4a0312.pos.copy(_0x4a0312.spring.step(_0xc67ecc, _0x47ef1a));
    _0x4a0312.last.copy(_0x4a0312.pos);
    _0x4a0312.limp += (_0x4a0312.hang - _0x4a0312.limp) * _0xca0836(3, _0x47ef1a);
    const _0x22dae3 = _0x4a0312.elbow;
    _0x22dae3.k += ((_0x4a0312.elbowWant ? 1 : 0) - _0x22dae3.k) * _0xca0836(7, _0x47ef1a);
    if (_0x4a0312.elbowWant) {
      _0x22dae3.at.lerp(_0x4a0312.elbowWant, _0x22dae3.k < 0.05 ? 1 : _0xca0836(9, _0x47ef1a));
    }
    const _0x461a84 = _0x4a0312.aim;
    const _0x202296 = _0x4a0312.aimWant;
    _0x461a84.k += ((_0x202296 ? 1 : 0) - _0x461a84.k) * _0xca0836(7, _0x47ef1a);
    if (_0x202296) {
      _0x461a84.toes.lerp(_0x202296.toes, _0xca0836(9, _0x47ef1a));
      _0x461a84.top.lerp(_0x202296.top, _0xca0836(9, _0x47ef1a));
    }
  }
  function _0x403cd3(_0x1e20da, _0x2579fb) {
    _0x4eb54f.copy(_0x1e20da).project(_0xae7062);
    return _0x2579fb.set((_0x4eb54f.x + 1) / 2 * window.innerWidth, (1 - _0x4eb54f.y) / 2 * window.innerHeight, 0);
  }
  const _0x35e910 = new THREE.Euler();
  const _0xc7b9b0 = new THREE.Quaternion();
  function _0x347109(_0x2f9cd4, _0x5bc98f, _0x7a1a6 = {}) {
    const _0x4b93f4 = {
      push: 7.2,
      stretch: 2.4,
      nudge: 2.6,
      swat: 1
    }[_0x2f9cd4];
    _0x55cf5c.scene = {
      kind: _0x2f9cd4,
      t0: _0x5bc98f,
      dur: _0x4b93f4,
      ..._0x7a1a6
    };
    if (_0x2f9cd4 === "push") {
      _0x1998c9(_0x55cf5c.scene, _0x5bc98f, _0x58e13c());
    }
    _0x55cf5c.act = null;
    _0x55cf5c.busyUntil = Math.max(_0x55cf5c.busyUntil, _0x5bc98f + _0x55cf5c.scene.dur + 1);
  }
  function _0x1fbbd3(_0x257981, _0x1e585e = false) {
    const _0xfc7a46 = _0x55cf5c.scene;
    _0x55cf5c.scene = null;
    if (!_0xfc7a46) {
      return;
    }
    if (_0xfc7a46.kind === "push") {
      const _0x3d1829 = _0x55cf5c.cupFall || _0x55cf5c.cupBackAt;
      _0x55cf5c.nextPush = _0x257981 + (_0x3d1829 ? 600 : 120);
      if (_0x3d1829 && !_0x1e585e) {
        _0x55cf5c.act = Math.random() < 0.55 ? {
          kind: "slowBlink",
          t0: _0x257981,
          dur: 1.8,
          side: 1
        } : {
          kind: "groom",
          t0: _0x257981,
          dur: 2.6,
          side: 1
        };
      } else if (_0xfc7a46.caught && !_0x1e585e) {
        _0x55cf5c.act = {
          kind: "look",
          t0: _0x257981,
          dur: 2,
          side: -1
        };
      }
    }
  }
  const _0x2526a1 = -1.5;
  const _0x1f4678 = (_0x359e27, _0x4b20a9) => _0x359e27 + Math.random() * (_0x4b20a9 - _0x359e27);
  function _0x1998c9(_0x451bbe, _0x4ffd75, _0x5c7adb) {
    let _0x10add6 = 0;
    _0x451bbe.beats = _0x5c7adb.map(([_0x5972c3, _0x573f27, _0x1b0817]) => {
      const _0x495236 = {
        kind: _0x5972c3,
        t: _0x10add6,
        dur: _0x573f27,
        ..._0x1b0817
      };
      _0x10add6 += _0x573f27;
      return _0x495236;
    });
    _0x451bbe.t0 = _0x4ffd75;
    _0x451bbe.dur = _0x10add6;
  }
  function _0x58e13c() {
    const _0x2fe796 = [["notice", _0x1f4678(0.9, 1.5)], ["check", _0x1f4678(0.6, 1)], ["reach", 0.55], ["hover", _0x1f4678(0.3, 0.8)], ["tap", 0.6, {
      d: 0.015,
      slow: true
    }]];
    const _0x5798a8 = 1 + Math.floor(Math.random() * 3);
    for (let _0x42565d = 0; _0x42565d < _0x5798a8; _0x42565d++) {
      _0x2fe796.push(Math.random() < 0.5 ? ["check", _0x1f4678(0.5, 0.9)] : ["hover", _0x1f4678(0.2, 0.6)]);
      _0x2fe796.push(["tap", _0x1f4678(0.4, 0.5), {
        d: 0.05 + _0x42565d * 0.035
      }]);
      if (Math.random() < 0.3) {
        _0x2fe796.push(["tap", 0.3, {
          d: 0.04
        }]);
      }
    }
    _0x2fe796.push(["hover", _0x1f4678(0.3, 0.6)], ["check", _0x1f4678(0.6, 0.9)], ["shove", 0.55], ["watch", 1.2], ["innocent", 1.4]);
    return _0x2fe796;
  }
  function _0x2cf499(_0x4296bd, _0x3790f5) {
    const _0x23a500 = _0x3790f5 - _0x4296bd.t0;
    let _0x3e6a8a = _0x4296bd.beats[0];
    for (const _0x16d23c of _0x4296bd.beats) {
      if (_0x16d23c.t <= _0x23a500) {
        _0x3e6a8a = _0x16d23c;
      }
    }
    return {
      b: _0x3e6a8a,
      u: _0x3d9992((_0x23a500 - _0x3e6a8a.t) / _0x3e6a8a.dur, 0, 1),
      age: _0x23a500
    };
  }
  function _0x46734e(_0xa9cc6a) {
    const _0x151413 = _0x55cf5c.scene;
    if (!_0x151413 || _0x151413.kind !== "push") {
      return false;
    }
    if (_0x151413.caught) {
      return true;
    }
    const {
      b: _0x51bc3b
    } = _0x2cf499(_0x151413, _0xa9cc6a);
    if (!["reach", "hover", "tap", "check"].includes(_0x51bc3b.kind) || !_0x151413.raised) {
      return false;
    }
    _0x151413.caught = _0xa9cc6a;
    _0x151413.hold = _0x364911.L.pos.clone();
    _0x1998c9(_0x151413, _0xa9cc6a, Math.random() < 0.5 ? [["caught", _0x1f4678(0.7, 1.1)], ["shove", 0.4], ["watch", 1.1], ["innocent", 1.4]] : [["caught", _0x1f4678(0.7, 1.1)], ["retreat", 1.1]]);
    return true;
  }
  function _0x56a233(_0x3b71ff, _0xd3139c) {
    const {
      b: _0x501496,
      u: _0x5362d9
    } = _0x2cf499(_0x3b71ff, _0xd3139c);
    const _0x50293e = _0x38717b.group.position;
    const _0x1101c9 = _0x38717b.radius;
    if (_0x501496.cx === undefined) {
      _0x501496.cx = _0x50293e.x;
    }
    const _0x219ba8 = _0x272eb.set((_0x501496.kind === "tap" ? _0x501496.cx : _0x50293e.x) + _0x1101c9 * 0.7 + 0.09, _0x50293e.y + 0.12, _0x50293e.z + _0x1101c9 * 0.7 + 0.06);
    const _0x15abab = _0x1cdb26(_0x219ba8.x + 0.07, _0x219ba8.y + 0.22, _0x219ba8.z + 0.05);
    const _0x24cf0a = _0x1cdb26(0, Math.sin(_0xd3139c * 9) * 0.008, 0);
    switch (_0x501496.kind) {
      case "reach":
        _0x3b71ff.raised = true;
        return [_0x4eb54f.copy(_0x15abab), 5];
      case "hover":
        return [_0x4eb54f.copy(_0x15abab).add(_0x24cf0a), 6];
      case "check":
        if (_0x3b71ff.raised) {
          return [_0x4eb54f.copy(_0x15abab).add(_0x24cf0a), 6];
        } else {
          return null;
        }
      case "tap":
        if (_0x5362d9 < (_0x501496.slow ? 0.5 : 0.28)) {
          return [_0x4eb54f.copy(_0x219ba8).add(_0x1cdb26(-Math.min(_0x501496.d * 0.6, Math.max(0, (_0x501496.cx - _0x2526a1 - 0.12) * 0.3)), 0, 0)), _0x501496.slow ? 5 : 16];
        }
        return [_0x4eb54f.copy(_0x15abab), 5];
      case "shove":
        if (_0x5362d9 < 0.3) {
          return [_0x4eb54f.copy(_0x15abab).add(_0x1cdb26(0.06, 0.12, 0)), 8];
        }
        return [_0x4eb54f.set(_0x2526a1 - 0.08 + _0x1101c9 * 0.7 + 0.09, _0x219ba8.y, _0x219ba8.z), 13];
      case "caught":
        return [_0x4eb54f.copy(_0x3b71ff.hold), 20];
      case "retreat":
        return [_0x202361(_0x364911.L, _0x4eb54f), 1.6];
      case "watch":
        if (_0x5362d9 < 0.35) {
          return [_0x4eb54f.copy(_0x364911.L.pos), 3];
        } else {
          return null;
        }
      default:
        return null;
    }
  }
  function _0x3eb971(_0x40c2f2) {
    const _0x4ceeff = _0x38717b.group.position;
    const _0x2d5d0d = _0x364911.L.pos;
    const _0x589486 = _0x38717b.radius;
    const _0x58cf90 = _0x2d5d0d.x - 0.09 - _0x589486 * 0.7;
    const _0xcf1363 = Math.abs(_0x2d5d0d.y - (_0x4ceeff.y + 0.12)) < 0.16 && Math.abs(_0x2d5d0d.z - _0x4ceeff.z - _0x589486 * 0.7 - 0.06) < 0.25 && _0x58cf90 < _0x4ceeff.x;
    if (_0xcf1363 && _0x40c2f2 > 0) {
      _0x55cf5c.cupV = Math.max(-0.9, Math.min(_0x55cf5c.cupV || 0, (_0x58cf90 - _0x4ceeff.x) / _0x40c2f2));
      _0x4ceeff.x = _0x58cf90;
    } else {
      _0x4ceeff.x += (_0x55cf5c.cupV || 0) * _0x40c2f2;
      _0x55cf5c.cupV = (_0x55cf5c.cupV || 0) * Math.exp(_0x40c2f2 * -14);
    }
    _0x38717b.group.rotation.z += (_0x3d9992(-(_0x55cf5c.cupV || 0) * 0.12, 0, 0.22) - _0x38717b.group.rotation.z) * _0xca0836(14, _0x40c2f2);
    if (_0x4ceeff.x < _0x2526a1 && !_0x55cf5c.cupFall) {
      _0x55cf5c.cupFall = {
        t0: _0x3f0a78(),
        from: _0x4ceeff.clone(),
        vx: Math.min(-0.4, _0x55cf5c.cupV || 0)
      };
      _0x55cf5c.cupV = 0;
      _0x290165.add("pushes");
      const _0x3b9b03 = _0x55cf5c.scene;
      if (_0x3b9b03 && _0x3b9b03.kind === "push" && _0x3b9b03.beats) {
        const {
          b: _0x376435
        } = _0x2cf499(_0x3b9b03, _0x3f0a78());
        if (_0x376435.kind !== "watch" && _0x376435.kind !== "innocent") {
          _0x1998c9(_0x3b9b03, _0x3f0a78(), [["watch", 1.2], ["innocent", 1.4]]);
        }
      }
    }
  }
  function _0x1a7f37(_0x4dc901, _0x4e582a) {
    if (!_0x2a97ed.cup) {
      _0x38717b.setOpacity(0);
      return;
    }
    if (_0x55cf5c.cupFall) {
      const _0xb39b4b = _0x55cf5c.cupFall;
      const _0x166831 = _0x4dc901 - _0xb39b4b.t0;
      _0x38717b.group.position.set(_0xb39b4b.from.x + _0xb39b4b.vx * _0x166831, _0xb39b4b.from.y - _0x166831 * 4.5 * _0x166831, _0xb39b4b.from.z);
      _0x38717b.group.rotation.z = _0x166831 * 4;
      _0x38717b.setOpacity(1 - _0x42588b(0.25, 0.6, _0x166831));
      _0x38717b.update(_0x4dc901, 0);
      if (_0x166831 > 0.6 && !_0xb39b4b.landed) {
        _0xb39b4b.landed = true;
        _0xa47bce("bang", _0x1cdb26(_0xb39b4b.from.x - 0.3, _0xb39b4b.from.y - 1.3, _0xb39b4b.from.z), 0.3, 0.3, _0x1cdb26(0, 0.1, 0), 42);
      }
      if (_0x166831 > 0.7) {
        _0x55cf5c.cupFall = null;
        _0x55cf5c.cupBackAt = _0x4dc901 + 90;
        _0x38717b.group.rotation.set(0, 0, 0);
      }
      _0x55cf5c.busyUntil = Math.max(_0x55cf5c.busyUntil, _0x4dc901 + 0.5);
      return;
    }
    if (_0x55cf5c.cupBackAt) {
      _0x38717b.setOpacity(0);
      if (_0x4dc901 > _0x55cf5c.cupBackAt && !_0x55cf5c.scene) {
        _0x55cf5c.cupBackAt = 0;
        _0x55cf5c.cupIn = _0x4dc901;
        _0x38717b.group.position.copy(_0x38717b.home);
      }
      return;
    }
    _0x3eb971(_0x4e582a);
    _0x38717b.setOpacity(_0x55cf5c.cupIn ? _0x42588b(0, 1, _0x4dc901 - _0x55cf5c.cupIn) : 1);
    _0x38717b.update(_0x4dc901, 1 - _0x3d9992(Math.abs(_0x55cf5c.cupV || 0) * 5, 0, 1));
  }
  function _0x29073c(_0x2ab28f, _0x511adc) {
    const _0x2d042b = _0x511adc - _0x2ab28f.t0;
    if (!_0x2ab28f.pressed && _0x2d042b > 0.2) {
      _0x2ab28f.pressed = true;
      if (Math.random() < 0.4) {
        _0x5504c4(_0x2460b2.resolve("Space"), _0x511adc);
      } else {
        const _0x5b4e95 = _0x2460b2.randomLetter();
        const _0x31c6e0 = _0x24abaf(_0x5b4e95, _0x4b58f1(_0x511adc) || _0x2460b2.leftHand(_0x5b4e95.code) ? "R" : "L", _0x511adc);
        if (!_0x2a97ed.privacy) {
          _0x5a5c4c(_0x5b4e95, _0x511adc, _0x31c6e0.side);
        }
        setTimeout(() => {
          _0x5b4e95.down = false;
          if (_0x31c6e0.key === _0x5b4e95) {
            _0x31c6e0.down = false;
          }
        }, 130);
      }
    }
    if (!_0x2ab28f.said && _0x2d042b > 0.8) {
      _0x2ab28f.said = true;
      _0x415a02("喵?", 1.8);
    }
  }
  function _0x33446a(_0x5a2b3c) {
    const _0x5749c1 = _0x403cd3(_0x4bb248.head.getWorldPosition(_0x285ef6), _0x1cdb26());
    const _0x2c5da4 = _0x55cf5c.friend.x < _0x5749c1.x ? "L" : "R";
    _0x347109("swat", _0x5a2b3c, {
      paw: _0x2c5da4
    });
    setTimeout(() => _0x56f3a9({
      friend: "swat"
    }), 250);
  }
  function _0x67fadd(_0x4f7f24, _0x265a10) {
    const _0x4ba1da = _0x4f7f24 - _0x55cf5c.lastInput;
    const _0x559c50 = Date.now();
    const _0x1be26e = _0x3d9992((_0x559c50 - _0x55cf5c.lastWall) / 1000, 0, 5);
    _0x55cf5c.lastWall = _0x559c50;
    if (!_0x55cf5c.asleep && !_0x55cf5c.petting && !_0x55cf5c.nag && _0x4ba1da > _0x2a97ed.sleepAfter) {
      _0x55cf5c.asleep = true;
      const _0x2e0be = Math.random();
      _0x55cf5c.sleepPose = _0x2e0be < 0.5 ? "loaf" : _0x2e0be < 0.75 ? "curl" : "tuck";
    }
    if (_0x55cf5c.asleep && TUNING.sprawlAfter > 0 && _0x4ba1da > _0x2a97ed.sleepAfter + TUNING.sprawlAfter * 60 && _0x2a97ed.role !== "mouse") {
      _0x55cf5c.sleepPose = "board";
    }
    _0x55cf5c.sleep += ((_0x55cf5c.asleep ? 1 : 0) - _0x55cf5c.sleep) * _0xca0836(_0x55cf5c.asleep ? 1.2 : 6, _0x265a10);
    if (_0x55cf5c.asleep) {
      _0x290165.add("napSec", _0x1be26e);
    }
    if (_0x55cf5c.petting) {
      _0x55cf5c.petUntil = _0x4f7f24 + 0.25;
    }
    const _0x2c6acc = _0x4f7f24 < _0x55cf5c.petUntil;
    if (_0x55cf5c.petting) {
      _0x290165.add("petSec", _0x265a10);
      _0x290165.addBond(_0x265a10 / 10);
    }
    _0x2460b2.update(_0x265a10);
    _0x150b3a.update(_0x265a10, _0x55cf5c.buttons);
    _0x1a7f37(_0x4f7f24, _0x265a10);
    _0x3ef6ac("L", _0x364911.L, _0x4f7f24, _0x265a10);
    _0x3ef6ac("R", _0x364911.R, _0x4f7f24, _0x265a10);
    _0x25af48(_0x4f7f24, _0x265a10);
    while (_0x55cf5c.strokes.length && _0x4f7f24 - _0x55cf5c.strokes[0] > 2) {
      _0x55cf5c.strokes.shift();
    }
    const _0x174254 = _0x3d9992(_0x55cf5c.strokes.length / 8, 0, 1);
    _0x55cf5c.excite = Math.max(_0x55cf5c.excite * Math.exp(-_0x265a10 / 1.5), _0x174254, _0x4b58f1(_0x4f7f24) ? 0.6 : 0);
    const _0x393f23 = _0x290165.level().level;
    const _0x17bfd1 = _0x55cf5c.strokes.length / 2;
    if (_0x17bfd1 > TUNING.typeRate) {
      _0x372fdc((_0x17bfd1 - TUNING.typeRate) * 0.05 * _0x265a10, _0x4f7f24);
    }
    if (_0x55cf5c.petting && _0x55cf5c.petStart >= 0 && _0x55cf5c.purr < 0.2 && _0x4f7f24 - _0x55cf5c.petStart > TUNING.petLimit * (1 + (_0x393f23 - 1) * 0.25)) {
      _0x372fdc(_0x265a10 * 0.3, _0x4f7f24);
    }
    if (_0x4f7f24 - (_0x55cf5c.lastPoke || 0) > 2) {
      _0x55cf5c.annoy = Math.max(0, _0x55cf5c.annoy - TUNING.calmRate / 100 * _0x265a10);
    }
    const _0x17f374 = TUNING.crossAt / 100;
    if (!_0x55cf5c.cross && _0x55cf5c.annoy >= _0x17f374) {
      _0x55cf5c.cross = true;
      _0x55cf5c.crossSince = _0x4f7f24;
      _0x55cf5c.thumpPhase = 0;
      _0x55cf5c.act = null;
      if (_0x55cf5c.scene) {
        _0x1fbbd3(_0x4f7f24, true);
      }
    }
    if (_0x55cf5c.cross && _0x55cf5c.annoy < _0x17f374 * 0.42 && _0x4f7f24 - _0x55cf5c.crossSince > 3) {
      _0x55cf5c.cross = false;
    }
    if (_0x55cf5c.asleep) {
      _0x55cf5c.cross = false;
    }
    while (_0x55cf5c.moves.length && _0x4f7f24 - _0x55cf5c.moves[0][0] > 0.2) {
      _0x55cf5c.moves.shift();
    }
    _0x55cf5c.mouseSpeed = _0x55cf5c.moves.reduce((_0x45e12f, _0x332424) => _0x45e12f + _0x332424[1], 0) / 0.2;
    if (TUNING.curiousOn && !_0x55cf5c.asleep && _0x55cf5c.mouseSpeed > TUNING.curiousSpeed) {
      _0x55cf5c.curiousUntil = _0x4f7f24 + TUNING.curiousHold;
    }
    const _0x4a9d26 = _0x4f7f24 < _0x55cf5c.curiousUntil && !_0x55cf5c.asleep;
    _0x3c393c.curious.step(_0x4a9d26 ? 1 : 0, _0x265a10);
    const _0x2b328e = _0x3d9992(_0x3c393c.curious.x, 0, 1);
    _0x3c393c.cross.step(_0x55cf5c.cross && !_0x4a9d26 ? 1 : 0, _0x265a10);
    const _0x55ec74 = _0x3d9992(_0x3c393c.cross.x, 0, 1);
    if (_0x55cf5c.cross || _0x4a9d26) {
      _0x55cf5c.busyUntil = Math.max(_0x55cf5c.busyUntil, _0x4f7f24 + 1);
    }
    const _0x9aa5d6 = false;
    if (!_0x55cf5c.nag && TUNING.breakAfter > 0 && !_0x9aa5d6 && !_0x55cf5c.asleep && _0x2a97ed.role !== "mouse" && _0x559c50 - _0x55cf5c.workStart > TUNING.breakAfter * 60000 && _0x559c50 - _0x55cf5c.lastInputWall < 10000) {
      _0x55cf5c.nag = {
        t0: _0x4f7f24,
        lastSay: _0x4f7f24
      };
      if (_0x55cf5c.scene) {
        _0x1fbbd3(_0x4f7f24, true);
      }
      _0x415a02(["起来活动一下吧", "该休息一下啦", "眼睛也要休息哦"][Math.floor(Math.random() * 3)], 4);
    }
    if (_0x55cf5c.nag) {
      if (_0x4f7f24 - _0x55cf5c.nag.lastSay > 40 && _0x4f7f24 - _0x55cf5c.lastUserKey < 5) {
        _0x55cf5c.nag.lastSay = _0x4f7f24;
        _0x415a02(["休息一下嘛", "喵！起来走走", "不让你打字了"][Math.floor(Math.random() * 3)], 3);
      }
      if (_0x4ba1da > 45) {
        _0x4176d5("rested", _0x4f7f24);
      } else if (_0x4f7f24 - _0x55cf5c.nag.t0 > 180) {
        _0x4176d5("gaveup", _0x4f7f24);
      }
      _0x55cf5c.busyUntil = Math.max(_0x55cf5c.busyUntil, _0x4f7f24 + 1);
    }
    const _0x168ee9 = new Date().getHours() + new Date().getMinutes() / 60;
    const _0xea75c3 = TUNING.nightOn && (_0x168ee9 < 12 ? _0x168ee9 + 24 : _0x168ee9) >= TUNING.nightAt && _0x168ee9 < 6 + (_0x168ee9 < 12 ? 0 : 24) && _0x559c50 - _0x55cf5c.lastInputWall < 60000 && !_0x55cf5c.asleep;
    if (_0xea75c3) {
      if (_0x4f7f24 > _0x55cf5c.nextNightYawn) {
        _0x55cf5c.nextNightYawn = _0x4f7f24 + 70 + Math.random() * 80;
        _0x55cf5c.yawnAt = _0x4f7f24;
      }
      if (_0x559c50 - _0x55cf5c.nightSaidAt > 1800000) {
        _0x55cf5c.nightSaidAt = _0x559c50;
        _0x415a02("该睡觉啦", 3);
      }
    }
    const _0xf74134 = false;
    const _0x485064 = _0x4f7f24 < _0x55cf5c.sulkUntil;
    if (_0x485064 && _0x55cf5c.petting) {
      _0x55cf5c.sulkPet += _0x265a10;
      if (_0x55cf5c.sulkPet > 3) {
        _0x55cf5c.sulkUntil = 0;
        _0x415a02("好吧，原谅你了", 2.4);
        _0x1f64a3(_0x4f7f24);
      }
    }
    if (_0x55cf5c.yawnAt && _0x4f7f24 > _0x55cf5c.yawnAt) {
      _0x55cf5c.yawnAt = 0;
      _0x55cf5c.yawn = {
        t0: _0x4f7f24,
        dur: 2.4
      };
      _0x55cf5c.stretchUntil = _0x4f7f24 + 7;
    }
    let _0x2b4d6d = 0;
    if (_0x55cf5c.yawn) {
      const _0x1ccde4 = (_0x4f7f24 - _0x55cf5c.yawn.t0) / _0x55cf5c.yawn.dur;
      if (_0x1ccde4 >= 1) {
        _0x55cf5c.yawn = null;
      } else {
        _0x2b4d6d = _0x42588b(0, 0.25, _0x1ccde4) * (1 - _0x42588b(0.75, 1, _0x1ccde4)) * (1 + Math.sin(_0x4f7f24 * 22) * 0.05 * _0x42588b(0.3, 0.45, _0x1ccde4) * (1 - _0x42588b(0.6, 0.75, _0x1ccde4)));
      }
      _0x55cf5c.busyUntil = Math.max(_0x55cf5c.busyUntil, _0x4f7f24 + 0.5);
    }
    _0x4bb248.setYawn(_0x2b4d6d);
    if (!_0x55cf5c.yawn && _0x4f7f24 < _0x55cf5c.stretchUntil && !_0x55cf5c.scene && _0x4ba1da > 1.2 && !_0x55cf5c.asleep && !_0x55cf5c.lying && !_0x55cf5c.nag) {
      _0x55cf5c.stretchUntil = 0;
      _0x347109("stretch", _0x4f7f24);
    }
    let _0x4b2252 = _0x55cf5c.scene;
    if (_0x4b2252 && _0x4f7f24 > _0x4b2252.t0 + _0x4b2252.dur) {
      _0x1fbbd3(_0x4f7f24);
      _0x4b2252 = null;
    }
    if (_0x4b2252 && _0x4b2252.kind === "nudge") {
      _0x29073c(_0x4b2252, _0x4f7f24);
    }
    let _0x53e3b6 = null;
    if (_0x55cf5c.nag || _0x55cf5c.asleep && _0x55cf5c.sleepPose === "board") {
      _0x53e3b6 = "board";
    }
    if (_0x53e3b6 && _0x53e3b6 !== _0x55cf5c.lieAt && _0x3c393c.lie.x > 0.05) {
      _0x53e3b6 = null;
    } else if (_0x53e3b6) {
      _0x55cf5c.lieAt = _0x53e3b6;
    }
    if (_0x53e3b6 && (!_0x55cf5c.lying || _0x55cf5c.lying.up)) {
      _0x55cf5c.lying = {
        at: _0x53e3b6,
        t0: _0x4f7f24,
        calm: _0x55cf5c.asleep
      };
    }
    const _0x365dda = _0x55cf5c.lying;
    let _0x5adc84 = 0;
    let _0x593504 = 0;
    if (_0x365dda && _0x53e3b6) {
      const _0xda946e = _0x4f7f24 - _0x365dda.t0;
      _0x5adc84 = _0xda946e >= _0x1b5a3d[_0x365dda.at] ? 1 : 0;
      _0x3c393c.lie.hz = 1.4;
      _0x3c393c.lie.damping = 0.85;
      if (!_0x365dda.landed && _0x3c393c.lie.x > 0.9) {
        _0x365dda.landed = _0x4f7f24;
        _0x3c393c.squash.kick(0.25);
      }
      _0x593504 = _0x365dda.landed && (_0x365dda.calm || _0x4f7f24 - _0x365dda.landed > _0x59d827) ? 1 : 0;
      if (!_0x365dda.landed || _0x4f7f24 - _0x365dda.landed < 1) {
        _0x55cf5c.sleep = Math.min(_0x55cf5c.sleep, 0.3);
      }
    } else if (_0x365dda) {
      _0x365dda.up = true;
      _0x3c393c.lie.hz = 1.1;
      _0x3c393c.lie.damping = 0.85;
      _0x5adc84 = _0x3c393c.melt.x > 0.3 ? 1 : 0;
      if (_0x3c393c.lie.x < 0.02) {
        if (_0x365dda.at === "board" && !_0x55cf5c.asleep) {
          _0x55cf5c.stretchUntil = _0x4f7f24 + 4;
        }
        _0x55cf5c.lying = null;
      }
    }
    _0x3c393c.lie.step(_0x5adc84, _0x265a10);
    _0x3c393c.melt.hz = _0x593504 > _0x3c393c.melt.x ? 0.3 : 1.8;
    _0x3c393c.melt.step(_0x593504, _0x265a10);
    _0x3c393c.doze.step(_0x55cf5c.asleep ? 1 : 0, _0x265a10);
    _0x3c393c.tailLie.step(_0x3c393c.lie.x, _0x265a10);
    const _0x1299ba = _0x3d9992(_0x3c393c.lie.x, 0, 1.12);
    if (_0x55cf5c.lying) {
      _0x55cf5c.busyUntil = Math.max(_0x55cf5c.busyUntil, _0x4f7f24 + 0.5);
    }
    _0x4b2252 = _0x55cf5c.scene;
    const _0xecc9a6 = _0x4b2252 ? (_0x4f7f24 - _0x4b2252.t0) / _0x4b2252.dur : 0;
    const _0x5032fa = _0x403cd3(_0x4bb248.head.getWorldPosition(_0x285ef6), _0x1cdb26());
    _0x55cf5c.rubCursor = _0x393f23 >= 3 && !_0x2c6acc && !_0x55cf5c.asleep && !_0x55cf5c.cross && !_0x4b2252 && _0x55cf5c.cursor && _0x4f7f24 - _0x55cf5c.cursorSeen > 1.2 && Math.hypot(_0x55cf5c.cursor.x - _0x5032fa.x, _0x55cf5c.cursor.y - _0x5032fa.y) < 85 && !_0x485064;
    const _0x1a831c = _0x2c6acc && !_0x55cf5c.cross && _0x55cf5c.petStart >= 0 && _0x4f7f24 - _0x55cf5c.petStart > TUNING.purrAfter && !_0x485064 || _0x55cf5c.rubCursor;
    _0x3c393c.purr.step(_0x1a831c ? 1 : 0, _0x265a10);
    _0x55cf5c.purr = _0x3d9992(_0x3c393c.purr.x, 0, 1);
    _0x55cf5c.breath += _0x265a10 * _0x548e56(0.45, 0.38, _0x55cf5c.purr);
    _0x347f31.enabled = _0x2a97ed.sound;
    _0x347f31.keys = _0x2a97ed.keySound;
    _0x347f31.volume = _0x2a97ed.volume;
    _0x347f31.purr(_0x55cf5c.purr, _0x55cf5c.breath);
    if (_0x55cf5c.purr > 0.7 && _0x4f7f24 > _0x55cf5c.nextHeart) {
      _0x55cf5c.nextHeart = _0x4f7f24 + 1.4;
      _0x1f64a3(_0x4f7f24, 0.16);
    }
    if (_0x55cf5c.purr > 0.02) {
      _0x55cf5c.busyUntil = Math.max(_0x55cf5c.busyUntil, _0x4f7f24 + 0.5);
    }
    if (_0x55cf5c.blinkAskAt && _0x4f7f24 > _0x55cf5c.blinkAskAt) {
      _0x55cf5c.blinkAskAt = 0;
      if (Math.random() < _0x3d9992(TUNING.blinkBack / 100 + (_0x393f23 - 1) * 0.08, 0, 0.98) && !_0x485064) {
        _0x55cf5c.act = {
          kind: "slowBlink",
          t0: _0x4f7f24,
          dur: 1.8,
          side: 1
        };
        _0x1f64a3(_0x4f7f24);
        _0x290165.add("blinks");
        _0x290165.addBond(2);
      } else {
        _0x55cf5c.act = {
          kind: "look",
          t0: _0x4f7f24,
          dur: 2.2,
          side: Math.random() < 0.5 ? -1 : 1
        };
      }
    }
    const _0x3efc84 = _0x4f7f24 - _0x55cf5c.lastInput;
    const _0x35aec2 = _0x55cf5c.friend && Math.abs(_0x55cf5c.friend.x - _0x5032fa.x) < 520 && Math.abs(_0x55cf5c.friend.y - _0x5032fa.y) < 300;
    if (_0x55cf5c.act && _0x4f7f24 > _0x55cf5c.act.t0 + _0x55cf5c.act.dur) {
      _0x55cf5c.act = null;
    }
    if (!_0x55cf5c.act && !_0x4b2252 && _0x4f7f24 > _0x55cf5c.nextAct && _0x3efc84 > 2.5 && !_0x55cf5c.asleep && !_0x2c6acc && !_0x55cf5c.cross && !_0x4a9d26 && !_0xf74134 && !_0x55cf5c.nag && !_0x485064) {
      _0x55cf5c.nextAct = _0x4f7f24 + 4 + Math.random() * 5;
      const _0x3d0a98 = Math.random();
      if (_0x2a97ed.cup && !_0x55cf5c.cupFall && !_0x55cf5c.cupBackAt && _0x3efc84 > 20 && _0x4f7f24 > _0x55cf5c.nextPush && _0x3d0a98 < 0.25 && _0x2a97ed.role !== "keys") {
        _0x347109("push", _0x4f7f24);
      } else if (_0x35aec2 && _0x3d0a98 >= 0.32 && _0x3d0a98 < 0.55) {
        if (Math.random() < 0.6) {
          _0x33446a(_0x4f7f24);
        } else {
          _0x55cf5c.act = {
            kind: "slowBlink",
            t0: _0x4f7f24,
            dur: 1.6,
            side: 1
          };
          _0x56f3a9({
            friend: "blink"
          });
        }
      } else {
        const _0x3191f1 = ["tilt", "tilt", "ear", "slowBlink", "look", "tail", "groom"];
        if (_0x3efc84 > 40) {
          _0x3191f1.push("yawn");
        }
        const _0x2d2705 = _0x3191f1[Math.floor(Math.random() * _0x3191f1.length)];
        if (_0x2d2705 === "yawn") {
          _0x55cf5c.yawnAt = _0x4f7f24;
        } else {
          _0x55cf5c.act = {
            kind: _0x2d2705,
            t0: _0x4f7f24,
            dur: {
              tilt: 1.8,
              ear: 0.4,
              slowBlink: 1.4,
              look: 2.2,
              tail: 1,
              groom: 2.6
            }[_0x2d2705],
            side: Math.random() < 0.5 ? -1 : 1
          };
        }
      }
      _0x55cf5c.busyUntil = Math.max(_0x55cf5c.busyUntil, _0x4f7f24 + (_0x55cf5c.act ? _0x55cf5c.act.dur : 1) + 0.8);
    }
    if (!_0x4b2252 && TUNING.needyAfter > 0 && !_0xf74134 && !_0x55cf5c.asleep && !_0x55cf5c.nag && _0x2a97ed.role !== "mouse" && _0x4f7f24 - _0x55cf5c.lastMouse < 5 && _0x4f7f24 - _0x55cf5c.keysQuietSince > TUNING.needyAfter * 60 && _0x4f7f24 > _0x55cf5c.nextNudge) {
      _0x55cf5c.nextNudge = _0x4f7f24 + TUNING.needyAfter * 60;
      _0x55cf5c.keysQuietSince = _0x4f7f24;
      _0x347109("nudge", _0x4f7f24);
    }
    _0x4b2252 = _0x55cf5c.scene;
    const _0x584c0f = _0x55cf5c.act;
    const _0x5c148b = _0x584c0f ? (_0x4f7f24 - _0x584c0f.t0) / _0x584c0f.dur : 0;
    const _0x53b8f4 = _0x584c0f && _0x5c148b >= 0 ? _0x42588b(0, 0.25, _0x5c148b) * (1 - _0x42588b(0.7, 1, _0x5c148b)) : 0;
    const _0x44a057 = _0x4b2252 ? _0x42588b(0, 0.15, _0xecc9a6) * (1 - _0x42588b(0.85, 1, _0xecc9a6)) : 0;
    const _0x2f547c = Object.values(_0x364911).find(_0x3d9160 => _0x3d9160.key && (_0x3d9160.down || _0x4f7f24 - _0x3d9160.t0 < 0.3));
    let _0x21abe1 = 0;
    let _0x1b2e16 = 0;
    let _0x28eb2e = 0;
    const _0x59d63d = _0x4b2252 && _0x4b2252.kind === "push" ? _0x2cf499(_0x4b2252, _0x4f7f24) : null;
    const _0x1dcfb5 = _0x59d63d && _0x4b2252.raised && ["reach", "hover", "tap", "check", "shove", "caught", "watch"].includes(_0x59d63d.b.kind);
    if (_0x4b58f1(_0x4f7f24) || _0x1dcfb5) {
      _0x21abe1 = (_0x364911.L.pos.x - _0x4bb248.home.x + 0.3) * 0.45;
      _0x1b2e16 = 0.1;
      _0x28eb2e = 0.07;
    } else if (_0x2f547c) {
      const _0x55babe = _0x4bb248.arms[_0x2f547c.side < 0 ? 0 : 1];
      _0x21abe1 = (_0x2460b2.keyTop(_0x2f547c.key, _0x285ef6).x - _0x4bb248.home.x - _0x55babe.shoulderLocal.x) * 0.32;
      _0x1b2e16 = 0.16;
    }
    if (_0x4f7f24 - _0x55cf5c.lastKey < 1.2) {
      _0x1b2e16 = Math.max(_0x1b2e16, 0.12 + _0x174254 * 0.06);
      _0x28eb2e = Math.max(_0x28eb2e, 0.09 + _0x174254 * 0.04);
    }
    _0x1b2e16 += _0x55cf5c.sleep * 0.1;
    _0x28eb2e += _0x55cf5c.sleep * 0.08;
    _0x28eb2e -= _0x2b4d6d * 0.07;
    if (_0x55cf5c.sleepPose === "curl") {
      _0x28eb2e += _0x55cf5c.sleep * 0.06;
    }
    _0x1b2e16 += _0x2b328e * 0.06;
    _0x28eb2e -= _0x2b328e * 0.04;
    if (_0x4f7f24 > _0x55cf5c.nextLean) {
      _0x55cf5c.nextLean = _0x4f7f24 + _0x548e56(5, 12, Math.random());
      _0x55cf5c.lean = Math.random() < 0.3 ? 0 : _0x548e56(-0.07, 0.07, Math.random());
    }
    if (!_0x4b2252 && !_0x55cf5c.lying && !_0x4b58f1(_0x4f7f24) && _0x4f7f24 - _0x55cf5c.lastKey > 2) {
      _0x21abe1 += _0x55cf5c.lean;
    }
    _0x21abe1 += _0x42588b(0, 1, _0x44677b.reach) * 0.06;
    const _0x2d2568 = _0x2a97ed.festival && _0x290165.winter() && _0x2a97ed.outfit !== "none";
    if (_0x2d2568) {
      _0x28eb2e += 0.03;
    }
    if (_0x4b2252 && _0x4b2252.kind === "stretch") {
      _0x1b2e16 += _0x44a057 * 0.3;
      _0x28eb2e += _0x44a057 * 0.12;
    }
    const _0x175fff = !!_0x55cf5c.nag && !!_0x55cf5c.lying && !!_0x55cf5c.lying.landed && !_0x55cf5c.lying.up && _0x55cf5c.lieAt === "board" && !!(_0x3c393c.melt.x > 0.85);
    if (_0x175fff && !_0x55cf5c.play && _0x4f7f24 - _0x55cf5c.lastUserKey > 6 && _0x4f7f24 - _0x55cf5c.lying.landed > 8 && _0x4f7f24 > _0x55cf5c.nextPlay) {
      _0x55cf5c.play = {
        t0: _0x4f7f24,
        dur: 2.6,
        next: _0x4f7f24 + 0.15,
        side: "L",
        up: null
      };
      _0x55cf5c.nextPlay = _0x4f7f24 + _0x548e56(14, 22, Math.random());
    }
    if (_0x55cf5c.play) {
      const _0x4b1509 = _0x55cf5c.play;
      if (_0x4b1509.up && (_0x4f7f24 > _0x4b1509.up.at || !_0x175fff)) {
        _0x17715b(_0x4b1509);
      }
      if (!_0x175fff || _0x4f7f24 - _0x4b1509.t0 > _0x4b1509.dur) {
        if (!_0x4b1509.up) {
          _0x55cf5c.play = null;
        }
      } else if (_0x4f7f24 >= _0x4b1509.next && !_0x4b1509.up) {
        const _0x1b99c1 = _0x3ef533.paws[_0x4b1509.side === "L" ? 0 : 1];
        let _0x218c02 = null;
        for (let _0x56c815 = 0; _0x56c815 < 30 && !_0x218c02; _0x56c815++) {
          const _0x4f4d10 = _0x2460b2.randomLetter();
          if (_0x2460b2.keyTop(_0x4f4d10, _0x272eb).distanceTo(_0x1b99c1) < 0.32 && !_0x4f4d10.down) {
            _0x218c02 = _0x4f4d10;
          }
        }
        if (_0x218c02) {
          const _0x57fda6 = _0x55cf5c.lastKey;
          _0x24abaf(_0x218c02, _0x4b1509.side, _0x4f7f24);
          _0x55cf5c.lastKey = _0x57fda6;
          _0x364911[_0x4b1509.side].lift = 1.6;
          if (!_0x2a97ed.privacy) {
            _0x5a5c4c(_0x218c02, _0x4f7f24, _0x4b1509.side === "L" ? -1 : 1);
          }
          _0x4b1509.up = {
            k: _0x218c02,
            side: _0x4b1509.side,
            at: _0x4f7f24 + 0.09
          };
        }
        _0x4b1509.side = _0x4b1509.side === "L" ? "R" : "L";
        _0x4b1509.next = _0x4f7f24 + _0x548e56(0.15, 0.24, Math.random());
      }
      _0x55cf5c.busyUntil = Math.max(_0x55cf5c.busyUntil, _0x4f7f24 + 0.5);
    }
    if (_0x55cf5c.lying && !_0x55cf5c.lying.up && _0x55cf5c.lieAt === "board" && _0x4f7f24 - _0x55cf5c.lying.t0 < _0x1b5a3d.board + 0.3) {
      _0x1b2e16 += _0x42588b(0, 0.3, _0x4f7f24 - _0x55cf5c.lying.t0) * 0.3;
    }
    _0x3c393c.hunt.step(_0x59d63d && ["notice", "reach", "hover", "tap", "shove"].includes(_0x59d63d.b.kind) ? 1 : 0, _0x265a10);
    const _0x4f80d7 = _0x3d9992(_0x3c393c.hunt.x, 0, 1);
    _0x1b2e16 += _0x4f80d7 * 0.06;
    _0x28eb2e += _0x4f80d7 * 0.04;
    if (_0x59d63d && _0x59d63d.b.kind === "watch") {
      _0x1b2e16 += 0.16;
      _0x21abe1 -= 0.12;
    }
    const _0x39b4ab = _0x59d63d && _0x59d63d.b.kind === "caught";
    const _0x50d071 = _0x59d63d && _0x59d63d.b.kind === "innocent";
    if (_0x55cf5c.purr > 0.6) {
      _0x28eb2e += Math.sin(_0x55cf5c.breath * Math.PI * 4) * 0.015;
    }
    _0x3c393c.shift.step(_0x21abe1, _0x265a10);
    _0x3c393c.hunch.step(_0x1b2e16, _0x265a10);
    _0x3c393c.squash.step(_0x28eb2e, _0x265a10);
    _0x3c393c.flinch.step(0, _0x265a10);
    _0x55cf5c.breathSit += _0x265a10 * _0x548e56(2.1, 1.1, _0x55cf5c.sleep);
    const _0x11f9af = Math.sin(_0x55cf5c.breathSit) * _0x548e56(0.012, 0.02, _0x55cf5c.sleep);
    _0x4bb248.bend.x = _0x3c393c.shift.x;
    _0x4bb248.bend.z = _0x3c393c.hunch.x;
    _0x4bb248.bend.squash = _0x3c393c.squash.x - _0x3c393c.flinch.x * 0.1;
    const _0x1782ca = _0x499c23[_0x55cf5c.lieAt];
    const _0x52e1b8 = _0x3d9992(_0x3c393c.melt.x, 0, 1);
    const _0x2432f5 = _0x1b2e65(_0x1782ca, _0x52e1b8, _0x3d9992(_0x3c393c.doze.x, 0, 1), !!_0x55cf5c.lying && !!_0x55cf5c.lying.calm);
    _0x4bb248.body.position.copy(_0x4bb248.home);
    _0x4bb248.body.position.x += _0x55cf5c.purr > 0.3 ? Math.sin(_0x4f7f24 * 150) * 0.003 * _0x55cf5c.purr : 0;
    _0x4bb248.lying.amount = _0x3d9992(_0x1299ba, 0, 1.08);
    if (_0x55ec74 > 0.01 && _0x1299ba > 0.05) {
      _0x2432f5.tail.forEach((_0x2ae621, _0x160c39) => {
        const _0xd3af0b = (_0x160c39 + 1) / _0x2432f5.tail.length;
        _0x272eb.copy(_0xd3fea[_0x160c39]);
        _0x272eb.y += _0x55cf5c.thumpLift * 0.9 * _0xd3af0b ** 1.4;
        _0x272eb.x -= _0x55cf5c.thumpLift * 0.18 * _0xd3af0b ** 2;
        _0x2ae621.lerp(_0x272eb, _0x55ec74);
      });
    }
    _0x3c3beb(_0x2432f5, _0x1782ca.lead, _0x4bb248.body.position);
    _0x55cf5c.breathLie += _0x265a10 * _0x548e56(3.2, 2.3, _0x55cf5c.sleep);
    const _0x3b48bd = Math.sin(_0x55cf5c.breathLie) * _0x548e56(0.02, 0.035, _0x55cf5c.sleep);
    for (const _0x4f056b of [0, 1]) {
      _0x4bb248.lying.kF[_0x4f056b] *= 1 + _0x3b48bd;
      _0x4bb248.lying.kS[_0x4f056b] *= 1 + _0x3b48bd * 0.4;
    }
    const _0x1e6491 = 1 - _0x3d9992(_0x1299ba, 0, 1);
    _0x4bb248.body.rotation.set(_0x55cf5c.sleep * 0.05 * _0x1e6491, 0, -_0x3c393c.shift.x * 0.06 * _0x1e6491);
    _0x4bb248.body.scale.set(1 + _0x11f9af * 0.4 * _0x1e6491, 1 + _0x11f9af * _0x1e6491, 1 + _0x11f9af * 0.4 * _0x1e6491);
    _0x4bb248.bendBody();
    _0x4bb248.placeHead();
    const _0x1b2d8e = _0x55cf5c.lying && _0x55cf5c.lieAt === "board";
    const _0x3334e2 = _0x1b2d8e ? [_0x364911.L, _0x364911.R].filter(_0x2b5fbf => _0x2b5fbf.pos.y < 0.32 && !_0x2b5fbf.key).map(_0x3d73de => _0x3d73de.pos) : [];
    if (_0x1b2d8e && _0x1299ba > 0.6) {
      for (const [_0x113a30, _0x274dff] of _0x113ceb.map((_0x2aacf0, _0xe1851f) => [_0x2aacf0, (_0xe1851f - 1) * 0.13])) {
        _0x3334e2.push(_0x113a30.set(_0x2432f5.head.x + _0x274dff, 0, _0x2432f5.head.z - 0.08));
      }
    }
    _0x2460b2.weigh(0, 0, _0x3334e2);
    const _0x33f384 = _0x5032fa;
    let _0x281492 = null;
    const _0x3ef2da = _0x364911[_0x55cf5c.lastPaw];
    const _0x58456e = _0x3ef2da.key && (_0x3ef2da.down || _0x55cf5c.lastKey > _0x55cf5c.cursorSeen) && _0x4f7f24 - _0x55cf5c.lastKey < 5 ? _0x3ef2da : null;
    const _0x3572ad = !!_0x55cf5c.lying && !_0x55cf5c.lying.up && _0x55cf5c.lieAt === "board" && !_0x55cf5c.lying.calm && !!(_0x52e1b8 < 0.5);
    if (_0x3572ad) {
      _0x281492 = _0x403cd3(_0x285ef6.set(0.1, 0.24, 1.05), _0x1cdb26());
    } else if (_0x59d63d && ["notice", "reach", "hover", "tap", "shove"].includes(_0x59d63d.b.kind)) {
      _0x281492 = _0x403cd3(_0x38717b.group.position, _0x1cdb26());
    } else if (_0x59d63d && _0x59d63d.b.kind === "watch") {
      _0x281492 = _0x403cd3(_0x55cf5c.cupFall ? _0x38717b.group.position : _0x285ef6.copy(_0x38717b.group.position).setY(-0.6), _0x1cdb26());
    } else if (_0x58456e) {
      _0x281492 = _0x403cd3(_0x2460b2.keyTop(_0x58456e.key, _0x285ef6), _0x1cdb26());
    } else if (_0x44677b.key && _0x4f7f24 - _0x44677b.t0 < 0.6) {
      _0x281492 = _0x403cd3(_0x44677b.tip, _0x1cdb26());
    } else if (_0x55cf5c.friend && _0x35aec2 && _0x4f7f24 - _0x55cf5c.cursorSeen > 4 && !_0x55cf5c.nag) {
      _0x281492 = _0x1cdb26(_0x55cf5c.friend.x, _0x55cf5c.friend.y, 0);
    } else if (_0x55cf5c.cursor) {
      _0x281492 = _0x1cdb26(_0x55cf5c.cursor.x, _0x55cf5c.cursor.y, 0);
    }
    const _0x29d6a2 = _0x59d63d && ["check", "caught", "innocent"].includes(_0x59d63d.b.kind) || _0x4b2252 && _0x4b2252.kind === "nudge" && _0x4f7f24 - _0x4b2252.t0 > 0.7 || _0x55cf5c.nag && _0x4f7f24 - _0x55cf5c.lastKey > 0.6 && !_0x3572ad || _0x10fe15(_0x4f7f24);
    if (_0x29d6a2) {
      _0x281492 = null;
    }
    let _0x2efaed = 0;
    let _0x145d4d = 0;
    if (_0x281492) {
      _0x2efaed = _0x3d9992((_0x281492.x - _0x33f384.x) / 260, -1, 1);
      _0x145d4d = _0x3d9992((_0x281492.y - _0x33f384.y) / 220, -1, 1);
    }
    if (_0x584c0f && _0x584c0f.kind === "look") {
      _0x2efaed = _0x548e56(_0x2efaed, _0x584c0f.side * 0.8, _0x53b8f4);
      _0x145d4d = _0x548e56(_0x145d4d, -0.3, _0x53b8f4);
    }
    if (_0x2c6acc || _0x55cf5c.sleep > 0.5) {
      _0x2efaed *= 0.2;
      _0x145d4d *= 0.2;
    }
    _0x3c393c.gazeX.step(_0x2efaed, _0x265a10);
    _0x3c393c.gazeY.step(_0x145d4d, _0x265a10);
    const _0x196598 = _0x4f7f24 - _0x55cf5c.wakeAt < 0.6 ? Math.sin((_0x4f7f24 - _0x55cf5c.wakeAt) * 34) * 0.22 * (1 - (_0x4f7f24 - _0x55cf5c.wakeAt) / 0.6) : 0;
    const _0x3792c5 = _0x2c6acc || _0x55cf5c.rubCursor;
    _0x55cf5c.rub += ((_0x3792c5 ? 1 : 0) - _0x55cf5c.rub) * _0xca0836(8, _0x265a10);
    const _0x23a4aa = Math.sin(_0x4f7f24 * 7.5) * 0.09 * _0x55cf5c.rub;
    const _0x30b797 = _0x3d9992(_0x55cf5c.rubCursor ? (_0x55cf5c.cursor.x - _0x5032fa.x) / 90 : _0x55cf5c.petX, -1, 1);
    const _0x533fc7 = Math.max(_0x55ec74, _0x485064 ? 0.8 : 0);
    const _0x16c0f0 = _0x533fc7 * (_0x2efaed >= 0 ? -1 : 1) * 0.32;
    const _0x46385f = _0x548e56(0.3, 0.5, _0x2b328e);
    const _0x5e7ec8 = _0x584c0f && _0x584c0f.kind === "groom" ? _0x53b8f4 : 0;
    _0x3c393c.yaw.step(_0x548e56(_0x2efaed * _0x46385f, _0x16c0f0, _0x533fc7) + _0x30b797 * 0.18 * _0x55cf5c.rub + _0x5e7ec8 * 0.14, _0x265a10);
    let _0x174103 = 0;
    if (_0x584c0f && _0x584c0f.kind === "nod") {
      _0x174103 = Math.sin(_0x3d9992(_0x5c148b, 0, 1) * Math.PI * 2) * 0.22;
    }
    if (_0x4b2252 && _0x4b2252.kind === "stretch") {
      _0x174103 -= _0x44a057 * 0.12;
    }
    if (_0x5e7ec8) {
      _0x174103 += (0.16 + _0x16989f(_0x4f7f24) * 0.1) * _0x5e7ec8;
    }
    _0x4bb248.setLick(_0x42588b(0.4, 0.8, _0x5e7ec8) * _0x42588b(0.3, 0.9, _0x16989f(_0x4f7f24)));
    _0x3c393c.pitch.step(_0x145d4d * _0x548e56(0.12, 0.22, _0x2b328e) * (1 - _0x533fc7) - 0.28 + _0x3c393c.hunch.x * 0.5 + (_0x4b58f1(_0x4f7f24) ? 0.06 : 0) + _0x55cf5c.sleep * 0.5 + _0x55ec74 * 0.08 - _0x2b4d6d * 0.5 + _0x174103, _0x265a10);
    let _0xf9ed00 = 0;
    if (_0x2f547c) {
      _0xf9ed00 = _0x3d9992(_0x3c393c.shift.x * 1.2, -0.18, 0.18);
    }
    if (_0x584c0f && (_0x584c0f.kind === "tilt" || _0x584c0f.kind === "oops")) {
      _0xf9ed00 += _0x584c0f.side * 0.26 * _0x53b8f4;
    }
    if (_0x55cf5c.cursor && !_0x2f547c && !_0x4b58f1(_0x4f7f24) && _0x4f7f24 - _0x55cf5c.cursorSeen > 1.2 && Math.abs(_0x2efaed) < 0.5 && Math.abs(_0x145d4d) < 0.6) {
      _0xf9ed00 += Math.sign(_0x2efaed || 1) * 0.12;
    }
    if (_0x50d071) {
      _0xf9ed00 += 0.16;
    }
    _0xf9ed00 += _0x2b328e * 0.2 * (_0x2efaed >= 0 ? -1 : 1);
    if (_0x55cf5c.sleepPose === "curl") {
      _0xf9ed00 += _0x55cf5c.sleep * 0.35;
    }
    _0x3c393c.roll.step(_0xf9ed00 - _0x30b797 * 0.12 * _0x55cf5c.rub + _0x55cf5c.sleep * 0.08 - _0x5e7ec8 * 0.14, _0x265a10);
    const _0x16b799 = _0x4bb248.lieAt(_0x4bb248.NECK_S);
    _0x31d16c.setFromEuler(_0x13d0d8.set(_0x2432f5.pitch, 0, _0x2432f5.roll));
    if (_0x16b799 > 0) {
      _0x4bb248.headPivot.position.lerp(_0x4eb54f.copy(_0x4bb248.head.position).applyQuaternion(_0x31d16c).negate().add(_0x2432f5.head).sub(_0x4bb248.body.position), _0x16b799);
    }
    _0x35e910.set(_0x3c393c.pitch.x * _0x548e56(1, 0.3, _0x16b799), _0x3c393c.yaw.x + _0x196598, -_0x3c393c.yaw.x * 0.2 + _0x23a4aa);
    _0x4bb248.headPivot.quaternion.identity().slerp(_0x31d16c, _0x16b799).multiply(_0xc7b9b0.setFromEuler(_0x35e910));
    _0x4bb248.head.rotation.z = _0x3c393c.roll.x - _0x4bb248.body.rotation.z;
    _0x4bb248.headPivot.position.x += _0x23a4aa * 0.4;
    _0x4bb248.placeCollar();
    if (_0x4bb248.outfit.kind === "cny") {
      _0x4bb248.swingScarf(Math.sin(_0x4f7f24 * 2.3) * 0.02 + _0x3c393c.shift.x * 0.2);
    }
    const _0x4dfef0 = (_0x584c0f && _0x584c0f.kind === "oops" ? _0x53b8f4 * 0.3 : 0) + _0x3c393c.flinch.x * 0.4 + _0x2b4d6d * 0.25 + (_0x39b4ab ? 0.28 : 0);
    _0x3c393c.ears.step(_0x55cf5c.excite * 0.1 * (1 - _0x55ec74) + Math.max(_0x2b328e, _0x4f80d7) * 0.12 - _0x55cf5c.rub * 0.22 - _0x55ec74 * 0.55 - _0x4dfef0, _0x265a10);
    if (_0x4f7f24 > _0x55cf5c.nextTwitch) {
      _0x55cf5c.nextTwitch = _0x4f7f24 + _0x548e56(3, 9, Math.random()) * (_0x55cf5c.asleep ? 1.6 : 1);
      if (!_0x55ec74) {
        _0x55cf5c.twitch = {
          side: Math.random() < 0.5 ? -1 : 1,
          t0: _0x4f7f24,
          size: _0x548e56(0.14, 0.26, Math.random())
        };
        _0x55cf5c.busyUntil = Math.max(_0x55cf5c.busyUntil, _0x4f7f24 + 0.5);
      }
    }
    if (_0x55cf5c.asleep && _0x55cf5c.lying && _0x55cf5c.lying.landed && _0x52e1b8 > 0.8 && _0x4f7f24 > _0x55cf5c.nextDream) {
      _0x55cf5c.nextDream = _0x4f7f24 + _0x548e56(6, 14, Math.random());
      _0x55cf5c.dream = {
        part: Math.floor(Math.random() * 4),
        t0: _0x4f7f24
      };
    }
    const _0xa421e1 = _0x55cf5c.twitch;
    const _0x5a679c = _0xa421e1 ? (_0x4f7f24 - _0xa421e1.t0) / 0.3 : 1;
    if (_0x5a679c >= 1) {
      _0x55cf5c.twitch = null;
    }
    for (const _0x851271 of _0x4bb248.ears) {
      let _0x5887ce = _0x584c0f && _0x584c0f.kind === "ear" && _0x851271.s === _0x584c0f.side ? Math.sin(_0x5c148b * Math.PI * 3) * 0.3 * (1 - _0x5c148b) : 0;
      if (_0xa421e1 && _0x5a679c < 1 && _0x851271.s === _0xa421e1.side) {
        _0x5887ce += Math.sin(_0x5a679c * Math.PI * 2) * _0xa421e1.size * (1 - _0x5a679c);
      }
      _0x4bb248.turnEar(_0x851271, -_0x851271.s * (_0x851271.tilt - _0x3c393c.ears.x) + _0x5887ce, -0.12 - _0x55ec74 * 0.35 + _0x2b328e * 0.12);
    }
    if (_0x4f7f24 > _0x55cf5c.nextBlink + 0.15) {
      _0x55cf5c.nextBlink = _0x4f7f24 + (Math.random() < 0.2 ? 0.12 : 2.5 + Math.random() * 4);
    }
    if ((_0x4a9d26 || _0x4f80d7 > 0.5 || _0x39b4ab) && _0x4f7f24 > _0x55cf5c.nextBlink - 0.2) {
      _0x55cf5c.nextBlink = _0x4f7f24 + 0.5;
    }
    let _0x101f8a = _0x4f7f24 > _0x55cf5c.nextBlink ? Math.sin(_0x3d9992((_0x4f7f24 - _0x55cf5c.nextBlink) / 0.15, 0, 1) * Math.PI) : 0;
    if (_0x584c0f && _0x584c0f.kind === "slowBlink" && _0x5c148b >= 0) {
      _0x101f8a = Math.max(_0x101f8a, Math.sin(_0x3d9992(_0x5c148b, 0, 1) * Math.PI) * 0.85);
    }
    const _0x5dc474 = _0x2c6acc && !_0x55cf5c.cross || _0x55cf5c.sleep > 0.5 || _0x2b4d6d > 0.45 || _0x55cf5c.purr > 0.5 || !!_0x584c0f && _0x584c0f.kind === "groom" && !!(_0x53b8f4 > 0.5);
    const _0x2d5842 = _0x485064 ? 0.6 : 1;
    const _0x1e278f = Math.min(2.6, _0x548e56(1 + _0x55cf5c.excite * 0.25, TUNING.pupilSize / 100, Math.max(_0x2b328e, _0x4f80d7 * 0.7, _0x39b4ab || _0x50d071 ? 0.8 : 0, _0x55cf5c.nag && _0x55cf5c.lying ? 0.85 : 0)) * (1 - _0x55ec74 * 0.5));
    const _0xdb8c98 = !!_0x55cf5c.play;
    const _0x333f5b = _0x10fe15(_0x4f7f24) ? 1 : 0;
    for (const _0x390376 of _0x4bb248.eyes) {
      const _0x1d4661 = !_0x5dc474 && (_0xdb8c98 || _0x390376.s === _0x333f5b);
      const _0x12b713 = _0x5dc474 || _0x1d4661;
      _0x4bb248.setLid(_0x390376, _0x1d4661 || _0x2b4d6d > 0.45 ? -1 : 1);
      _0x390376.iris.visible = _0x390376.pupil.visible = _0x390376.shine.visible = !_0x12b713;
      _0x390376.arc.visible = _0x12b713;
      _0x390376.group.scale.y = _0x4bb248.shape.eyes * (1 - _0x101f8a * 0.9) * (1 - _0x55ec74 * 0.42) * (1 + _0x2b328e * 0.1 + _0x3c393c.flinch.x * 0.15 + (_0x39b4ab ? 0.12 : _0x50d071 ? 0.07 : 0)) * (_0x12b713 ? 1 : _0x2d5842);
      _0x390376.group.scale.x = _0x4bb248.shape.eyes * (1 + _0x2b328e * 0.06);
      let _0x22c297 = _0x3c393c.gazeX.x;
      let _0x37fc84 = _0x3c393c.gazeY.x;
      if (_0x281492) {
        const _0x4df090 = _0x403cd3(_0x390376.group.getWorldPosition(_0x285ef6), _0x1cdb26());
        _0x22c297 = _0x3d9992((_0x281492.x - _0x4df090.x) / 170, -1, 1);
        _0x37fc84 = _0x3d9992((_0x281492.y - _0x4df090.y) / 170, -1, 1);
      }
      _0x390376.pupil.scale.x += (_0x1e278f * 0.044 - _0x390376.pupil.scale.x) * _0xca0836(10, _0x265a10);
      _0x390376.pupil.scale.y += (0.11 - Math.max(0, _0x1e278f - 1.5) * 0.012 - _0x390376.pupil.scale.y) * _0xca0836(10, _0x265a10);
      const _0x4c1cdd = Math.max(0, _0x390376.iris.scale.x - _0x390376.pupil.scale.x - 0.012);
      _0x390376.pupil.position.x += (_0x3d9992(_0x22c297 * 0.07 - _0x390376.s * 0.012, -_0x4c1cdd, _0x4c1cdd) - _0x390376.pupil.position.x) * _0xca0836(22, _0x265a10);
      _0x390376.pupil.position.x = _0x3d9992(_0x390376.pupil.position.x, -_0x4c1cdd, _0x4c1cdd);
      _0x390376.pupil.position.y += (-_0x37fc84 * 0.02 - _0x390376.pupil.position.y) * _0xca0836(22, _0x265a10);
    }
    _0x4bb248.blushMat.opacity = Math.max(_0x55cf5c.rub * 0.55, _0x4bb248.look.blush ? 0.4 : _0x4bb248.coat.cheek, _0xdb8c98 ? 0.8 : 0) * (1 - _0x55ec74);
    _0x55cf5c.tailPhase += _0x265a10 * (1 + _0x55cf5c.excite * 1.4 + _0x55cf5c.annoy * 2.5 + Math.max(_0x2b328e, _0x4f80d7) * 3);
    const _0x1ac46b = _0x584c0f && _0x584c0f.kind === "tail" ? Math.sin(_0x5c148b * Math.PI) * 2 : 0;
    let _0x51ad47 = 0;
    let _0x9e2bd1 = 0;
    if (_0x55ec74 > 0.05) {
      const _0x5b92df = _0x55cf5c.thumpPhase;
      _0x55cf5c.thumpPhase += _0x265a10 * TUNING.thumpRate;
      const _0x5babdc = Math.floor(_0x55cf5c.thumpPhase);
      const _0x112de8 = _0x55cf5c.thumpPhase - _0x5babdc;
      const _0x156e81 = _0x5babdc % 4 === 3;
      if (!_0x156e81) {
        _0x51ad47 = _0x112de8 < 0.6 ? _0x42588b(0, 0.6, _0x112de8) : _0x112de8 < 0.72 ? 1 - ((_0x112de8 - 0.6) / 0.12) ** 2 : 0;
      }
      _0x9e2bd1 = Math.sin(_0x55cf5c.thumpPhase * Math.PI * 0.5) * 0.6;
      const _0x21420d = _0x5babdc + 0.72;
      if (!_0x156e81 && _0x55cf5c.cross && _0x5b92df < _0x21420d && _0x55cf5c.thumpPhase >= _0x21420d) {
        _0x45bf46(_0x4f7f24);
      }
    }
    _0x55cf5c.thumpLift += (_0x51ad47 - _0x55cf5c.thumpLift) * _0xca0836(40, _0x265a10);
    if (_0x44677b.key) {
      _0x2460b2.keyTop(_0x44677b.key, _0x44677b.tip).add(_0x1cdb26(0.36, 0.075 + _0x44677b.hover, -0.02));
    }
    const _0x30ee13 = _0x42588b(0, 1, _0x44677b.reach);
    const _0xaf43ff = _0x2d2568 && _0x4f7f24 - _0x55cf5c.lastKey > 3 && !_0x4b58f1(_0x4f7f24) ? 0.4 : 0;
    _0x4bb248.updateTail(_0x55cf5c.tailPhase, (1 - _0x55cf5c.sleep) * (1 + _0x55cf5c.excite * 0.6 + _0x1ac46b + _0x55cf5c.annoy * 1.5) * (1 - _0x55ec74) * (1 - Math.max(_0x2b328e, _0x4f80d7) * 0.55) * (1 - _0x30ee13), _0x55cf5c.sleep, _0x55ec74 * (1 - _0x30ee13) * (1 - _0x1299ba), _0x55cf5c.thumpLift, _0x9e2bd1, _0x30ee13 * (1 - _0x1299ba), _0x44677b.tip, _0x3d9992(_0x3c393c.tailLie.x, 0, 1), _0xaf43ff * (1 - _0x1299ba), _0x265a10);
    _0x4bb248.kickHind([0, 1].map(_0x7a41a5 => {
      const _0x46b592 = _0x55cf5c.dream;
      const _0x5b5846 = _0x46b592 && _0x46b592.part === 2 + _0x7a41a5 ? (_0x4f7f24 - _0x46b592.t0) / 0.8 : 1;
      const _0x5ef9cd = _0x5b5846 < 1 ? Math.sin(_0x5b5846 * 24) * (1 - _0x5b5846) * 0.05 : 0;
      return _0x1cdb26(_0x5ef9cd, 0, _0x5ef9cd * 0.5);
    }));
    _0x3c393c.desk.step(0, _0x265a10);
    _0x2460b2.group.position.y = 0.02 + _0x3c393c.desk.x;
    _0x150b3a.group.position.y += _0x3c393c.desk.x * 1.4;
    _0x131642.visible = _0x55ec74 > 0.1 || _0x3c393c.flinch.x > 0.3;
    if (_0x131642.visible) {
      _0x4bb248.headPivot.updateMatrixWorld();
      _0x131642.position.set(-0.42, 0.85, 0.2).applyMatrix4(_0x4bb248.headPivot.matrixWorld);
      const _0x5a367b = 1 + Math.max(0, 1 - (_0x4f7f24 - _0x55cf5c.lastSlam) / 0.25) * 0.25;
      const _0x56a350 = Math.max(_0x55ec74, _0x3c393c.flinch.x);
      _0x131642.scale.setScalar(_0x56a350 * 0.27 * _0x5a367b);
      _0x131642.material.opacity = _0x56a350;
    }
    for (let _0x2eaeb4 = _0x578727.length - 1; _0x2eaeb4 >= 0; _0x2eaeb4--) {
      const _0xf17fca = _0x578727[_0x2eaeb4];
      const _0x52decf = _0x4f7f24 - _0xf17fca.t0;
      const _0x15b33b = _0x52decf / _0xf17fca.life;
      if (_0x15b33b >= 1) {
        _0xb35ef1.remove(_0xf17fca.sprite);
        _0x578727.splice(_0x2eaeb4, 1);
        continue;
      }
      _0xf17fca.sprite.position.copy(_0xf17fca.from).addScaledVector(_0xf17fca.vel, _0x52decf);
      const _0x91cfdb = _0xf17fca.kind === "bang" ? 0.5 + _0x42588b(0, 0.3, _0x15b33b) * 0.7 : _0xf17fca.kind === "dust" ? 0.6 + _0x15b33b * 0.9 : 0.6 + _0x42588b(0, 0.15, _0x15b33b) * 0.4;
      const _0x1a35dd = _0xf17fca.size * _0x91cfdb;
      _0xf17fca.sprite.scale.set(_0x1a35dd, _0x1a35dd, 1);
      _0xf17fca.sprite.material.opacity = _0xf17fca.kind === "bang" ? 1 - _0x42588b(0.5, 1, _0x15b33b) : _0xf17fca.kind === "dust" ? (1 - _0x15b33b) * 0.9 : 1 - _0x42588b(0.6, 1, _0x15b33b);
    }
    for (const _0x3d9127 of _0x4bb248.arms) {
      const _0x1162bc = _0x3d9127.s < 0 ? _0x364911.L : _0x364911.R;
      _0x4bb248.updateArm(_0x3d9127, _0x1162bc.pos, _0x1162bc.limp, _0x1162bc.elbow, _0x1162bc.aim);
    }
    for (let _0x1584cd = _0x4045ab.length - 1; _0x1584cd >= 0; _0x1584cd--) {
      const _0x464c6e = _0x4045ab[_0x1584cd];
      const _0x5693a3 = _0x4f7f24 - _0x464c6e.t0;
      if (!_0x464c6e.key.down && _0x464c6e.upAt === null) {
        _0x464c6e.upAt = _0x4f7f24;
      }
      const _0x464fbd = _0x464c6e.upAt === null ? 1 : _0x3d9992(1 - (_0x4f7f24 - _0x464c6e.upAt - 0.35) / 0.3, 0, 1);
      const _0x45a4a4 = 0.6 + Math.min(1, _0x5693a3 / 0.12) * 0.4;
      const _0x284d6b = _0x45a4a4 * 0.27;
      _0x464c6e.sprite.scale.set(_0x284d6b * _0x464c6e.sprite.userData.aspect, _0x284d6b, 1);
      _0x464c6e.sprite.position.copy(_0x464c6e.sprite.userData.base).add(_0x1cdb26(0, 0.22 + _0x42588b(0, 0.25, _0x5693a3) * 0.14, 0));
      // PUDDING-FORK[F014] 键帽提示按屏幕左右边缘内收，避免靠近窗口边缘时被裁切。
      _0x403cd3(_0x464c6e.sprite.position, _0x285ef6);
      const _0x2f7a1c = _0x464c6e.sprite.scale.x * 0.5 * 95;
      const _0x1d0c4e = _0x285ef6.x + _0x2f7a1c - window.innerWidth + 6;
      if (_0x1d0c4e > 0) {
        _0x464c6e.sprite.position.x -= _0x1d0c4e / 95;
      }
      const _0x3b7e2a = _0x285ef6.x - _0x2f7a1c - 6;
      if (_0x3b7e2a < 0) {
        _0x464c6e.sprite.position.x += -_0x3b7e2a / 95;
      }
      _0x464c6e.sprite.material.opacity = _0x464fbd;
      if (_0x464fbd <= 0) {
        _0xb35ef1.remove(_0x464c6e.sprite);
        _0x4045ab.splice(_0x1584cd, 1);
      }
    }
    if (_0x55cf5c.clip) {
      const _0x202339 = _0x55cf5c.clip;
      const _0x3432b0 = _0x4f7f24 - _0x202339.t0;
      _0x4bb248.head.getWorldPosition(_0x272eb).add(_0x1cdb26(0.62, 0.42, 0.1));
      if (_0x202339.pasteAt < 0) {
        _0x202339.sprite.position.lerpVectors(_0x202339.from, _0x272eb, _0x42588b(0, 0.5, _0x3432b0));
        _0x202339.sprite.position.y += Math.sin(_0x4f7f24 * 2.5) * 0.02 * _0x42588b(0.5, 0.8, _0x3432b0);
        _0x202339.sprite.scale.setScalar(_0x42588b(0, 0.15, _0x3432b0) * 0.24);
        _0x202339.sprite.material.opacity = 1 - _0x42588b(12, 13, _0x3432b0);
        if (_0x3432b0 > 13) {
          _0xb35ef1.remove(_0x202339.sprite);
          _0x55cf5c.clip = null;
        }
      } else {
        const _0x7543a0 = (_0x4f7f24 - _0x202339.pasteAt) / 0.35;
        _0x202339.sprite.position.lerpVectors(_0x202339.from, _0x202339.to, _0x42588b(0, 1, _0x7543a0));
        _0x202339.sprite.position.y += Math.sin(_0x3d9992(_0x7543a0, 0, 1) * Math.PI) * 0.2;
        _0x202339.sprite.material.opacity = 1 - _0x42588b(0.9, 1.4, _0x7543a0);
        if (_0x7543a0 > 1 && !_0x202339.landed) {
          _0x202339.landed = true;
          _0xa47bce("check", _0x202339.to.clone().add(_0x1cdb26(0, 0.2, 0)), 0.6, 0.14, _0x1cdb26(0, 0.25, 0), 44);
        }
        if (_0x7543a0 > 1.4) {
          _0xb35ef1.remove(_0x202339.sprite);
          _0x55cf5c.clip = null;
        }
      }
      _0x55cf5c.busyUntil = Math.max(_0x55cf5c.busyUntil, _0x4f7f24 + 0.5);
    }
    if (_0x7e19e3) {
      const _0x24703f = _0x4f7f24 - _0x7e19e3.t0;
      _0x4bb248.head.getWorldPosition(_0x7e19e3.sprite.position).add(_0x1cdb26(0.66, 0.6, 0.2));
      const _0x558e1d = (0.7 + _0x42588b(0, 0.15, _0x24703f) * 0.3) * 0.36;
      _0x7e19e3.sprite.scale.set(_0x558e1d * _0x7e19e3.aspect, _0x558e1d, 1);
      _0x403cd3(_0x7e19e3.sprite.position, _0x285ef6);
      const _0x2144c5 = _0x285ef6.x + _0x558e1d * _0x7e19e3.aspect * 0.5 * 95 - window.innerWidth + 6;
      if (_0x2144c5 > 0) {
        _0x7e19e3.sprite.position.x -= _0x2144c5 / 95;
      }
      _0x7e19e3.sprite.material.opacity = 1 - _0x42588b(_0x7e19e3.dur - 0.3, _0x7e19e3.dur, _0x24703f);
      if (_0x24703f > _0x7e19e3.dur) {
        _0xb35ef1.remove(_0x7e19e3.sprite);
        _0x7e19e3 = null;
      } else {
        _0x55cf5c.busyUntil = Math.max(_0x55cf5c.busyUntil, _0x4f7f24 + 0.3);
      }
    }
    if (_0x55cf5c.sleep > 0.7 && _0x4f7f24 > _0x55cf5c.nextZ) {
      _0x55cf5c.nextZ = _0x4f7f24 + 1.3;
      const {
        tex: _0x5a4c51
      } = K.labelTexture("Z", "z");
      const _0x50d83b = new THREE.Sprite(new THREE.SpriteMaterial({
        map: _0x5a4c51,
        depthTest: false,
        transparent: true
      }));
      _0x50d83b.renderOrder = 40;
      _0x4bb248.head.getWorldPosition(_0x50d83b.position).add(_0x1cdb26(0.45, 0.55, 0));
      _0x50d83b.userData.base = _0x50d83b.position.clone();
      _0xb35ef1.add(_0x50d83b);
      _0x50a94d.push({
        sprite: _0x50d83b,
        t0: _0x4f7f24
      });
    }
    for (let _0x2cada7 = _0x50a94d.length - 1; _0x2cada7 >= 0; _0x2cada7--) {
      const _0x33961d = _0x50a94d[_0x2cada7];
      const _0x68d5f3 = _0x4f7f24 - _0x33961d.t0;
      const _0x5bcb49 = 0.16 + _0x68d5f3 * 0.08;
      _0x33961d.sprite.scale.set(_0x5bcb49, _0x5bcb49, 1);
      _0x33961d.sprite.position.copy(_0x33961d.sprite.userData.base).add(_0x1cdb26(Math.sin(_0x68d5f3 * 2.2) * 0.08 + _0x68d5f3 * 0.12, _0x68d5f3 * 0.32, 0));
      _0x33961d.sprite.material.opacity = _0x3d9992(Math.min(_0x68d5f3 / 0.3, (2.6 - _0x68d5f3) / 0.6), 0, 1);
      if (_0x68d5f3 > 2.6) {
        _0xb35ef1.remove(_0x33961d.sprite);
        _0x50a94d.splice(_0x2cada7, 1);
      }
    }
    if (_0x2c6acc || _0x4045ab.length || _0x50a94d.length || _0x578727.length || _0x55ec74 > 0.02 || _0x55cf5c.sleep > 0.02 && _0x55cf5c.sleep < 0.98 || _0x4f7f24 - _0x55cf5c.wakeAt < 0.7 || _0x55cf5c.scene) {
      _0x55cf5c.busyUntil = Math.max(_0x55cf5c.busyUntil, _0x4f7f24 + 0.5);
    }
    if (_0x2a97ed.persist) {
      _0x290165.tick();
    }
  }
  function _0x1f64a3(_0x50fd16, _0x40ee3d = 0.2) {
    _0x4bb248.head.getWorldPosition(_0x272eb);
    _0xa47bce("heart", _0x272eb.clone().add(_0x1cdb26((Math.random() - 0.5) * 0.4, 0.62, 0.15)), 1.3, _0x40ee3d, _0x1cdb26(0.05, 0.35, 0), 44);
  }
  function _0x4176d5(_0x577dee, _0xd95c30) {
    _0x55cf5c.nag = null;
    if (_0x577dee === "rested") {
      _0x290165.add("breaks");
      _0x1f64a3(_0xd95c30);
      _0x55cf5c.workStart = Date.now();
    } else {
      _0x55cf5c.workStart = Date.now() - Math.max(0, TUNING.breakAfter - 10) * 60000;
      _0x415a02(_0x577dee === "snooze" ? "那再给你 10 分钟" : "哼，随你吧", 2.6);
    }
  }
  const _0x445d34 = [..._0x4bb248.dragMeshes, ..._0x2460b2.hitMeshes, ..._0x150b3a.hitMeshes];
  function _0x4ba8f5(_0x1ea386, _0x5a41fd) {
    _0x17c37f.set(_0x1ea386 / window.innerWidth * 2 - 1, -(_0x5a41fd / window.innerHeight) * 2 + 1);
    _0x19d692.setFromCamera(_0x17c37f, _0xae7062);
    if (_0x19d692.intersectObjects(_0x4bb248.petMeshes, false).length) {
      return "pet";
    }
    if (_0x19d692.intersectObjects(_0x445d34.filter(_0x50b4cd => _0x50b4cd.parent && _0x4a7b01(_0x50b4cd)), false).length) {
      return "drag";
    }
    return "none";
  }
  function _0x4a7b01(_0x4bacfa) {
    for (; _0x4bacfa; _0x4bacfa = _0x4bacfa.parent) {
      if (!_0x4bacfa.visible) {
        return false;
      }
    }
    return true;
  }
  const _0x46e212 = 15;
  function _0x2b6818(_0x1cc5c7) {
    const _0x53d476 = _0x55cf5c.rec;
    if (_0x1cc5c7 - _0x53d476.last < 1 / _0x46e212 - 0.004) {
      return;
    }
    _0x53d476.last = _0x1cc5c7;
    _0x53d476.ctx.fillStyle = "#f6efe0";
    _0x53d476.ctx.fillRect(0, 0, _0x53d476.w, _0x53d476.h);
    _0x53d476.ctx.drawImage(_0x32256d.domElement, 0, 0, _0x53d476.w, _0x53d476.h);
    _0x53d476.frames.push(_0x53d476.ctx.getImageData(0, 0, _0x53d476.w, _0x53d476.h).data);
    if (_0x1cc5c7 >= _0x53d476.until) {
      _0x55cf5c.rec = null;
      setTimeout(() => {
        const _0x3a84ee = K.gif.encode(_0x53d476.frames, _0x53d476.w, _0x53d476.h, Math.round(100 / _0x46e212));
        _0x4a4d67(`Pudding-${_0x16c16f()}.gif`, _0x3a84ee, "image/gif");
        _0x415a02("咔嚓！", 1.6);
      }, 0);
    }
  }
  const _0x16c16f = () => {
    const _0x300613 = new Date();
    const _0xe1f8c9 = _0x1fee70 => String(_0x1fee70).padStart(2, "0");
    return `${_0x300613.getFullYear()}${_0xe1f8c9(_0x300613.getMonth() + 1)}${_0xe1f8c9(_0x300613.getDate())}-${_0xe1f8c9(_0x300613.getHours())}${_0xe1f8c9(_0x300613.getMinutes())}${_0xe1f8c9(_0x300613.getSeconds())}`;
  };
  function _0x4a4d67(_0x2c84cb, _0x46e493, _0x48030b) {
    if (window.webkit?.messageHandlers?.cat) {
      let _0x37e47d = "";
      for (let _0x364a15 = 0; _0x364a15 < _0x46e493.length; _0x364a15 += 32768) {
        _0x37e47d += String.fromCharCode.apply(null, _0x46e493.subarray(_0x364a15, _0x364a15 + 32768));
      }
      _0x56f3a9({
        saveFile: {
          name: _0x2c84cb,
          base64: btoa(_0x37e47d)
        }
      });
    } else {
      const _0x66f7a2 = document.createElement("a");
      _0x66f7a2.href = URL.createObjectURL(new Blob([_0x46e493], {
        type: _0x48030b
      }));
      _0x66f7a2.download = _0x2c84cb;
      _0x66f7a2.click();
    }
  }
  let _0x4bb087 = _0x3f0a78();
  // PUDDING-FORK[F033] Timestamp of the last rendered frame; idle/deep-sleep pacing measures
  // against it so the target interval stays honest even when a frame runs long.
  let _0x6a1c3f = _0x4bb087;
  // PUDDING-FORK[F030] Aggregate frame pacing for the diagnostic log; never IPC per frame.
  const _0x4f8e21 = { at: _0x4bb087, frames: 0, samples: [] };
  function _0x2288ec() {
    _0x55cf5c.ticks = (_0x55cf5c.ticks || 0) + 1;
    if (_0x449479 !== null) {
      requestAnimationFrame(_0x2288ec);
      return;
    }
    const _0x1e44ca = _0x3f0a78();
    // PUDDING-FORK[F032] Sleep-only visuals (lying down, Z bubbles) extend busyUntil every
    // frame; they must not keep the renderer awake forever. Real input clears asleep, while
    // scenes and GIF recording still force rAF.
    const _0x2c3a7b = _0x55cf5c.asleep && _0x55cf5c.sleep > 0.96 && !_0x55cf5c.scene && !_0x55cf5c.rec;
    // PUDDING-FORK[F033] Only recent real input (or GIF recording) earns an uncapped rAF loop;
    // idle animations still get frames but paced at 60 fps, and deep sleep at 40 fps. Using
    // busyUntil here would keep a 144 Hz panel at 144 fps, because idle animations extend it.
    const _0x1b7a4e = _0x1e44ca - _0x55cf5c.lastInput < 1.5;
    const _0x35e425 = !_0x2c3a7b && (_0x1b7a4e || _0x55cf5c.rec);
    let _0x48e4cb = "rAF";
    // PUDDING-FORK[F033] Frame pacing: busy follows the display refresh with no cap; awake idle
    // targets 60 fps and deep sleep 40 fps. The timer deadline accumulates in fixed steps and is
    // corrected against the current clock, so a long frame does not shift the average rate.
    if (_0x35e425) {
      _0x6a1c3f = _0x1e44ca;
      requestAnimationFrame(_0x2288ec);
    } else {
      const _0x4a1f2e = _0x2c3a7b ? 1 / 40 : 1 / 60;
      _0x48e4cb = _0x2c3a7b ? "setTimeout/deepSleep" : "setTimeout/idle";
      if (_0x2c3a7b && _0x1e44ca - _0x55cf5c.trimAt > 30) {
        _0x55cf5c.trimAt = _0x1e44ca;
        try {
          window.__TAURI_INTERNALS__?.invoke("trim_idle_memory").catch(() => {});
        } catch (_) {}
      }
      _0x6a1c3f = Math.max(_0x6a1c3f + _0x4a1f2e, _0x1e44ca);
      setTimeout(_0x2288ec, Math.max(1, (_0x6a1c3f - _0x1e44ca) * 1000));
    }
    const _0x14dae4 = Math.min(0.1, _0x1e44ca - _0x4bb087);
    _0x4bb087 = _0x1e44ca;
    _0x4f8e21.frames += 1;
    _0x4f8e21.samples.push(_0x14dae4 * 1000);
    if (_0x4f8e21.samples.length > 600) _0x4f8e21.samples.shift();
    _0x67fadd(_0x1e44ca, _0x14dae4);
    _0x4bb248.setHover(!!_0x55cf5c.hit && _0x55cf5c.hit !== "none", _0x14dae4);
    _0x32256d.render(_0xb35ef1, _0xae7062);
    if (_0x1e44ca - _0x4f8e21.at > 10) {
      const _0x38a3c0 = _0x4f8e21.samples.slice().sort((a, b) => a - b);
      const _0x5e65b9 = _0x38a3c0.length ? _0x38a3c0[Math.floor(_0x38a3c0.length * 0.95)] : 0;
      const _0x2e79aa = _0x32256d.info && _0x32256d.info.render ? {
        calls: _0x32256d.info.render.calls,
        triangles: _0x32256d.info.render.triangles,
        points: _0x32256d.info.render.points,
        lines: _0x32256d.info.render.lines
      } : null;
      window.PuddingLog?.metric("frame_summary", {
        elapsedSec: +( _0x1e44ca - _0x4f8e21.at).toFixed(2),
        frames: _0x4f8e21.frames,
        fps: +(_0x4f8e21.frames / (_0x1e44ca - _0x4f8e21.at)).toFixed(2),
        frameP95Ms: +_0x5e65b9.toFixed(2),
        scheduler: _0x48e4cb,
        busy: !!_0x35e425,
        deepSleep: _0x2c3a7b,
        asleep: !!_0x55cf5c.asleep,
        sleep: +(_0x55cf5c.sleep || 0).toFixed(3),
        pose: _0x55cf5c.sleepPose || null,
        hit: _0x55cf5c.hit || "none",
        ticks: _0x55cf5c.ticks || 0,
        logStats: window.PuddingLog?.stats?.() || null,
        renderer: _0x2e79aa
      });
      _0x4f8e21.at = _0x1e44ca;
      _0x4f8e21.frames = 0;
      _0x4f8e21.samples = [];
    }
    if (_0x55cf5c.rec) {
      _0x2b6818(_0x1e44ca);
    }
    if (_0x55cf5c.cursor) {
      const _0x28ce9b = _0x4ba8f5(_0x55cf5c.cursor.x, _0x55cf5c.cursor.y);
      if (_0x28ce9b !== _0x55cf5c.hit) {
        _0x55cf5c.hit = _0x28ce9b;
        _0x56f3a9({
          hit: _0x28ce9b
        });
      }
    }
  }
  const _0x3f097f = {
    annoy: () => window.cat.annoyNow(),
    curious: () => window.cat.curiousNow(3),
    push: _0x4ee750 => {
      _0x5f2ea8(_0x4ee750);
      _0x55cf5c.cupFall = null;
      _0x55cf5c.cupBackAt = 0;
      _0x55cf5c.cupV = 0;
      _0x38717b.group.position.copy(_0x38717b.home);
      _0x38717b.group.rotation.set(0, 0, 0);
      _0x2a97ed.cup = true;
      _0x347109("push", _0x4ee750);
    },
    board: _0x4ca6b7 => {
      _0x55cf5c.lieAt = _0x3c393c.lie.x < 0.05 ? "board" : _0x55cf5c.lieAt;
      window.cat.sleepNow();
      _0x55cf5c.sleepPose = "board";
    },
    yawn: _0x11e483 => {
      _0x55cf5c.yawnAt = _0x11e483;
    },
    nag: _0x2197a2 => {
      _0x5f2ea8(_0x2197a2);
      _0x55cf5c.workStart = Date.now() - TUNING.breakAfter * 60000 - 1000;
      _0x55cf5c.lastInputWall = Date.now();
    },
    nudge: _0x5005ef => {
      _0x5f2ea8(_0x5005ef);
      _0x347109("nudge", _0x5005ef);
    },
    knead: _0x45ab1e => {
      _0x5f2ea8(_0x45ab1e);
      window.cat.pet(true, 180);
      _0x55cf5c.petStart = _0x45ab1e - TUNING.purrAfter - 1;
      setTimeout(() => window.cat.pet(false), 5000);
    }
  };
  window.cat = {
    key(_0x39e20e, _0xd0fdca) {
      _0x26b67c(_0x39e20e, _0xd0fdca);
    },
    mouseMove(_0x86d0ac, _0x5bae40) {
      if (_0x2a97ed.mouseCat === false) {
        return;
      }
      const _0x1be60e = _0x3f0a78();
      if (Math.abs(_0x86d0ac) + Math.abs(_0x5bae40) < 0.5) {
        return;
      }
      _0x55cf5c.lastMouse = _0x1be60e;
      _0x55cf5c.moves.push([_0x1be60e, Math.hypot(_0x86d0ac, _0x5bae40)]);
      const _0x383a78 = _0x2a97ed.mouseMirror ? -1 : 1;
      _0x150b3a.kick.x = _0x3d9992(_0x150b3a.kick.x + _0x383a78 * _0x86d0ac * 0.004, -0.16, 0.16);
      _0x150b3a.kick.z = _0x3d9992(_0x150b3a.kick.z + _0x383a78 * _0x5bae40 * 0.004, -0.12, 0.12);
      _0xd59d8("mouse");
      _0x5f2ea8(_0x1be60e);
    },
    mouseButton(_0x304ff9, _0xcb2af0 = "left") {
      if (_0x2a97ed.mouseCat === false) {
        return;
      }
      const _0x1714aa = _0x3f0a78();
      if (!(_0xcb2af0 in _0x55cf5c.buttons)) {
        _0xcb2af0 = "other";
      }
      _0x55cf5c.buttons[_0xcb2af0] = !!_0x304ff9 && _0x2a97ed.role !== "keys";
      _0x55cf5c.mouseDown = _0x55cf5c.buttons.left || _0x55cf5c.buttons.right || _0x55cf5c.buttons.other;
      _0x55cf5c.lastMouse = _0x1714aa;
      if (_0x55cf5c.buttons[_0xcb2af0]) {
        _0x150b3a.click(_0xcb2af0);
      }
      if (_0x304ff9) {
        _0xd59d8("mouse");
      }
      _0x5f2ea8(_0x1714aa);
    },
    mouseWheel(_0x8262c1) {
      if (_0x2a97ed.mouseCat === false) {
        return;
      }
      const _0x547058 = _0x3f0a78();
      if (!Number.isFinite(_0x8262c1) || !_0x8262c1) {
        return;
      }
      _0x55cf5c.lastMouse = _0x547058;
      if (_0x2a97ed.role !== "keys") {
        _0x150b3a.roll(_0x8262c1);
      }
      _0xd59d8("mouse");
      _0x5f2ea8(_0x547058);
    },
    cursor(_0x2372b6, _0x15c241) {
      if (!_0x55cf5c.cursor || Math.abs(_0x55cf5c.cursor.x - _0x2372b6) + Math.abs(_0x55cf5c.cursor.y - _0x15c241) > 3) {
        _0x55cf5c.cursorSeen = _0x3f0a78();
      }
      _0x55cf5c.cursor = {
        x: _0x2372b6,
        y: _0x15c241
      };
      _0x55cf5c.busyUntil = Math.max(_0x55cf5c.busyUntil, _0x3f0a78() + 0.6);
    },
    pet(_0x3c2a2f, _0x187015) {
      const _0x27096b = _0x3f0a78();
      const _0x999924 = _0x3c2a2f && !_0x55cf5c.petting;
      _0x55cf5c.petting = _0x3c2a2f;
      _0x55cf5c.petStart = _0x3c2a2f ? _0x55cf5c.petStart < 0 ? _0x27096b : _0x55cf5c.petStart : -1;
      if (!_0x3c2a2f) {
        return;
      }
      _0x55cf5c.petUntil = _0x27096b + 0.9;
      const _0x1a595b = _0x403cd3(_0x4bb248.head.getWorldPosition(_0x285ef6), _0x1cdb26());
      _0x55cf5c.petX = (_0x187015 - _0x1a595b.x) / 120;
      if (!_0x999924) {
        _0x5f2ea8(_0x27096b);
        return;
      }
      _0x290165.add("pets");
      _0xd59d8("pet");
      if (_0x27096b - _0x55cf5c.lastPetDown < 0.45) {
        _0x55cf5c.blinkAskAt = _0x27096b + 1;
      }
      _0x55cf5c.lastPetDown = _0x27096b;
      if (_0x55cf5c.nag) {
        _0x4176d5("snooze", _0x27096b);
      }
      _0x5f2ea8(_0x27096b);
    },
    options(_0x3cc9fa) {
      const _0x2f1d4a = !!_0x2a97ed.altActive;
      Object.assign(_0x2a97ed, _0x3cc9fa);
      // PUDDING-FORK[F017] Alt 接管成功时复用现有手绘气泡提示，保持与猫的对话风格一致。
      if (_0x2a97ed.altActive && !_0x2f1d4a) {
        _0x415a02("Alt 接管中，可拖动", 3.2);
      }
      // PUDDING-FORK[F018] 切换键盘配列后重建键帽。
      if (_0x3cc9fa.keyboardLayout && _0x2460b2.setLayout) {
        _0x2460b2.setLayout(String(_0x3cc9fa.keyboardLayout));
      }
      // PUDDING-FORK[F019] 键盘跟随两脚中点；关掉猫抓鼠标时清空鼠标交互状态。
      if (_0x2460b2.setBoardShift) {
        _0x2460b2.setBoardShift(_0x2a97ed.boardShift, _0x2a97ed.mouseCat !== false);
      }
      if (_0x2460b2.setOutline) {
        _0x2460b2.setOutline(_0x2a97ed.boardOutline);
      }
      if (_0x2a97ed.mouseCat === false) {
        _0x55cf5c.mouseDown = false;
        _0x55cf5c.buttons.left = false;
        _0x55cf5c.buttons.right = false;
        _0x55cf5c.buttons.other = false;
        _0x150b3a.kick.set(0, 0, 0);
      }
      if (_0x3cc9fa.tune) {
        for (const _0x453f18 of TUNING_SCHEMA) {
          for (const _0x278914 of _0x453f18.items) {
            TUNING[_0x278914.key] = _0x278914.key in _0x3cc9fa.tune ? _0x3cc9fa.tune[_0x278914.key] : _0x278914.def;
          }
        }
      }
      _0x4bb248.setLook(Object.fromEntries(Object.entries(_0x3cc9fa).filter(([_0x2119d8]) => _0x2119d8 in _0x4bb248.look)));
      _0x4bb248.setHoverOptions(_0x3cc9fa);
      _0x2460b2.group.visible = _0x2a97ed.role !== "mouse";
      _0x150b3a.setVisible(_0x2a97ed.role !== "keys" && _0x2a97ed.mouseCat !== false);
      _0x290165.setPersist(_0x2a97ed.persist);
      _0x45bf4e();
      _0x55cf5c.busyUntil = _0x3f0a78() + 1;
    },
    memory(_0x47f37b) {
      const _0x3838a2 = _0x290165.load(_0x47f37b);
      const _0x21533c = Date.now() - _0x3838a2.lastSeen;
      if (_0x21533c > 172800000) {
        _0x55cf5c.sulkUntil = _0x3f0a78() + 40;
        _0x55cf5c.sulkPet = 0;
        setTimeout(() => _0x415a02("哼", 2), 1200);
      } else if (_0x21533c > 10800000) {
        _0x55cf5c.greetPending = true;
      } else if (!_0x47f37b) {
        setTimeout(() => _0x415a02("想给我换毛色？右键我呀", 5), 4000);
      }
      _0x45bf4e();
    },
    saveMemory() {
      _0x290165.tick(true);
    },
    portrait() {
      _0x32256d.render(_0xb35ef1, _0xae7062);
      _0x56f3a9({
        portrait: _0x32256d.domElement.toDataURL("image/png")
      });
    },
    record(_0x592ff8 = 3) {
      if (_0x55cf5c.rec) {
        return;
      }
      const _0xb461aa = Math.round(window.innerWidth);
      const _0x3f3bc3 = Math.round(window.innerHeight);
      const _0x45535b = document.createElement("canvas");
      _0x45535b.width = _0xb461aa;
      _0x45535b.height = _0x3f3bc3;
      _0x55cf5c.rec = {
        until: _0x3f0a78() + _0x592ff8,
        frames: [],
        last: -1,
        w: _0xb461aa,
        h: _0x3f3bc3,
        ctx: _0x45535b.getContext("2d", {
          willReadFrequently: true
        })
      };
      _0x55cf5c.busyUntil = _0x3f0a78() + _0x592ff8 + 1;
    },
    test(_0x2ea3bd) {
      const _0x248597 = _0x3f097f[_0x2ea3bd];
      if (_0x248597) {
        _0x248597(_0x3f0a78());
        _0x55cf5c.busyUntil = _0x3f0a78() + 3;
      }
    },
    sleepNow() {
      _0x55cf5c.asleep = true;
      _0x55cf5c.lastInput = _0x3f0a78() - _0x2a97ed.sleepAfter;
    },
    annoyNow() {
      _0x372fdc(1, _0x3f0a78(), true);
      _0x55cf5c.busyUntil = _0x3f0a78() + 3;
    },
    curiousNow(_0x2a50ee = 3) {
      const _0x20e8e2 = _0x3f0a78();
      _0x55cf5c.curiousUntil = _0x20e8e2 + _0x2a50ee;
      _0x55cf5c.busyUntil = _0x20e8e2 + _0x2a50ee + 1;
      _0x5f2ea8(_0x20e8e2);
    },
    reset() {
      _0x55cf5c.mouseDown = false;
      _0x55cf5c.buttons = {
        left: false,
        right: false,
        other: false
      };
      _0x55cf5c.lastMouse = -100;
      _0x55cf5c.lastKey = -100;
      _0x55cf5c.petting = false;
      _0x55cf5c.petUntil = 0;
      _0x55cf5c.asleep = false;
      _0x55cf5c.sleep = 0;
      _0x55cf5c.lastInput = _0x3f0a78();
      _0x55cf5c.busyUntil = _0x3f0a78() + 2;
      _0x55cf5c.strokes = [];
      _0x55cf5c.excite = 0;
      _0x55cf5c.act = null;
      _0x55cf5c.nextAct = _0x3f0a78() + 4;
      _0x55cf5c.annoy = 0;
      _0x55cf5c.cross = false;
      _0x55cf5c.petStart = -1;
      _0x55cf5c.thumpLift = 0;
      _0x55cf5c.moves = [];
      _0x55cf5c.mouseSpeed = 0;
      _0x55cf5c.curiousUntil = -100;
      _0x55cf5c.scene = null;
      _0x55cf5c.yawn = null;
      _0x55cf5c.yawnAt = 0;
      _0x55cf5c.stretchUntil = 0;
      _0x55cf5c.sleepPose = "loaf";
      _0x55cf5c.purr = 0;
      _0x55cf5c.blinkAskAt = 0;
      _0x55cf5c.nag = null;
      _0x55cf5c.sulkUntil = 0;
      _0x55cf5c.cupFall = null;
      _0x55cf5c.cupBackAt = 0;
      _0x55cf5c.cupV = 0;
      _0x55cf5c.workStart = Date.now();
      _0x55cf5c.keysQuietSince = _0x3f0a78();
      if (_0x55cf5c.clip) {
        _0xb35ef1.remove(_0x55cf5c.clip.sprite);
        _0x55cf5c.clip = null;
      }
      if (_0x7e19e3) {
        _0xb35ef1.remove(_0x7e19e3.sprite);
        _0x7e19e3 = null;
      }
      _0x38717b.group.position.copy(_0x38717b.home);
      _0x38717b.group.rotation.set(0, 0, 0);
      _0x3c393c.cross.set(0);
      _0x3c393c.desk.set(0);
      _0x3c393c.curious.set(0);
      _0x3c393c.lie.set(0);
      _0x3c393c.tailLie.set(0);
      _0x55cf5c.stop = null;
      _0x55cf5c.play = null;
      _0x55cf5c.nextPlay = 0;
      _0x3c393c.melt.set(0);
      _0x3c393c.doze.set(0);
      _0x55cf5c.lying = null;
      _0x55cf5c.dream = null;
      _0x3c393c.purr.set(0);
      _0x3c393c.flinch.set(0);
      for (const _0x545101 of [..._0x578727, ..._0x50a94d, ..._0x4045ab]) {
        _0xb35ef1.remove(_0x545101.sprite);
      }
      _0x578727.length = 0;
      _0x50a94d.length = 0;
      _0x4045ab.length = 0;
      _0x2460b2.releaseAll();
      for (const _0x1cdb40 of ["shift", "hunch", "squash", "yaw", "roll", "gazeX", "gazeY", "ears", "hunt"]) {
        _0x3c393c[_0x1cdb40].set(0);
      }
      _0x3c393c.pitch.set(-0.28);
      for (const _0x3cb767 of Object.values(_0x364911)) {
        _0x3cb767.key = null;
        _0x3cb767.down = false;
        _0x3cb767.t0 = -100;
        _0x3cb767.held = [];
      }
      Object.assign(_0x44677b, {
        key: null,
        t0: -100,
        down: false,
        landAt: -100,
        reach: 0,
        hover: 0.12
      });
    },
    hitTest: _0x4ba8f5,
    state: _0x55cf5c
  };
  function _0x45bf4e() {
    const _0x5b7f9d = _0x2a97ed.outfit && _0x2a97ed.outfit !== "none" ? _0x2a97ed.outfit : _0x2a97ed.festival && _0x2a97ed.outfit !== "none" ? _0x290165.festival() : null;
    if (_0x4bb248.outfit.kind !== _0x5b7f9d) {
      _0x4bb248.setOutfit(_0x5b7f9d);
    }
  }
  setInterval(_0x45bf4e, 60000);
  if (K.dev) {
    window.cat.freeze = () => {
      _0x449479 = performance.now() / 1000;
      _0x4bb087 = _0x449479;
    };
    window.cat.step = _0x41f785 => {
      for (let _0x3e1b1f = 0; _0x3e1b1f < Math.round(_0x41f785 * 60); _0x3e1b1f++) {
        _0x449479 += 1 / 60;
        _0x67fadd(_0x449479, 1 / 60);
        _0x4bb087 = _0x449479;
        if (_0x55cf5c.rec) {
          _0x32256d.render(_0xb35ef1, _0xae7062);
          _0x2b6818(_0x449479);
        }
      }
      _0x32256d.render(_0xb35ef1, _0xae7062);
      if (_0x55cf5c.cursor) {
        _0x55cf5c.hit = _0x4ba8f5(_0x55cf5c.cursor.x, _0x55cf5c.cursor.y);
      }
      return 1;
    };
  }
  if (K.dev) {
    window.addEventListener("keydown", _0x2f7df7 => {
      if (!_0x2f7df7.repeat) {
        _0x26b67c(_0x2f7df7.code, true);
      }
    });
    window.addEventListener("keyup", _0x5c6b50 => _0x26b67c(_0x5c6b50.code, false));
  }
  if (K.devPointer) {
    window.addEventListener("mousemove", _0x41d172 => {
      window.cat.cursor(_0x41d172.clientX, _0x41d172.clientY);
      window.cat.mouseMove(_0x41d172.movementX, _0x41d172.movementY);
    });
    const _0x195f06 = ["left", "other", "right"];
    window.addEventListener("mousedown", _0x16af2e => _0x4ba8f5(_0x16af2e.clientX, _0x16af2e.clientY) === "pet" ? window.cat.pet(true, _0x16af2e.clientX) : window.cat.mouseButton(true, _0x195f06[_0x16af2e.button] || "other"));
    window.addEventListener("mouseup", _0x3d5763 => {
      window.cat.pet(false);
      window.cat.mouseButton(false, _0x195f06[_0x3d5763.button] || "other");
    });
    window.addEventListener("wheel", _0x1ea93f => window.cat.mouseWheel(-_0x1ea93f.deltaY / 100), {
      passive: true
    });
  }
  _0x2288ec();
})();