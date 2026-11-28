'use strict';

(() => {
  const {
    W: _0x5e34be,
    D: _0x122014,
    H: _0x3376d5,
    CAP_H: _0x1e56df
  } = K.keyboard.size;
  const _0xf25b82 = "#1d1d1b";
  const _0x4447e0 = (_0x1b8331, _0x195c5e) => "#" + new THREE.Color(_0x1b8331).lerp(new THREE.Color("#000000"), _0x195c5e).getHexString();
  const _0x33217e = _0x5cb20c => _0x5cb20c.map(_0x3045a5 => _0x4447e0(_0x3045a5, 0.08 + (1 - new THREE.Color(_0x3045a5).getHSL({}).l) * 0.1));
  const _0x46901b = ({
    tops: _0x1fc147,
    case: _0x33d546,
    plate: _0x3763b8,
    hit: _0x51fded,
    mouse: _0x49f0e7,
    wheel: _0x1218c3,
    cup: _0x2833f9
  }) => ({
    tops: _0x1fc147,
    sides: _0x33217e(_0x1fc147),
    case: _0x33d546,
    plate: _0x3763b8,
    hit: _0x51fded,
    mouse: {
      body: _0x49f0e7,
      lit: "#" + new THREE.Color(_0x49f0e7).lerp(new THREE.Color(_0x51fded), 0.55).getHexString(),
      wheel: _0x1218c3,
      hit: _0x51fded
    },
    cup: _0x2833f9
  });
  K.boardThemes = {
    paw: _0x46901b({
      tops: ["#fbf7ef", "#efdccb", "#f8cfd7"],
      case: "#b98b6e",
      plate: "#c39a7f",
      hit: "#f49ab0",
      mouse: "#fbf7ef",
      wheel: "#f49ab0",
      cup: {
        mug: "#f8cfd7",
        coffee: "#b98b6e",
        crema: "#e8d3bd"
      }
    }),
    strawberry: _0x46901b({
      tops: ["#fffaf5", "#f9d3dc", "#fbe3e8"],
      case: "#f19bb0",
      plate: "#f4adbe",
      hit: "#ff7f95",
      mouse: "#fffaf5",
      wheel: "#e5484d",
      cup: {
        mug: "#f9d3dc",
        coffee: "#f6b3c2",
        crema: "#fde3ea",
        print: false
      }
    }),
    fish: _0x46901b({
      tops: ["#f7fbfd", "#cfe6f3", "#5aa9d6"],
      case: "#2f5d8a",
      plate: "#386796",
      hit: "#7fd3f0",
      mouse: "#f7fbfd",
      wheel: "#5aa9d6",
      cup: {
        mug: "#5aa9d6",
        coffee: "#c8a27a",
        crema: "#f5efe6",
        print: false
      }
    }),
    matcha: _0x46901b({
      tops: ["#f7f3e6", "#b9d39a", "#f4b6c2"],
      case: "#4f6b3a",
      plate: "#587643",
      hit: "#a9d66f",
      mouse: "#f7f3e6",
      wheel: "#8fb56a",
      cup: {
        mug: "#4f6b3a",
        coffee: "#a9c47f",
        crema: "#e6efd3",
        print: false
      }
    })
  };
  const _0x87e369 = new THREE.SphereGeometry(1, 20, 14);
  function _0x2b16a5(_0x18e30e, _0x3847e2, [_0x294e7b, _0xa227a9, _0x365735], [_0x3c38b1, _0x4c8f75, _0x4b084e], _0x5a04ca = 0.004, _0x189b54 = _0x87e369) {
    const _0x586013 = new THREE.Mesh(_0x189b54, K.flat(_0x3847e2));
    const _0x330942 = new THREE.Mesh(_0x189b54, K.back(_0x4447e0(_0x3847e2, 0.45)));
    _0x586013.position.set(_0x294e7b, _0xa227a9, _0x365735);
    _0x330942.position.set(_0x294e7b, _0xa227a9, _0x365735);
    _0x586013.scale.set(_0x3c38b1, _0x4c8f75, _0x4b084e);
    _0x330942.scale.set(_0x3c38b1 + _0x5a04ca, _0x4c8f75 + _0x5a04ca, _0x4b084e + _0x5a04ca);
    _0x18e30e.add(_0x330942, _0x586013);
    return [_0x330942, _0x586013];
  }
  const _0x5097fc = new THREE.CircleGeometry(1, 20);
  function _0x5c252f(_0x4012ae, _0x23c34b, _0x3f2bf1, _0x10a7b2, _0x3b395e, _0x3770c0, _0x52b029 = _0x3770c0) {
    const _0x5a8a9e = new THREE.Mesh(_0x5097fc, K.flat(_0x23c34b));
    _0x5a8a9e.position.set(_0x3f2bf1, _0x10a7b2, _0x3b395e);
    _0x5a8a9e.scale.set(_0x3770c0, _0x52b029, 1);
    _0x4012ae.add(_0x5a8a9e);
    return _0x5a8a9e;
  }
  const _0x184ced = _0x122014 / 2 + 0.002;
  const _0x29a11e = _0x3376d5 * 0.5;
  const _0x4a58c9 = _0x1e56df;
  const _0x1a3195 = {
    paw(_0x3e5b32) {
      _0x2b16a5(_0x3e5b32, "#ee8aa5", [0, _0x4a58c9 + 0.008, 0.012], [0.03, 0.016, 0.024]);
      for (const [_0x43280d, _0x514265] of [[-0.031, -0.016], [0, -0.031], [0.031, -0.016]]) {
        _0x2b16a5(_0x3e5b32, "#ee8aa5", [_0x43280d, _0x4a58c9 + 0.008, _0x514265], [0.013, 0.013, 0.013], 0.003);
      }
    },
    strawberry(_0xd0719b) {
      const _0x1a1ae2 = new THREE.SphereGeometry(1, 20, 14);
      const _0x294ecf = _0x1a1ae2.attributes.position;
      for (let _0x4e9d62 = 0; _0x4e9d62 < _0x294ecf.count; _0x4e9d62++) {
        const _0x37f447 = _0x294ecf.getY(_0x4e9d62);
        const _0x5076b5 = _0x37f447 < 0 ? 1 + _0x37f447 * 0.55 : 1;
        _0x294ecf.setXYZ(_0x4e9d62, _0x294ecf.getX(_0x4e9d62) * _0x5076b5, _0x37f447 * (_0x37f447 < 0 ? 1.25 : 1), _0x294ecf.getZ(_0x4e9d62) * _0x5076b5);
      }
      const _0x4fbae4 = 0.042;
      const _0x53127d = 0.036;
      const _0x22b56b = _0x4a58c9 + 0.034;
      _0x2b16a5(_0xd0719b, "#e5484d", [0, _0x22b56b, 0], [_0x4fbae4, _0x53127d, _0x4fbae4], 0.005, _0x1a1ae2);
      for (const [_0x3a2509, _0x36dbce] of [[-0.6, 0.35], [0, 0.4], [0.6, 0.35], [-0.35, -0.15], [0.35, -0.15], [0, -0.5]]) {
        const _0x6c1beb = _0x36dbce < 0 ? 1 + Math.sin(_0x36dbce) * 0.55 : 1;
        const _0x1f97db = _0x53127d * Math.sin(_0x36dbce) * (_0x36dbce < 0 ? 1.25 : 1);
        const _0x2a2a2d = _0x5c252f(_0xd0719b, "#ffe08a", _0x4fbae4 * _0x6c1beb * Math.sin(_0x3a2509) * Math.cos(_0x36dbce) * 1.02, _0x22b56b + _0x1f97db, _0x4fbae4 * _0x6c1beb * Math.cos(_0x3a2509) * Math.cos(_0x36dbce) * 1.02, 0.0045, 0.006);
        _0x2a2a2d.renderOrder = 1;
      }
      for (let _0x4a3c0f = 0; _0x4a3c0f < 5; _0x4a3c0f++) {
        const _0x5ab3c4 = _0x4a3c0f / 5 * Math.PI * 2;
        for (const _0x537f8d of _0x2b16a5(_0xd0719b, "#5fae4e", [Math.cos(_0x5ab3c4) * 0.017, _0x4a58c9 + 0.07, Math.sin(_0x5ab3c4) * 0.017], [0.016, 0.006, 0.009])) {
          _0x537f8d.rotation.y = -_0x5ab3c4;
        }
      }
      _0x2b16a5(_0xd0719b, "#4c8f3e", [0, _0x4a58c9 + 0.078, 0], [0.005, 0.01, 0.005], 0.003);
    },
    fish(_0x594454) {
      _0x2b16a5(_0x594454, "#f0a050", [0.008, _0x4a58c9 + 0.026, 0], [0.042, 0.022, 0.012], 0.005);
      const _0x2534dc = new THREE.Shape();
      _0x2534dc.moveTo(0, 0);
      _0x2534dc.lineTo(-0.032, 0.022);
      _0x2534dc.quadraticCurveTo(-0.024, 0, -0.032, -0.022);
      _0x2534dc.lineTo(0, 0);
      const _0x2435ad = new THREE.ShapeGeometry(_0x2534dc);
      const _0x3091d1 = new THREE.Mesh(_0x2435ad, new THREE.MeshBasicMaterial({
        color: "#f0a050",
        side: THREE.DoubleSide
      }));
      const _0x307bec = new THREE.Mesh(_0x2435ad, new THREE.MeshBasicMaterial({
        color: _0x4447e0("#f0a050", 0.45),
        side: THREE.DoubleSide
      }));
      _0x3091d1.position.set(0.046, _0x4a58c9 + 0.026, 0);
      _0x3091d1.scale.set(-1, 1, 1);
      _0x307bec.position.set(0.044, _0x4a58c9 + 0.026, -0.002);
      _0x307bec.scale.set(-1.2, 1.25, 1);
      _0x594454.add(_0x307bec, _0x3091d1);
      const _0x175f99 = _0x5c252f(_0x594454, _0xf25b82, -0.026, _0x4a58c9 + 0.03, 0.0125, 0.0055);
      _0x175f99.renderOrder = 1;
      const _0x3de7a8 = _0x5c252f(_0x594454, "#ffffff", -0.027, _0x4a58c9 + 0.032, 0.0128, 0.002);
      _0x3de7a8.renderOrder = 2;
    },
    matcha(_0x4e9417) {
      const _0x490b57 = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.15, 6).rotateZ(Math.PI / 2), K.flat("#d9b77a"));
      _0x490b57.position.set(0, _0x4a58c9 + 0.022, 0);
      _0x4e9417.add(_0x490b57);
      ["#9cc97a", "#fbf8ee", "#f4a7b9"].forEach((_0x37fdc2, _0x290531) => _0x2b16a5(_0x4e9417, _0x37fdc2, [(_0x290531 - 1) * 0.04, _0x4a58c9 + 0.022, 0], [0.021, 0.02, 0.021], 0.006));
    }
  };
  const _0x2af926 = {
    paw(_0x51d031) {
      for (let _0x42892d = 0; _0x42892d < 8; _0x42892d++) {
        const _0xd903c9 = -_0x5e34be / 2 + 0.17 + _0x42892d * (_0x5e34be - 0.34) / 7;
        const _0x5eaf43 = "#f8f1e4";
        _0x5c252f(_0x51d031, _0x5eaf43, _0xd903c9, _0x29a11e - 0.012, _0x184ced, 0.017, 0.014);
        for (const [_0x4df906, _0x1a4aff] of [[-0.018, 0.012], [0, 0.02], [0.018, 0.012]]) {
          _0x5c252f(_0x51d031, _0x5eaf43, _0xd903c9 + _0x4df906, _0x29a11e - 0.012 + _0x1a4aff, _0x184ced, 0.007, 0.008);
        }
      }
    },
    strawberry(_0xb7d46c) {
      for (let _0x7c827a = 0; _0x7c827a < 18; _0x7c827a++) {
        _0x5c252f(_0xb7d46c, "#fffaf5", -_0x5e34be / 2 + 0.1 + _0x7c827a * (_0x5e34be - 0.2) / 17, _0x7c827a % 2 ? _0x29a11e + 0.022 : _0x29a11e - 0.022, _0x184ced, 0.012);
      }
    },
    fish(_0xb2c532) {
      const _0x4ddec1 = new K.TaperTube(80, 4, K.flat("#f2f8fc"), 0);
      _0x4ddec1.update((_0x463f5a, _0x5cf660) => _0x5cf660.set(K.mix(-_0x5e34be / 2 + 0.08, _0x5e34be / 2 - 0.08, _0x463f5a), _0x29a11e + Math.sin(_0x463f5a * Math.PI * 14) * 0.016, _0x184ced), () => 0.008);
      _0xb2c532.add(_0x4ddec1.mesh);
    },
    matcha(_0x4321b2) {
      for (let _0x84bdf1 = 0; _0x84bdf1 < 7; _0x84bdf1++) {
        const _0x226774 = -_0x5e34be / 2 + 0.22 + _0x84bdf1 * (_0x5e34be - 0.44) / 6;
        ["#9cc97a", "#fbf8ee", "#f4a7b9"].forEach((_0x1b244d, _0x53a467) => _0x5c252f(_0x4321b2, _0x1b244d, _0x226774 + (_0x53a467 - 1) * 0.032, _0x29a11e, _0x184ced, 0.013));
      }
    }
  };
  function _0x2e8c52(_0x565e4b, _0x40f805, _0x288ce2, _0x3d07a7, _0x53500c, _0x491cb1, _0x36749f = _0x491cb1, _0x194adc = 0.006, _0x1f7099 = 1, _0x51e76c = 0) {
    const _0x58aaff = new THREE.Mesh(_0x40f805, K.flat(_0x4447e0(_0x288ce2, 0.45)));
    const _0x4893a5 = new THREE.Mesh(_0x40f805, K.flat(_0x288ce2));
    _0x58aaff.position.set(_0x3d07a7, _0x53500c, -0.0005);
    _0x4893a5.position.set(_0x3d07a7, _0x53500c, 0);
    _0x58aaff.scale.set(_0x491cb1 + _0x194adc, _0x36749f + _0x194adc, 1);
    _0x4893a5.scale.set(_0x491cb1, _0x36749f, 1);
    _0x58aaff.rotation.z = _0x4893a5.rotation.z = _0x51e76c;
    _0x58aaff.renderOrder = _0x1f7099;
    _0x4893a5.renderOrder = _0x1f7099 + 1;
    _0x565e4b.add(_0x58aaff, _0x4893a5);
    return _0x4893a5;
  }
  const _0x1adeed = _0x5188ac => {
    const _0x2d448c = new THREE.Shape();
    _0x5188ac(_0x2d448c);
    return new THREE.ShapeGeometry(_0x2d448c, 12);
  };
  const _0x308433 = _0x1adeed(_0x52dca6 => {
    _0x52dca6.moveTo(0, -1);
    _0x52dca6.quadraticCurveTo(0.95, -0.35, 0.8, 0.45);
    _0x52dca6.quadraticCurveTo(0.6, 0.85, 0, 0.7);
    _0x52dca6.quadraticCurveTo(-0.6, 0.85, -0.8, 0.45);
    _0x52dca6.quadraticCurveTo(-0.95, -0.35, 0, -1);
  });
  const _0x1cdbe2 = _0x1adeed(_0x248701 => {
    _0x248701.moveTo(-1, 0);
    _0x248701.lineTo(-0.18, 0.92);
    _0x248701.quadraticCurveTo(0, 1.1, 0.18, 0.92);
    _0x248701.lineTo(1, 0);
    _0x248701.lineTo(-1, 0);
  });
  const _0x271f9c = _0x1adeed(_0x124265 => {
    _0x124265.moveTo(0, 0);
    _0x124265.lineTo(1, 0.8);
    _0x124265.quadraticCurveTo(0.7, 0, 1, -0.8);
    _0x124265.lineTo(0, 0);
  });
  const _0x4ecae1 = {
    paw(_0x5a3da8, _0x3609fc, _0x44e3d2) {
      _0x2e8c52(_0x5a3da8, _0x5097fc, "#ee8aa5", 0, _0x3609fc * -0.4, _0x3609fc * 0.9, _0x3609fc * 0.75, _0x3609fc * 0.15, _0x44e3d2);
      for (const [_0xca7efa, _0x26fa59] of [[-0.95, 0.6], [0, 1], [0.95, 0.6]]) {
        _0x2e8c52(_0x5a3da8, _0x5097fc, "#ee8aa5", _0xca7efa * _0x3609fc, _0x26fa59 * _0x3609fc, _0x3609fc * 0.36, _0x3609fc * 0.42, _0x3609fc * 0.15, _0x44e3d2);
      }
    },
    strawberry(_0x31fe67, _0x1d15e2, _0x2c94dd) {
      _0x2e8c52(_0x31fe67, _0x308433, "#e5484d", 0, _0x1d15e2 * -0.1, _0x1d15e2, _0x1d15e2, _0x1d15e2 * 0.14, _0x2c94dd);
      for (const [_0x346ea4, _0x59d789] of [[-0.4, 0.15], [0.05, 0.3], [0.45, 0.12], [-0.2, -0.3], [0.25, -0.35], [0, -0.7]]) {
        const _0x52a122 = _0x5c252f(_0x31fe67, "#ffe08a", _0x346ea4 * _0x1d15e2, _0x59d789 * _0x1d15e2 - _0x1d15e2 * 0.1, 0.0002, _0x1d15e2 * 0.07, _0x1d15e2 * 0.1);
        _0x52a122.renderOrder = _0x2c94dd + 2;
      }
      for (const _0x3b4b46 of [-0.9, -0.3, 0.3, 0.9]) {
        _0x2e8c52(_0x31fe67, _0x5097fc, "#5fae4e", Math.sin(_0x3b4b46) * 0.38 * _0x1d15e2, _0x1d15e2 * 0.62, _0x1d15e2 * 0.28, _0x1d15e2 * 0.12, _0x1d15e2 * 0.1, _0x2c94dd + 3, _0x3b4b46 * 0.8);
      }
    },
    fish(_0x3bbeaa, _0x2bdfa4, _0x41c0e6) {
      _0x2e8c52(_0x3bbeaa, _0x271f9c, "#f0a050", _0x2bdfa4 * 0.75, 0, _0x2bdfa4 * 0.6, _0x2bdfa4 * 0.6, _0x2bdfa4 * 0.14, _0x41c0e6);
      _0x2e8c52(_0x3bbeaa, _0x5097fc, "#f0a050", 0, 0, _0x2bdfa4, _0x2bdfa4 * 0.58, _0x2bdfa4 * 0.14, _0x41c0e6 + 2);
      _0x5c252f(_0x3bbeaa, _0xf25b82, _0x2bdfa4 * -0.55, _0x2bdfa4 * 0.1, 0.0002, _0x2bdfa4 * 0.13).renderOrder = _0x41c0e6 + 4;
      _0x5c252f(_0x3bbeaa, "#ffffff", _0x2bdfa4 * -0.58, _0x2bdfa4 * 0.14, 0.0004, _0x2bdfa4 * 0.05).renderOrder = _0x41c0e6 + 5;
    },
    matcha(_0x48ddc4, _0x1d904e, _0x33ff31) {
      const _0x6f59e8 = new THREE.Mesh(new THREE.PlaneGeometry(_0x1d904e * 2.9, _0x1d904e * 0.12), K.flat("#c9a466"));
      _0x6f59e8.rotation.z = 0.7;
      _0x6f59e8.position.z = -0.001;
      _0x6f59e8.renderOrder = _0x33ff31;
      _0x48ddc4.add(_0x6f59e8);
      ["#9cc97a", "#fbf8ee", "#f4a7b9"].forEach((_0x346a4c, _0x53deb9) => _0x2e8c52(_0x48ddc4, _0x5097fc, _0x346a4c, (_0x53deb9 - 1) * 0.72 * _0x1d904e, (_0x53deb9 - 1) * 0.6 * _0x1d904e, _0x1d904e * 0.48, _0x1d904e * 0.48, _0x1d904e * 0.12, _0x33ff31 + 1 + _0x53deb9 * 2));
    }
  };
  const {
    R: _0x517bff,
    H: _0x457995
  } = K.cup.size;
  const _0x13255e = _0x517bff * 0.96 + 0.005;
  const _0x53640f = _0x457995 * 0.47;
  const _0x1e088a = {
    paw(_0x49fde7) {
      for (const _0x585ee1 of [-1, 1]) {
        const _0x3adb01 = new THREE.Group();
        _0x3adb01.position.set(_0x585ee1 * 0.085, _0x457995 - 0.012, -0.085);
        _0x3adb01.rotation.z = -_0x585ee1 * 0.28;
        _0x2e8c52(_0x3adb01, _0x1cdbe2, "#f8cfd7", 0, 0, 0.05, 0.07, 0.012);
        _0x2e8c52(_0x3adb01, _0x1cdbe2, "#ee8aa5", 0, 0.004, 0.026, 0.042, 0, 3).position.z = 0.001;
        _0x49fde7.add(_0x3adb01);
      }
    },
    strawberry(_0x33ca8b) {
      const _0xc5f6b2 = new THREE.Group();
      _0xc5f6b2.position.set(0.01, _0x53640f, _0x13255e);
      _0x4ecae1.strawberry(_0xc5f6b2, 0.058, 1);
      _0x33ca8b.add(_0xc5f6b2);
    },
    fish(_0x54f3bd) {
      const _0x15abae = new K.TaperTube(40, 4, K.flat("#f2f8fc"), 1);
      _0x15abae.update((_0xa0c0b2, _0x168567) => {
        const _0x3ef105 = K.mix(-1.1, 1.1, _0xa0c0b2);
        const _0x1607a2 = _0x517bff * 0.95 + 0.006;
        return _0x168567.set(Math.sin(_0x3ef105) * _0x1607a2, _0x457995 * 0.3 + Math.sin(_0xa0c0b2 * Math.PI * 7) * 0.014, Math.cos(_0x3ef105) * _0x1607a2);
      }, () => 0.011);
      _0x54f3bd.add(_0x15abae.mesh);
      const _0x2f881f = new THREE.Group();
      _0x2f881f.position.set(-0.03, _0x457995 + 0.045, 0.03);
      _0x2f881f.rotation.z = -0.75;
      _0x4ecae1.fish(_0x2f881f, 0.062, 1);
      _0x54f3bd.add(_0x2f881f);
    },
    matcha(_0x44310a) {
      const _0x58f324 = new THREE.Group();
      _0x58f324.position.set(0.01, _0x53640f, _0x13255e);
      _0x4ecae1.matcha(_0x58f324, 0.05, 1);
      _0x44310a.add(_0x58f324);
      const _0x4ed50c = new THREE.Group();
      _0x4ed50c.position.set(-0.02, _0x457995, -0.03);
      _0x4ed50c.rotation.z = 0.32;
      const _0x5054f3 = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.3, 6), K.flat("#d9b77a"));
      _0x5054f3.position.y = 0.05;
      _0x4ed50c.add(_0x5054f3);
      ["#9cc97a", "#fbf8ee", "#f4a7b9"].forEach((_0x49fe51, _0x43689d) => _0x2b16a5(_0x4ed50c, _0x49fe51, [0, 0.08 + _0x43689d * 0.05, 0], [0.028, 0.026, 0.028], 0.007));
      _0x44310a.add(_0x4ed50c);
    }
  };
  const {
    MW: _0x3f9363,
    MH: _0x63d5c,
    ML: _0x5258b7
  } = K.mouseProp.size;
  function _0x15b6b3(_0xc490fe, _0x5b31b6) {
    const _0x4383dd = -_0x3f9363 * 0.4;
    const _0x35bc23 = _0x5258b7 * 0.5;
    const _0x24948c = K.mouseProp.onTop(_0x4383dd, _0x35bc23);
    const _0x420bd5 = new THREE.Group();
    _0x420bd5.position.set(_0x4383dd, _0x24948c + 0.002, _0x35bc23);
    _0x420bd5.quaternion.setFromUnitVectors(K.V(0, 0, 1), K.V(_0x4383dd / _0x3f9363 ** 2, _0x24948c / _0x63d5c ** 2, _0x35bc23 / _0x5258b7 ** 2).normalize());
    _0x4ecae1[_0x5b31b6](_0x420bd5, 0.026, 6);
    _0x420bd5.traverse(_0xd989c8 => {
      if (_0xd989c8.material) {
        _0xd989c8.material.depthTest = false;
      }
    });
    _0xc490fe.add(_0x420bd5);
  }
  const _0x31635a = {};
  K.boardDecor = _0x3ee4bf => {
    if (!_0x31635a[_0x3ee4bf] && _0x1a3195[_0x3ee4bf]) {
      const _0x409c87 = new THREE.Group();
      const _0x30ab3c = new THREE.Group();
      const _0x38dc52 = new THREE.Group();
      const _0x5e286c = new THREE.Group();
      _0x1a3195[_0x3ee4bf](_0x409c87);
      _0x2af926[_0x3ee4bf](_0x30ab3c);
      _0x1e088a[_0x3ee4bf](_0x38dc52);
      _0x38dc52.traverse(_0x533b90 => {
        if (_0x533b90.isMesh) {
          _0x533b90.renderOrder += K.cup.order;
        }
      });
      _0x15b6b3(_0x5e286c, _0x3ee4bf);
      K.keyboard.capHolder("Escape").add(_0x409c87);
      K.keyboard.group.add(_0x30ab3c);
      K.cup.decor.add(_0x38dc52);
      K.mouseProp.decor.add(_0x5e286c);
      _0x31635a[_0x3ee4bf] = [_0x409c87, _0x30ab3c, _0x38dc52, _0x5e286c];
    }
    for (const [_0x1c1631, _0x2b8f58] of Object.entries(_0x31635a)) {
      for (const _0x7b5559 of _0x2b8f58) {
        _0x7b5559.visible = _0x1c1631 === _0x3ee4bf;
      }
    }
  };
})();