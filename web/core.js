'use strict';

const K = {};
(() => {
  const _0x5b1adc = (_0x2cc735, _0x45e737, _0x1b83cc) => new THREE.Vector3(_0x2cc735, _0x45e737, _0x1b83cc);
  const _0x51e1cb = (_0x345d67, _0x2f5e98, _0x46fa17) => Math.max(_0x2f5e98, Math.min(_0x46fa17, _0x345d67));
  const _0x230b44 = (_0x38062a, _0x231fb6, _0x41ec56) => _0x38062a + (_0x231fb6 - _0x38062a) * _0x41ec56;
  const _0x1e40d0 = (_0x3b8281, _0x2c35dd, _0x29326) => {
    const _0x5dfabe = _0x51e1cb((_0x29326 - _0x3b8281) / (_0x2c35dd - _0x3b8281), 0, 1);
    return _0x5dfabe * _0x5dfabe * (3 - _0x5dfabe * 2);
  };
  const _0x15a3c3 = (_0x46e17d, _0x30efd3) => 1 - Math.exp(-_0x46e17d * _0x30efd3);
  Object.assign(K, {
    V: _0x5b1adc,
    clamp: _0x51e1cb,
    mix: _0x230b44,
    smooth: _0x1e40d0,
    approach: _0x15a3c3
  });
  class _0x25c985 {
    constructor(_0x39189e = 0, _0x59ed37 = 2, _0x579ccf = 0.7) {
      this.vector = typeof _0x39189e === "object";
      this.x = this.vector ? _0x39189e.clone() : _0x39189e;
      this.v = this.vector ? _0x5b1adc(0, 0, 0) : 0;
      this.hz = _0x59ed37;
      this.damping = _0x579ccf;
    }
    step(_0x247e30, _0x4aeac9) {
      const _0x299783 = Math.PI * 2 * this.hz;
      const _0x548b2b = Math.max(1, Math.ceil(_0x4aeac9 * 240));
      const _0x16722c = _0x4aeac9 / _0x548b2b;
      for (let _0xf6ba8b = 0; _0xf6ba8b < _0x548b2b; _0xf6ba8b++) {
        if (this.vector) {
          for (const _0x10e65a of ["x", "y", "z"]) {
            this.v[_0x10e65a] += (_0x299783 * _0x299783 * (_0x247e30[_0x10e65a] - this.x[_0x10e65a]) - this.damping * 2 * _0x299783 * this.v[_0x10e65a]) * _0x16722c;
            this.x[_0x10e65a] += this.v[_0x10e65a] * _0x16722c;
          }
        } else {
          this.v += (_0x299783 * _0x299783 * (_0x247e30 - this.x) - this.damping * 2 * _0x299783 * this.v) * _0x16722c;
          this.x += this.v * _0x16722c;
        }
      }
      return this.x;
    }
    kick(_0x42cd1b) {
      if (this.vector) {
        this.v.add(_0x42cd1b);
      } else {
        this.v += _0x42cd1b;
      }
    }
    set(_0x53a42f) {
      if (this.vector) {
        this.x.copy(_0x53a42f);
        this.v.set(0, 0, 0);
      } else {
        this.x = _0x53a42f;
        this.v = 0;
      }
    }
  }
  K.Spring = _0x25c985;
  const _0x44b5c7 = new URLSearchParams(location.search);
  K.dev = _0x44b5c7.has("dev");
  K.devPointer = K.dev && !_0x44b5c7.has("nopointer");
  const _0x345acc = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    stencil: false,
    premultipliedAlpha: true,
    powerPreference: "low-power"
  });
  // PUDDING-FORK[F026] lighten the WebGL surface: no stencil buffer, a low-power GPU
  // preference, and a lower pixel-ratio cap than the original 2.0.
  _0x345acc.setPixelRatio(Math.min(1.5, window.devicePixelRatio || 1));
  _0x345acc.setClearColor(0, 0);
  document.body.appendChild(_0x345acc.domElement);
  if (_0x44b5c7.get("bg")) {
    document.body.style.background = "#" + _0x44b5c7.get("bg");
  }
  const _0x36af31 = {
    w: 539,
    h: 458
  };
  const _0x378cf1 = _0x44b5c7.get("crop") && _0x44b5c7.get("crop").split(",").map(Number);
  const _0x29fd1b = _0x378cf1 ? {
    x: _0x378cf1[0],
    y: _0x378cf1[1],
    w: _0x378cf1[2],
    h: _0x378cf1[3]
  } : _0x44b5c7.has("full") ? {
    x: 0,
    y: 0,
    w: _0x36af31.w,
    h: _0x36af31.h
  } : {
    x: 95,
    y: 34,
    w: 360,
    h: 368
  };
  const [_0x3d6154, _0x350498, _0x453e79] = (_0x44b5c7.get("cam") || "16,28,15.65").split(",").map(Number);
  // PUDDING-FORK[F022] 镜头对准小猫身体中轴，尾巴不参与画面居中。
  const _0x3dd00b = _0x5b1adc(0.18, 0.1, 1);
  const _0x32cfa3 = new THREE.Scene();
  const _0x34528d = new THREE.PerspectiveCamera(_0x3d6154, _0x36af31.w / _0x36af31.h, 0.1, 100);
  const _0x4b4f8c = _0x350498 * Math.PI / 180;
  _0x34528d.position.set(_0x3dd00b.x, _0x3dd00b.y + _0x453e79 * Math.sin(_0x4b4f8c), _0x3dd00b.z + _0x453e79 * Math.cos(_0x4b4f8c));
  _0x34528d.lookAt(_0x3dd00b);
  Object.assign(K, {
    renderer: _0x345acc,
    scene: _0x32cfa3,
    camera: _0x34528d,
    FRAME: _0x36af31,
    CROP: _0x29fd1b
  });
  K.resize = () => {
    const _0x17955 = window.innerWidth;
    const _0x50e018 = window.innerHeight;
    _0x345acc.setSize(_0x17955, _0x50e018, false);
    _0x34528d.setViewOffset(_0x36af31.w, _0x36af31.h, _0x29fd1b.x + _0x36af31.w / 2 - 294, _0x29fd1b.y + _0x36af31.h / 2 - 355, _0x29fd1b.w, _0x29fd1b.h);
  };
  window.addEventListener("resize", K.resize);
  K.resize();
  K.ARM_ROOT_PUSH = "mv.xyz *= 1.0 + 0.13 * (1.0 - smoothstep(0.0, 0.22, along)) / max(-mv.z, 0.01);";
  const _0x209a31 = (_0x22b830, _0x198e48, _0x3d59b5, _0x343fd2 = "") => {
    _0x22b830.onBeforeCompile = _0xc3edc2 => {
      _0xc3edc2.vertexShader = _0x343fd2 + _0xc3edc2.vertexShader.replace("#include <project_vertex>", `vec4 mv = modelViewMatrix * vec4(transformed, 1.0);
${_0x3d59b5}
gl_Position = projectionMatrix * mv;
vec4 mvPosition = mv;`);
    };
    _0x22b830.customProgramCacheKey = () => _0x198e48;
    return _0x22b830;
  };
  K.withArmRootPush = _0x244d7b => _0x209a31(_0x244d7b, "arm-root-push", K.ARM_ROOT_PUSH, "attribute float along;\n");
  K.towardEye = (_0x33864d, _0x19e437) => _0x209a31(_0x33864d, "toward-eye-" + _0x19e437, `mv.xyz *= 1.0 - ${_0x19e437.toFixed(3)} / max(-mv.z, 0.01);`);
  K.flat = _0x1d9a27 => new THREE.MeshBasicMaterial({
    color: _0x1d9a27
  });
  K.back = _0x49f65e => new THREE.MeshBasicMaterial({
    color: _0x49f65e,
    side: THREE.BackSide
  });
  class _0x14b3f2 {
    constructor(_0x1db307, _0xafbe50, _0x13bd3d, _0x126c41 = 0) {
      this.n = _0x1db307;
      this.m = _0xafbe50;
      const _0x3dcc84 = new THREE.BufferGeometry();
      const _0x5434de = (_0x1db307 + 1) * _0xafbe50;
      _0x3dcc84.setAttribute("position", new THREE.BufferAttribute(new Float32Array(_0x5434de * 3), 3));
      _0x3dcc84.setAttribute("normal", new THREE.BufferAttribute(new Float32Array(_0x5434de * 3), 3));
      _0x3dcc84.setAttribute("along", new THREE.BufferAttribute(Float32Array.from({
        length: _0x5434de
      }, (_0x2d3176, _0x42c9ca) => Math.floor(_0x42c9ca / _0xafbe50) / _0x1db307), 1));
      const _0x3f6700 = [];
      for (let _0x1eff21 = 0; _0x1eff21 < _0x1db307; _0x1eff21++) {
        for (let _0x115832 = 0; _0x115832 < _0xafbe50; _0x115832++) {
          const _0x30d208 = _0x1eff21 * _0xafbe50 + _0x115832;
          const _0xeed1ae = _0x1eff21 * _0xafbe50 + (_0x115832 + 1) % _0xafbe50;
          const _0x3f2326 = _0x30d208 + _0xafbe50;
          const _0x1b5fd6 = _0xeed1ae + _0xafbe50;
          _0x3f6700.push(_0x30d208, _0xeed1ae, _0x3f2326, _0xeed1ae, _0x1b5fd6, _0x3f2326);
        }
      }
      _0x3dcc84.setIndex(_0x3f6700);
      this.mesh = new THREE.Mesh(_0x3dcc84, _0x13bd3d);
      this.mesh.renderOrder = _0x126c41;
      this.mesh.frustumCulled = false;
      this.pts = Array.from({
        length: _0x1db307 + 1
      }, () => _0x5b1adc(0, 0, 0));
    }
    update(_0x4ae5e9, _0x3b9e93, _0x45f70a = 0) {
      const {
        n: _0x1b0a44,
        m: _0x1f4541,
        pts: _0x5b69ce
      } = this;
      for (let _0x2fc4f7 = 0; _0x2fc4f7 <= _0x1b0a44; _0x2fc4f7++) {
        _0x4ae5e9(_0x2fc4f7 / _0x1b0a44, _0x5b69ce[_0x2fc4f7]);
      }
      const _0x2ac52d = this.mesh.geometry.attributes.position.array;
      const _0x39264e = this.mesh.geometry.attributes.normal.array;
      const _0x329f26 = _0x5b1adc(0, 0, 0);
      const _0x23526f = _0x5b1adc(0, 0, 0);
      const _0x59b87f = _0x5b1adc(0, 0, 0);
      const _0x145f7a = _0x5b1adc(0, 0, 0);
      for (let _0x5ea8ae = 0; _0x5ea8ae <= _0x1b0a44; _0x5ea8ae++) {
        _0x329f26.subVectors(_0x5b69ce[Math.min(_0x1b0a44, _0x5ea8ae + 1)], _0x5b69ce[Math.max(0, _0x5ea8ae - 1)]).normalize();
        if (_0x5ea8ae === 0) {
          _0x145f7a.set(0, 1, 0);
          if (Math.abs(_0x329f26.dot(_0x145f7a)) > 0.9) {
            _0x145f7a.set(1, 0, 0);
          }
          _0x23526f.crossVectors(_0x329f26, _0x145f7a).normalize();
        } else {
          _0x59b87f.crossVectors(_0x23526f, _0x329f26);
          _0x23526f.crossVectors(_0x329f26, _0x59b87f).normalize();
        }
        _0x59b87f.crossVectors(_0x329f26, _0x23526f).normalize();
        const _0x571833 = _0x3b9e93(_0x5ea8ae / _0x1b0a44) + (typeof _0x45f70a === "function" ? _0x45f70a(_0x5ea8ae / _0x1b0a44) : _0x45f70a);
        for (let _0x5d80d6 = 0; _0x5d80d6 < _0x1f4541; _0x5d80d6++) {
          const _0x5cc46b = _0x5d80d6 / _0x1f4541 * Math.PI * 2;
          const _0xb3ab56 = Math.cos(_0x5cc46b);
          const _0x45f568 = Math.sin(_0x5cc46b);
          const _0x45549a = _0xb3ab56 * _0x571833;
          const _0x228c0b = _0x45f568 * _0x571833;
          const _0xa5adfc = (_0x5ea8ae * _0x1f4541 + _0x5d80d6) * 3;
          _0x2ac52d[_0xa5adfc] = _0x5b69ce[_0x5ea8ae].x + _0x23526f.x * _0x45549a + _0x59b87f.x * _0x228c0b;
          _0x2ac52d[_0xa5adfc + 1] = _0x5b69ce[_0x5ea8ae].y + _0x23526f.y * _0x45549a + _0x59b87f.y * _0x228c0b;
          _0x2ac52d[_0xa5adfc + 2] = _0x5b69ce[_0x5ea8ae].z + _0x23526f.z * _0x45549a + _0x59b87f.z * _0x228c0b;
          _0x39264e[_0xa5adfc] = _0x23526f.x * _0xb3ab56 + _0x59b87f.x * _0x45f568;
          _0x39264e[_0xa5adfc + 1] = _0x23526f.y * _0xb3ab56 + _0x59b87f.y * _0x45f568;
          _0x39264e[_0xa5adfc + 2] = _0x23526f.z * _0xb3ab56 + _0x59b87f.z * _0x45f568;
        }
      }
      this.mesh.geometry.attributes.position.needsUpdate = true;
      this.mesh.geometry.attributes.normal.needsUpdate = true;
      this.mesh.geometry.computeBoundingSphere();
    }
  }
  K.TaperTube = _0x14b3f2;
  K.limb = (_0x2365cc, {
    segments = 18,
    radial = 14,
    fill: _0x1d9d0b,
    outline: _0x258963,
    edge: _0x45a731,
    order = 0,
    capStart = true,
    halo = null
  }) => {
    const _0x5660f9 = typeof _0x45a731 === "function" ? _0x45a731 : () => _0x45a731;
    const _0x1ccd36 = new _0x14b3f2(segments, radial, _0x1d9d0b, order);
    const _0x2fdbb5 = new _0x14b3f2(segments, radial, _0x258963, order - 1);
    const _0x3fb473 = halo && new _0x14b3f2(segments, radial, halo.material, halo.order);
    const _0x26eaf0 = _0x3e545d => {
      const _0x1eb742 = new THREE.SphereGeometry(1, 20, 14);
      _0x1eb742.setAttribute("along", new THREE.BufferAttribute(new Float32Array(_0x1eb742.attributes.position.count).fill(_0x3e545d), 1));
      return _0x1eb742;
    };
    const _0x21a42e = _0x26eaf0(0);
    const _0xe1e2ae = _0x26eaf0(1);
    const _0x512d53 = [];
    const _0x1eb6d6 = [[_0x1d9d0b, order, () => 0], [_0x258963, order - 1, _0x5660f9]];
    if (halo) {
      _0x1eb6d6.push([halo.material, halo.order, typeof halo.edge === "function" ? halo.edge : () => halo.edge]);
    }
    for (const [_0x3bce92, _0x377cda, _0x420c0d] of _0x1eb6d6) {
      const _0x3d717c = new THREE.Mesh(_0xe1e2ae, _0x3bce92);
      const _0x5a3c04 = new THREE.Mesh(_0x21a42e, _0x3bce92);
      _0x3d717c.renderOrder = _0x5a3c04.renderOrder = _0x377cda;
      _0x5a3c04.visible = capStart;
      _0x2365cc.add(_0x3d717c, _0x5a3c04);
      _0x512d53.push({
        end: _0x3d717c,
        start: _0x5a3c04,
        grow: _0x420c0d
      });
    }
    _0x2365cc.add(_0x2fdbb5.mesh, _0x1ccd36.mesh);
    if (_0x3fb473) {
      _0x2365cc.add(_0x3fb473.mesh);
    }
    const _0x560000 = _0x5b1adc(0, 0, 0);
    const _0x27e79f = _0x5b1adc(0, 0, 0);
    return {
      body: _0x1ccd36.mesh,
      update(_0x92c907, _0x23b4e5) {
        _0x1ccd36.update(_0x92c907, _0x23b4e5);
        _0x2fdbb5.update(_0x92c907, _0x23b4e5, _0x5660f9);
        if (_0x3fb473) {
          _0x3fb473.update(_0x92c907, _0x23b4e5, halo.edge);
        }
        _0x92c907(0, _0x560000);
        _0x92c907(1, _0x27e79f);
        for (const _0x430dc2 of _0x512d53) {
          _0x430dc2.start.position.copy(_0x560000);
          _0x430dc2.start.scale.setScalar(Math.max(0.001, _0x23b4e5(0) + _0x430dc2.grow(0)));
          _0x430dc2.end.position.copy(_0x27e79f);
          _0x430dc2.end.scale.setScalar(_0x23b4e5(1) + _0x430dc2.grow(1));
        }
      },
      meshes: [_0x1ccd36.mesh, _0x512d53[0].end, _0x512d53[0].start],
      rims: [_0x2fdbb5.mesh, _0x512d53[1].end, _0x512d53[1].start],
      halo: _0x3fb473 ? [_0x3fb473.mesh, _0x512d53[2].end, _0x512d53[2].start] : []
    };
  };
  const _0xafde2d = new Map();
  K.labelTexture = (_0x37049e, _0x16daa4 = "cap") => {
    const _0x311b4f = _0x16daa4 + ":" + _0x37049e;
    if (_0xafde2d.has(_0x311b4f)) {
      return _0xafde2d.get(_0x311b4f);
    }
    const _0x419c87 = document.createElement("canvas");
    const _0x230bd2 = _0x37049e.length > 1;
    let _0x2d7a1e = 128;
    let _0x4b6d2e = _0x230bd2 ? 46 : 62;
    if (_0x16daa4 === "cap" && _0x230bd2) {
      // PUDDING-FORK[F014] 多字符键帽按实际文字宽度生成画布，避免固定 256px 过宽。
      const _0x2a1e8f = _0x419c87.getContext("2d");
      _0x2a1e8f.font = `bold ${_0x4b6d2e}px -apple-system, "Helvetica Neue", Arial, sans-serif`;
      const _0x1c3f28 = _0x2a1e8f.measureText(_0x37049e).width;
      _0x2d7a1e = Math.max(128, Math.min(320, Math.ceil(_0x1c3f28) + 56));
      const _0x4b0a1c = _0x2d7a1e - 56;
      if (_0x1c3f28 > _0x4b0a1c) {
        _0x4b6d2e = Math.max(28, Math.floor(_0x4b6d2e * _0x4b0a1c / _0x1c3f28));
      }
    }
    _0x419c87.width = _0x2d7a1e;
    _0x419c87.height = 128;
    const _0x4f1d82 = _0x419c87.getContext("2d");
    if (_0x16daa4 === "cap") {
      const _0x30f470 = _0x419c87.width - 16;
      const _0x67cd94 = 96;
      const _0x2338a0 = 8;
      const _0x3f35b9 = 8;
      const _0x4006b6 = 26;
      _0x4f1d82.fillStyle = "rgba(40,40,40,0.55)";
      _0x407228(_0x4f1d82, _0x2338a0, _0x3f35b9 + 12, _0x30f470, _0x67cd94, _0x4006b6);
      _0x4f1d82.fill();
      _0x4f1d82.fillStyle = "#fbfaf3";
      _0x407228(_0x4f1d82, _0x2338a0, _0x3f35b9, _0x30f470, _0x67cd94, _0x4006b6);
      _0x4f1d82.fill();
      _0x4f1d82.lineWidth = 5;
      _0x4f1d82.strokeStyle = "#2a2a2a";
      _0x407228(_0x4f1d82, _0x2338a0, _0x3f35b9, _0x30f470, _0x67cd94, _0x4006b6);
      _0x4f1d82.stroke();
      _0x4f1d82.fillStyle = "#1b1b1b";
      _0x4f1d82.font = `bold ${_0x4b6d2e}px -apple-system, "Helvetica Neue", Arial, sans-serif`;
      _0x4f1d82.textAlign = "center";
      _0x4f1d82.textBaseline = "middle";
      _0x4f1d82.fillText(_0x37049e, _0x419c87.width / 2, _0x3f35b9 + _0x67cd94 / 2 + 3);
    } else {
      _0x4f1d82.font = "bold 84px \"Chalkboard SE\", \"Comic Sans MS\", -apple-system, sans-serif";
      _0x4f1d82.textAlign = "center";
      _0x4f1d82.textBaseline = "middle";
      _0x4f1d82.lineWidth = 12;
      _0x4f1d82.strokeStyle = "#1b1b1b";
      _0x4f1d82.strokeText(_0x37049e, 64, 66);
      _0x4f1d82.fillStyle = "#fbfaf3";
      _0x4f1d82.fillText(_0x37049e, 64, 66);
    }
    const _0x2a6ed9 = new THREE.CanvasTexture(_0x419c87);
    _0x2a6ed9.anisotropy = 4;
    const _0x5b6331 = {
      tex: _0x2a6ed9,
      aspect: _0x419c87.width / _0x419c87.height
    };
    _0xafde2d.set(_0x311b4f, _0x5b6331);
    return _0x5b6331;
  };
  K.fxTexture = _0x1634fc => {
    const _0x43cc85 = "fx:" + _0x1634fc;
    if (_0xafde2d.has(_0x43cc85)) {
      return _0xafde2d.get(_0x43cc85).tex;
    }
    const _0x33bf5a = document.createElement("canvas");
    _0x33bf5a.width = _0x33bf5a.height = 128;
    const _0x52ac6d = _0x33bf5a.getContext("2d");
    _0x52ac6d.lineCap = _0x52ac6d.lineJoin = "round";
    if (_0x1634fc === "anger") {
      const _0x1821a8 = () => {
        _0x52ac6d.beginPath();
        for (const [_0x2595c2, _0xb09864] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          _0x52ac6d.moveTo(64 + _0x2595c2 * 14, 64 + _0xb09864 * 46);
          _0x52ac6d.quadraticCurveTo(64 + _0x2595c2 * 14, 64 + _0xb09864 * 14, 64 + _0x2595c2 * 46, 64 + _0xb09864 * 14);
        }
      };
      _0x52ac6d.strokeStyle = "#fbfaf3";
      _0x52ac6d.lineWidth = 30;
      _0x1821a8();
      _0x52ac6d.stroke();
      _0x52ac6d.strokeStyle = "#e2483d";
      _0x52ac6d.lineWidth = 15;
      _0x1821a8();
      _0x52ac6d.stroke();
    } else if (_0x1634fc === "bang") {
      _0x52ac6d.beginPath();
      for (let _0x1a196e = 0; _0x1a196e < 20; _0x1a196e++) {
        const _0xa530ad = _0x1a196e / 20 * Math.PI * 2;
        const _0x382620 = _0x1a196e % 2 ? 26 : 58;
        _0x52ac6d.lineTo(64 + Math.cos(_0xa530ad) * _0x382620, 64 + Math.sin(_0xa530ad) * _0x382620);
      }
      _0x52ac6d.closePath();
      _0x52ac6d.fillStyle = "#fbfaf3";
      _0x52ac6d.fill();
      _0x52ac6d.strokeStyle = "#1d1d1b";
      _0x52ac6d.lineWidth = 7;
      _0x52ac6d.stroke();
    } else if (_0x1634fc === "heart") {
      _0x52ac6d.beginPath();
      _0x52ac6d.moveTo(64, 108);
      _0x52ac6d.bezierCurveTo(14, 76, 10, 40, 34, 28);
      _0x52ac6d.bezierCurveTo(50, 20, 62, 30, 64, 42);
      _0x52ac6d.bezierCurveTo(66, 30, 78, 20, 94, 28);
      _0x52ac6d.bezierCurveTo(118, 40, 114, 76, 64, 108);
      _0x52ac6d.closePath();
      _0x52ac6d.fillStyle = "#f2788f";
      _0x52ac6d.fill();
      _0x52ac6d.strokeStyle = "#fbfaf3";
      _0x52ac6d.lineWidth = 9;
      _0x52ac6d.stroke();
      _0x52ac6d.beginPath();
      _0x52ac6d.ellipse(42, 46, 8, 5, -0.6, 0, Math.PI * 2);
      _0x52ac6d.fillStyle = "#ffd3dc";
      _0x52ac6d.fill();
    } else if (_0x1634fc === "sweat") {
      _0x52ac6d.beginPath();
      _0x52ac6d.moveTo(64, 10);
      _0x52ac6d.bezierCurveTo(84, 48, 98, 66, 98, 84);
      _0x52ac6d.arc(64, 84, 34, 0, Math.PI);
      _0x52ac6d.bezierCurveTo(30, 66, 44, 48, 64, 10);
      _0x52ac6d.closePath();
      _0x52ac6d.fillStyle = "#8fd0f2";
      _0x52ac6d.fill();
      _0x52ac6d.strokeStyle = "#fbfaf3";
      _0x52ac6d.lineWidth = 8;
      _0x52ac6d.stroke();
      _0x52ac6d.beginPath();
      _0x52ac6d.ellipse(52, 86, 7, 12, 0.3, 0, Math.PI * 2);
      _0x52ac6d.fillStyle = "#e4f5fd";
      _0x52ac6d.fill();
    } else if (_0x1634fc === "card") {
      _0x52ac6d.fillStyle = "#fbfaf3";
      _0x407228(_0x52ac6d, 22, 14, 84, 100, 12);
      _0x52ac6d.fill();
      _0x52ac6d.lineWidth = 7;
      _0x52ac6d.strokeStyle = "#1d1d1b";
      _0x407228(_0x52ac6d, 22, 14, 84, 100, 12);
      _0x52ac6d.stroke();
      _0x52ac6d.lineWidth = 6;
      _0x52ac6d.strokeStyle = "#b9b5a8";
      for (const _0x476cae of [42, 62, 82]) {
        _0x52ac6d.beginPath();
        _0x52ac6d.moveTo(38, _0x476cae);
        _0x52ac6d.lineTo(_0x476cae === 82 ? 70 : 90, _0x476cae);
        _0x52ac6d.stroke();
      }
    } else if (_0x1634fc === "check") {
      _0x52ac6d.beginPath();
      _0x52ac6d.arc(64, 64, 50, 0, Math.PI * 2);
      _0x52ac6d.fillStyle = "#8cc65a";
      _0x52ac6d.fill();
      _0x52ac6d.strokeStyle = "#fbfaf3";
      _0x52ac6d.lineWidth = 8;
      _0x52ac6d.stroke();
      _0x52ac6d.beginPath();
      _0x52ac6d.moveTo(40, 66);
      _0x52ac6d.lineTo(57, 82);
      _0x52ac6d.lineTo(89, 46);
      _0x52ac6d.strokeStyle = "#fbfaf3";
      _0x52ac6d.lineWidth = 13;
      _0x52ac6d.stroke();
    } else if (_0x1634fc === "marks") {
      const _0x5dcf2e = () => {
        _0x52ac6d.beginPath();
        for (const [_0x424d6a, _0x1795da, _0x37c7fe, _0x5d27cb] of [[70, 100, 30, 78], [82, 84, 52, 40], [100, 76, 92, 26]]) {
          _0x52ac6d.moveTo(_0x424d6a, _0x1795da);
          _0x52ac6d.lineTo(_0x37c7fe, _0x5d27cb);
        }
      };
      _0x52ac6d.strokeStyle = "#1d1d1b";
      _0x52ac6d.lineWidth = 20;
      _0x5dcf2e();
      _0x52ac6d.stroke();
      _0x52ac6d.strokeStyle = "#f0b44c";
      _0x52ac6d.lineWidth = 9;
      _0x5dcf2e();
      _0x52ac6d.stroke();
    } else {
      _0x52ac6d.beginPath();
      _0x52ac6d.arc(64, 64, 52, 0, Math.PI * 2);
      _0x52ac6d.fillStyle = "#f4f1e6";
      _0x52ac6d.fill();
      _0x52ac6d.strokeStyle = "#c9c4b4";
      _0x52ac6d.lineWidth = 6;
      _0x52ac6d.stroke();
    }
    const _0x41ae55 = new THREE.CanvasTexture(_0x33bf5a);
    _0xafde2d.set(_0x43cc85, {
      tex: _0x41ae55,
      aspect: 1
    });
    return _0x41ae55;
  };
  const _0x53dcb8 = "\"PingFang SC\", \"Microsoft YaHei\", -apple-system, \"Segoe UI\", sans-serif";
  K.bubbleTexture = _0x2fcfc1 => {
    const _0x2085e6 = "bubble:" + _0x2fcfc1;
    if (_0xafde2d.has(_0x2085e6)) {
      return _0xafde2d.get(_0x2085e6);
    }
    const _0x52061a = document.createElement("canvas");
    const _0x5b264a = _0x52061a.getContext("2d");
    const _0x4c57ee = `600 46px ${_0x53dcb8}`;
    _0x5b264a.font = _0x4c57ee;
    const _0x49489b = Math.ceil(_0x5b264a.measureText(_0x2fcfc1).width) + 60;
    _0x52061a.width = Math.max(128, _0x49489b + 16);
    _0x52061a.height = 132;
    _0x5b264a.font = _0x4c57ee;
    const _0x477abd = () => {
      _0x407228(_0x5b264a, 8, 8, _0x52061a.width - 16, 92, 40);
      _0x5b264a.moveTo(40, 96);
      _0x5b264a.lineTo(26, 126);
      _0x5b264a.lineTo(70, 98);
    };
    _0x5b264a.fillStyle = "#fbfaf3";
    _0x5b264a.strokeStyle = "#1d1d1b";
    _0x5b264a.lineWidth = 6;
    _0x5b264a.lineJoin = "round";
    _0x477abd();
    _0x5b264a.fill();
    _0x5b264a.stroke();
    _0x5b264a.fillStyle = "#fbfaf3";
    _0x5b264a.fillRect(43, 94, 17, 9);
    _0x5b264a.fillStyle = "#1d1d1b";
    _0x5b264a.textAlign = "center";
    _0x5b264a.textBaseline = "middle";
    _0x5b264a.fillText(_0x2fcfc1, _0x52061a.width / 2, 56);
    const _0xf71278 = new THREE.CanvasTexture(_0x52061a);
    _0xf71278.anisotropy = 4;
    const _0x1b352f = {
      tex: _0xf71278,
      aspect: _0x52061a.width / _0x52061a.height
    };
    _0xafde2d.set(_0x2085e6, _0x1b352f);
    return _0x1b352f;
  };
  K.badgeTexture = (_0x3f09fa, _0x41fcdc) => {
    const _0x360d27 = "badge:" + _0x41fcdc + ":" + _0x3f09fa;
    if (_0xafde2d.has(_0x360d27)) {
      return _0xafde2d.get(_0x360d27);
    }
    const _0x563c72 = document.createElement("canvas");
    _0x563c72.width = 256;
    _0x563c72.height = 128;
    const _0x4a67ab = _0x563c72.getContext("2d");
    _0x4a67ab.fillStyle = "rgba(251,250,243,0.92)";
    _0x4a67ab.strokeStyle = "#1d1d1b";
    _0x4a67ab.lineWidth = 6;
    _0x407228(_0x4a67ab, 6, 14, 244, 100, 50);
    _0x4a67ab.fill();
    _0x4a67ab.stroke();
    if (_0x41fcdc === "focus") {
      _0x4a67ab.beginPath();
      _0x4a67ab.arc(62, 68, 32, 0, Math.PI * 2);
      _0x4a67ab.fillStyle = "#e2483d";
      _0x4a67ab.fill();
      _0x4a67ab.beginPath();
      _0x4a67ab.ellipse(52, 56, 8, 5, -0.6, 0, Math.PI * 2);
      _0x4a67ab.fillStyle = "#f59a8f";
      _0x4a67ab.fill();
      _0x4a67ab.fillStyle = "#5fae6a";
      for (const _0x187cce of [-0.9, 0, 0.9]) {
        _0x4a67ab.beginPath();
        _0x4a67ab.ellipse(62 + Math.sin(_0x187cce) * 12, 38, 6, 13, _0x187cce, 0, Math.PI * 2);
        _0x4a67ab.fill();
      }
    } else {
      _0x4a67ab.fillStyle = "#fbfaf3";
      _0x4a67ab.strokeStyle = "#1d1d1b";
      _0x4a67ab.lineWidth = 5;
      _0x407228(_0x4a67ab, 34, 46, 50, 46, 10);
      _0x4a67ab.fill();
      _0x4a67ab.stroke();
      _0x4a67ab.beginPath();
      _0x4a67ab.arc(88, 68, 11, -Math.PI / 2, Math.PI / 2);
      _0x4a67ab.stroke();
      _0x4a67ab.fillStyle = "#c98a4b";
      _0x4a67ab.fillRect(38, 50, 42, 12);
    }
    _0x4a67ab.fillStyle = "#1d1d1b";
    _0x4a67ab.font = `bold 52px ${_0x53dcb8}`;
    _0x4a67ab.textAlign = "center";
    _0x4a67ab.textBaseline = "middle";
    _0x4a67ab.fillText(_0x3f09fa, 170, 68);
    const _0x4ec3ef = new THREE.CanvasTexture(_0x563c72);
    const _0x1100da = {
      tex: _0x4ec3ef,
      aspect: 2
    };
    _0xafde2d.set(_0x360d27, _0x1100da);
    return _0x1100da;
  };
  function _0x407228(_0x208234, _0x2c48b9, _0x529a57, _0x1a2130, _0x5cb2d9, _0x214a3e) {
    _0x208234.beginPath();
    _0x208234.moveTo(_0x2c48b9 + _0x214a3e, _0x529a57);
    _0x208234.arcTo(_0x2c48b9 + _0x1a2130, _0x529a57, _0x2c48b9 + _0x1a2130, _0x529a57 + _0x5cb2d9, _0x214a3e);
    _0x208234.arcTo(_0x2c48b9 + _0x1a2130, _0x529a57 + _0x5cb2d9, _0x2c48b9, _0x529a57 + _0x5cb2d9, _0x214a3e);
    _0x208234.arcTo(_0x2c48b9, _0x529a57 + _0x5cb2d9, _0x2c48b9, _0x529a57, _0x214a3e);
    _0x208234.arcTo(_0x2c48b9, _0x529a57, _0x2c48b9 + _0x1a2130, _0x529a57, _0x214a3e);
    _0x208234.closePath();
  }
})();