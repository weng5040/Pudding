'use strict';

(() => {
  const {
    V: _0x546437
  } = K;
  const _0x29d823 = 0.15;
  const _0x5eeb5c = 0.129;
  const _0x56b7c8 = [[["Escape", 1, "esc", "orange"], ["Digit1", 1, "1"], ["Digit2", 1, "2"], ["Digit3", 1, "3"], ["Digit4", 1, "4"], ["Digit5", 1, "5"], ["Digit6", 1, "6"], ["Digit7", 1, "7"], ["Digit8", 1, "8"], ["Digit9", 1, "9"], ["Digit0", 1, "0"], ["Minus", 1, "-"], ["Equal", 1, "="], ["Backspace", 2, "⌫", "mod"]], [["Tab", 1.5, "⇥", "mod"], ["KeyQ", 1, "Q"], ["KeyW", 1, "W"], ["KeyE", 1, "E"], ["KeyR", 1, "R"], ["KeyT", 1, "T"], ["KeyY", 1, "Y"], ["KeyU", 1, "U"], ["KeyI", 1, "I"], ["KeyO", 1, "O"], ["KeyP", 1, "P"], ["BracketLeft", 1, "["], ["BracketRight", 1, "]"], ["Backslash", 1.5, "\\", "mod"]], [["CapsLock", 1.75, "⇪", "mod"], ["KeyA", 1, "A"], ["KeyS", 1, "S"], ["KeyD", 1, "D"], ["KeyF", 1, "F"], ["KeyG", 1, "G"], ["KeyH", 1, "H"], ["KeyJ", 1, "J"], ["KeyK", 1, "K"], ["KeyL", 1, "L"], ["Semicolon", 1, ";"], ["Quote", 1, "'"], ["Enter", 2.25, "⏎", "orange"]], [["ShiftLeft", 2.25, "⇧", "mod"], ["KeyZ", 1, "Z"], ["KeyX", 1, "X"], ["KeyC", 1, "C"], ["KeyV", 1, "V"], ["KeyB", 1, "B"], ["KeyN", 1, "N"], ["KeyM", 1, "M"], ["Comma", 1, ","], ["Period", 1, "."], ["Slash", 1, "/"], ["ShiftRight", 1.75, "⇧", "mod"], ["ArrowUp", 1, "↑", "mod"]], [["ControlLeft", 1.25, "⌃", "mod"], ["AltLeft", 1.25, "⌥", "mod"], ["MetaLeft", 1.25, "⌘", "mod"], ["Space", 6.25, "space"], ["MetaRight", 1, "⌘", "mod"], ["ArrowLeft", 1, "←", "mod"], ["ArrowDown", 1, "↓", "mod"], ["ArrowRight", 1, "→", "mod"]]];
  const _0x2b0dae = {
    Backquote: "Escape",
    Delete: "Backspace",
    Fn: "ControlLeft",
    ControlRight: "MetaRight",
    AltRight: "MetaRight",
    IntlBackslash: "ShiftLeft",
    NumpadEnter: "Enter",
    ContextMenu: "MetaRight",
    Home: "ArrowLeft",
    End: "ArrowRight",
    PageUp: "ArrowUp",
    PageDown: "ArrowDown",
    Insert: "Backspace",
    Help: "Backspace"
  };
  for (let _0x5563be = 1; _0x5563be <= 12; _0x5563be++) {
    _0x2b0dae["F" + _0x5563be] = "Digit" + (_0x5563be === 10 ? 0 : _0x5563be === 11 ? "Minus" : _0x5563be === 12 ? "Equal" : _0x5563be);
  }
  _0x2b0dae.F11 = "Minus";
  _0x2b0dae.F12 = "Equal";
  for (let _0x4ffecf = 0; _0x4ffecf <= 9; _0x4ffecf++) {
    _0x2b0dae["Numpad" + _0x4ffecf] = "Digit" + _0x4ffecf;
  }
  Object.assign(_0x2b0dae, {
    NumpadAdd: "Equal",
    NumpadSubtract: "Minus",
    NumpadMultiply: "Digit8",
    NumpadDivide: "Slash",
    NumpadDecimal: "Period",
    NumpadEqual: "Equal"
  });
  const _0x5cce4a = {
    Backquote: "`",
    Delete: "⌦",
    Home: "↖",
    End: "↘",
    PageUp: "⇞",
    PageDown: "⇟",
    Insert: "ins",
    Help: "ins",
    Fn: "fn",
    ControlRight: "⌃",
    AltRight: "⌥",
    NumpadAdd: "+",
    NumpadSubtract: "-",
    NumpadMultiply: "*",
    NumpadDivide: "/"
  };
  const _0x3ec850 = new Set(["Escape", "Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Tab", "KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "CapsLock", "KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "ShiftLeft", "KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "ControlLeft", "AltLeft", "MetaLeft"]);
  // PUDDING-FORK[F020] 键盘白边总系数：0 = 完全关闭，1 = 原版外观，3 = 300%。
  let _0x4b1e5c = 1;
  const _0x5e7f43 = new THREE.Group();
  // PUDDING-FORK[F022] 初始位置与小猫身体中轴一致，实际位置由 setBoardShift 更新。
  _0x5e7f43.position.set(0.0, 0.02, 1);
  _0x5e7f43.rotation.x = 0.06;
  K.scene.add(_0x5e7f43);
  const _0xkeyGroup = new THREE.Group();
  _0x5e7f43.add(_0xkeyGroup);
  const _0x23dde4 = _0x29d823 * 15 + 0.16;
  const _0x1f6d1d = _0x29d823 * 5 + 0.16;
  const _0x3984ee = 0.12;
  // PUDDING-FORK[F023] 鼠标固定区域宽度与区域/键盘之间的安全间距。
  const _0x7b2e11 = 0.56;
  const _0x4c9d22 = 0.08;
  function _0x1eff6d(_0x3a911c, _0x12718f, _0x427c75, _0x37457c, _0x312604, _0x236430) {
    const _0x2ca072 = new THREE.Shape();
    const _0xf545a8 = -_0x3a911c / 2;
    const _0x29acd1 = -_0x12718f / 2;
    _0x2ca072.moveTo(_0xf545a8 + _0x37457c, _0x29acd1);
    _0x2ca072.lineTo(_0xf545a8 + _0x3a911c - _0x37457c, _0x29acd1);
    _0x2ca072.quadraticCurveTo(_0xf545a8 + _0x3a911c, _0x29acd1, _0xf545a8 + _0x3a911c, _0x29acd1 + _0x37457c);
    _0x2ca072.lineTo(_0xf545a8 + _0x3a911c, _0x29acd1 + _0x12718f - _0x37457c);
    _0x2ca072.quadraticCurveTo(_0xf545a8 + _0x3a911c, _0x29acd1 + _0x12718f, _0xf545a8 + _0x3a911c - _0x37457c, _0x29acd1 + _0x12718f);
    _0x2ca072.lineTo(_0xf545a8 + _0x37457c, _0x29acd1 + _0x12718f);
    _0x2ca072.quadraticCurveTo(_0xf545a8, _0x29acd1 + _0x12718f, _0xf545a8, _0x29acd1 + _0x12718f - _0x37457c);
    _0x2ca072.lineTo(_0xf545a8, _0x29acd1 + _0x37457c);
    _0x2ca072.quadraticCurveTo(_0xf545a8, _0x29acd1, _0xf545a8 + _0x37457c, _0x29acd1);
    const _0x40cf02 = new THREE.ExtrudeGeometry(_0x2ca072, {
      depth: _0x427c75,
      bevelEnabled: false,
      curveSegments: 6
    });
    _0x40cf02.rotateX(Math.PI / 2);
    _0x40cf02.translate(0, _0x236430 + _0x427c75, 0);
    return new THREE.Mesh(_0x40cf02, K.flat(_0x312604));
  }
  const _0x5e6621 = _0x1eff6d(_0x23dde4, _0x1f6d1d, _0x3984ee, 0.07, "#252523", 0);
  let _0x434337 = null;
  const _0x4b7a2c = _0x2f34d7 => {
    const _0x52c8f9 = _0x1eff6d(_0x23dde4 + 0.05 * _0x2f34d7, _0x1f6d1d + 0.05 * _0x2f34d7, _0x3984ee + 0.02 * _0x2f34d7, 0.09 * _0x2f34d7, "#f4f1e6", -0.01 * _0x2f34d7);
    _0x52c8f9.material.side = THREE.BackSide;
    if (!_0x434337) {
      _0x434337 = _0x52c8f9;
      _0x5e7f43.add(_0x434337);
    } else {
      _0x434337.geometry.dispose();
      _0x434337.material.dispose();
      _0x434337.geometry = _0x52c8f9.geometry;
      _0x434337.material = _0x52c8f9.material;
    }
    _0x434337.visible = _0x2f34d7 > 0.001;
  };
  _0x4b7a2c(_0x4b1e5c);
  const _0x59fdeb = _0x1eff6d(_0x23dde4 - 0.05, _0x1f6d1d - 0.05, 0.01, 0.05, "#2b2b28", _0x3984ee);
  _0x5e7f43.add(_0x5e6621, _0x59fdeb);
  const _0x11118e = new Map();
  function _0x52e06d(_0x16c0f7) {
    if (!_0x11118e.has(_0x16c0f7)) {
      const _0x40fd5d = new THREE.CylinderGeometry(Math.SQRT1_2 * 0.8, Math.SQRT1_2, 1, 4, 1);
      _0x40fd5d.rotateY(Math.PI / 4);
      _0x40fd5d.translate(0, 0.5, 0);
      const _0x2aec66 = _0x40fd5d.attributes.position;
      for (let _0x31bd04 = 0; _0x31bd04 < _0x2aec66.count; _0x31bd04++) {
        _0x2aec66.setX(_0x31bd04, _0x2aec66.getX(_0x31bd04) + Math.sign(_0x2aec66.getX(_0x31bd04)) * (_0x16c0f7 - 1) / 2);
      }
      _0x11118e.set(_0x16c0f7, _0x40fd5d);
    }
    return _0x11118e.get(_0x16c0f7);
  }
  const _0x5ee6ce = K.flat("#e6e3d8");
  const _0x444c06 = K.flat("#cbc7ba");
  const _0x4cf542 = K.flat("#d39a4e");
  const _0x986232 = new THREE.PlaneGeometry(0.014, 0.02);
  _0x986232.rotateX(-Math.PI / 2);
  const _0x9249bb = K.flat("#2a2a27");
  const _0x58cf74 = 0.058;
  const _0x4f3a31 = {
    base: new THREE.Color("#f8f7ef"),
    mod: new THREE.Color("#e0ddd2"),
    orange: new THREE.Color("#e9b064")
  };
  const _0x1f3453 = {
    cream: {
      tops: ["#f8f7ef", "#e0ddd2", "#e9b064"],
      sides: ["#e6e3d8", "#cbc7ba", "#d39a4e"],
      case: "#252523",
      plate: "#2b2b28"
    },
    dark: {
      tops: ["#4a4a46", "#383835", "#e9b064"],
      sides: ["#353532", "#2a2a28", "#c08a42"],
      case: "#1b1b1a",
      plate: "#222221"
    },
    pink: {
      tops: ["#fdeef2", "#f6cdd9", "#ee8fb4"],
      sides: ["#efd5dd", "#e2b2c1", "#d6779d"],
      case: "#6b3f4e",
      plate: "#774857"
    },
    mint: {
      tops: ["#eef8f2", "#c9e8d9", "#72c3a1"],
      sides: ["#d4ebdf", "#aed6c4", "#55a585"],
      case: "#2f4a40",
      plate: "#375449"
    }
  };
  const _0x2be986 = new THREE.Color("#b9d84f");
  const _0x12f97c = new Map();
  // PUDDING-FORK[F018] 键盘布局切换：64 / 87 / 96 / 108，保持现有外壳与键帽外观，按布局自适应键距。
  const _0x1a2b3c = _0x1d5f6e => {
    const _0x25e9c2 = K.keyboardLayouts && (K.keyboardLayouts[_0x1d5f6e] || K.keyboardLayouts["64"]);
    if (!_0x25e9c2) {
      return false;
    }
    const _0x3a19f5 = Math.min(_0x29d823, (_0x23dde4 - 0.1) / _0x25e9c2.totalUnits, (_0x1f6d1d - 0.1) / _0x25e9c2.totalRows);
    const _0x1f2a3b = _0x3a19f5 * 0.14;
    const _0xdecor = [];
    const _0x4d6c1e = _0x12f97c.get("Escape");
    if (_0x4d6c1e) {
      for (const _0x2b7e5f of [..._0x4d6c1e.holder.children]) {
        if (!_0x2b7e5f.userData.__key) {
          _0xdecor.push(_0x2b7e5f);
        }
      }
    }
    for (const _0x48c9d4 of [..._0xkeyGroup.children]) {
      _0xkeyGroup.remove(_0x48c9d4);
    }
    _0x12f97c.clear();
    const _0x4f4a6c = (_0x25e9c2.totalRows - 1) / 2;
    for (const _0x4a6b4d of _0x25e9c2.keys) {
      const _0x39447b = _0x4a6b4d.uWidth;
      const _0x1e0d8e = _0x4a6b4d.rowSpan || 1;
      const _0x2c7a1b = _0x39447b * _0x3a19f5 - _0x1f2a3b;
      const _0x1b9d3a = _0x1e0d8e * _0x3a19f5 - _0x1f2a3b;
      const _0x259bb6 = (_0x25e9c2.totalUnits / 2 - _0x4a6b4d.uStart - _0x39447b / 2) * _0x3a19f5;
      const _0x5d4721 = (_0x4a6b4d.rowY - _0x4f4a6c) * -_0x3a19f5;
      const _0x196e6c = _0x4a6b4d.accent || "base";
      const _0x28c94f = new THREE.MeshBasicMaterial({
        color: (_0x4f3a31[_0x196e6c] || _0x4f3a31.base).clone()
      });
      const _0x17baa4 = _0x196e6c === "mod" ? _0x444c06 : _0x196e6c === "orange" ? _0x4cf542 : _0x5ee6ce;
      const _0x3bfd4e = new THREE.Mesh(_0x52e06d(_0x2c7a1b / _0x1b9d3a), [_0x17baa4, _0x28c94f, K.flat("#1f1f1d")]);
      _0x3bfd4e.scale.set(_0x1b9d3a, _0x58cf74, _0x1b9d3a);
      _0x3bfd4e.userData.__key = true;
      const _0x36deb5 = new THREE.Group();
      _0x36deb5.position.set(_0x259bb6, _0x3984ee + 0.01, _0x5d4721);
      const _0x51034b = new THREE.Mesh(_0x986232, _0x9249bb);
      _0x51034b.position.set(0, _0x58cf74 + 0.001, -_0x1b9d3a * 0.36);
      _0x51034b.userData.__key = true;
      _0x36deb5.add(_0x3bfd4e, _0x51034b);
      _0xkeyGroup.add(_0x36deb5);
      _0x12f97c.set(_0x4a6b4d.code, {
        code: _0x4a6b4d.code,
        label: _0x4a6b4d.label,
        holder: _0x36deb5,
        top: _0x28c94f,
        base: _0x4f3a31[_0x196e6c] || _0x4f3a31.base,
        x: _0x259bb6,
        z: _0x5d4721,
        down: false,
        pressedAt: -100,
        glow: 0,
        depth: 0,
        weight: 0
      });
    }
    if (_0xdecor.length) {
      const _0x3a2c1e = _0x12f97c.get("Escape");
      if (_0x3a2c1e) {
        for (const _0x27e8e0 of _0xdecor) {
          _0x3a2c1e.holder.add(_0x27e8e0);
        }
      }
    }
    return true;
  };
  _0x1a2b3c("64");
  const _0x4f6331 = new THREE.Vector3();
  K.keyboard = {
    group: _0x5e7f43,
    releaseAll() {
      for (const _0x1ba9f3 of _0x12f97c.values()) {
        _0x1ba9f3.down = false;
        _0x1ba9f3.weight = 0;
        _0x1ba9f3.pressedAt = -100;
      }
    },
    weigh(_0x445cae, _0x50a36e, _0x113878 = []) {
      for (const _0x1fc68f of _0x12f97c.values()) {
        const _0x48bc7e = _0x1fc68f.x + _0x5e7f43.position.x;
        const _0x211b9e = _0x1fc68f.z + _0x5e7f43.position.z;
        _0x1fc68f.weight = Math.abs(_0x48bc7e - _0x445cae) < _0x50a36e || _0x113878.some(_0x4d1f91 => Math.abs(_0x4d1f91.x - _0x48bc7e) < 0.1 && Math.abs(_0x4d1f91.z - _0x211b9e) < 0.09) ? 1 : 0;
      }
    },
    setTheme(_0x12bcf3, _0x2f879f) {
      const _0x385430 = _0x2f879f || _0x1f3453[_0x12bcf3] || K.boardThemes && K.boardThemes[_0x12bcf3] || _0x1f3453.cream;
      ["base", "mod", "orange"].forEach((_0x318dee, _0x54be88) => _0x4f3a31[_0x318dee].set(_0x385430.tops[_0x54be88]));
      [_0x5ee6ce, _0x444c06, _0x4cf542].forEach((_0x265f7a, _0x4f89b3) => _0x265f7a.color.set(_0x385430.sides[_0x4f89b3]));
      _0x5e6621.material.color.set(_0x385430.case);
      _0x59fdeb.material.color.set(_0x385430.plate);
      _0x2be986.set(_0x385430.hit || "#b9d84f");
      K.mouseProp.setColors(_0x385430.mouse);
      K.cup.setColors(_0x385430.cup);
      if (K.boardDecor) {
        K.boardDecor(_0x12bcf3);
      }
      for (const _0x11363b of _0x12f97c.values()) {
        _0x11363b.top.color.copy(_0x11363b.base).lerp(_0x2be986, _0x11363b.glow);
      }
    },
    randomLetter() {
      const _0xa15354 = [..._0x12f97c.values()].filter(_0x153d1a => /^Key[A-Z]$/.test(_0x153d1a.code));
      return _0xa15354[Math.floor(Math.random() * _0xa15354.length)];
    },
    hitMeshes: [_0x5e6621, _0x59fdeb],
    layout: "64",
    layouts: K.keyboardLayouts ? Object.keys(K.keyboardLayouts) : ["64"],
    setLayout(_0x58a8a1) {
      if (_0x58a8a1 === this.layout) {
        return true;
      }
      if (!_0x1a2b3c(_0x58a8a1)) {
        return false;
      }
      this.layout = _0x58a8a1;
      return true;
    },
    setOutline(_0x3f7c2a) {
      // PUDDING-FORK[F020] 键盘白边宽度，0 = 不绘制外壳，1 = 原版，3 = 300%。
      const _0x4d7a2b = Number(_0x3f7c2a);
      _0x4b1e5c = K.clamp(Number.isFinite(_0x4d7a2b) ? _0x4d7a2b : 1, 0, 3);
      _0x4b7a2c(_0x4b1e5c);
      for (const [_0x5e6c2d, _0x2b6d1e, _0x1e4f5c] of [
        [_0x5d4c0a, 0.03, -2],
        [_0x1b2a7e, 0.013, -1]
      ]) {
        _0x5e6c2d.scale.set(_0x26b14a + _0x2b6d1e * _0x4b1e5c, _0x4b9b80 + _0x2b6d1e * _0x4b1e5c, _0x30ff1c + _0x2b6d1e * _0x4b1e5c);
        _0x5e6c2d.position.y = -_0x2b6d1e * _0x4b1e5c * 0.3;
        _0x5e6c2d.visible = _0x4b1e5c > 0.001;
      }
      return _0x4b1e5c;
    },
    setBoardShift(_0x3f7c2a, _0x2d3d6c = true) {
      // PUDDING-FORK[F023] 桌面布局：没有鼠标区域时键盘单独居中；有鼠标区域时
      // “鼠标固定区域 + 间距 + 键盘”整体居中到小猫身体中轴。
      const _0x2c4d19 = (K.cat && K.cat.home ? K.cat.home.x : 0.0) + (typeof _0x3f7c2a === "number" && Number.isFinite(_0x3f7c2a) ? _0x3f7c2a : 0);
      const _0x3c1f2a = _0x2d3d6c ? _0x7b2e11 + _0x4c9d22 + _0x23dde4 : _0x23dde4;
      const _0x1b3e77 = _0x2c4d19 - _0x3c1f2a / 2;
      if (_0x2d3d6c) {
        _0x5d9fd7.x = _0x1b3e77 + _0x7b2e11 / 2;
        K.mouseProp.bounds = {
          xMin: _0x1b3e77 + 0.02,
          xMax: _0x1b3e77 + _0x7b2e11 - 0.02,
          zMin: _0x5d9fd7.z - 0.16,
          zMax: _0x5d9fd7.z + 0.16
        };
        _0x5e7f43.position.x = _0x1b3e77 + _0x7b2e11 + _0x4c9d22 + _0x23dde4 / 2;
      } else {
        _0x5d9fd7.x = _0x2c4d19 - 0.9;
        K.mouseProp.bounds = null;
        _0x5e7f43.position.x = _0x2c4d19;
      }
      _0x1f0b50.x = _0x5e7f43.position.x - _0x23dde4 / 2 + 0.1;
    },
    size: {
      W: _0x23dde4,
      D: _0x1f6d1d,
      H: _0x3984ee,
      CAP_H: _0x58cf74
    },
    capHolder: _0x2bdc18 => {
      const _0x3d0bb1 = _0x12f97c.get(_0x2bdc18);
      return _0x3d0bb1 ? _0x3d0bb1.holder : null;
    },
    surfaceAt(_0x1bc171, _0x4cf034) {
      const _0x5beab9 = _0x1bc171 - _0x5e7f43.position.x;
      const _0x451f59 = _0x4cf034 - _0x5e7f43.position.z;
      const _0x1b1e4d = Math.max(Math.abs(_0x5beab9) - _0x23dde4 / 2, Math.abs(_0x451f59) - _0x1f6d1d / 2);
      const _0x5a2a91 = _0x5e7f43.position.y + _0x3984ee + 0.01 + _0x58cf74 - 0.024 - _0x451f59 * Math.sin(_0x5e7f43.rotation.x);
      return K.mix(_0x5a2a91, _0x5e7f43.position.y, K.smooth(-0.02, 0.06, _0x1b1e4d));
    },
    resolve(_0x5ad08f) {
      return _0x12f97c.get(_0x5ad08f) || _0x12f97c.get(_0x2b0dae[_0x5ad08f]) || null;
    },
    leftHand(_0x362078) {
      // PUDDING-FORK[F018] 左右手按标准指法用显式键表判断，不能依赖键位坐标或渲染位置。
      if (typeof _0x362078 !== "string" || _0x362078.startsWith("Numpad")) {
        return false;
      }
      const _0x3b27f1 = _0x2b0dae[_0x362078] || _0x362078;
      return _0x3ec850.has(_0x3b27f1);
    },
    label(_0x400385) {
      const _0x4b8f22 = this.resolve(_0x400385);
      return _0x5cce4a[_0x400385] || (_0x4b8f22 ? _0x4b8f22.label : /^F\d+$/.test(_0x400385) ? _0x400385 : _0x400385);
    },
    keyTop(_0x1b3d54, _0x45f1e2 = _0x4f6331) {
      _0x5e7f43.updateMatrixWorld();
      return _0x45f1e2.set(_0x1b3d54.x, _0x3984ee + 0.01 + _0x58cf74 - _0x1b3d54.depth, _0x1b3d54.z).applyMatrix4(_0x5e7f43.matrixWorld);
    },
    update(_0x50bb71) {
      for (const _0x576c16 of _0x12f97c.values()) {
        const _0x4dbc1f = Math.max(_0x576c16.down ? 0.032 : 0, _0x576c16.weight * 0.024);
        _0x576c16.depth += (_0x4dbc1f - _0x576c16.depth) * K.approach(_0x576c16.down ? 60 : 24, _0x50bb71);
        _0x576c16.glow += ((_0x576c16.down ? 1 : 0) - _0x576c16.glow) * K.approach(_0x576c16.down ? 40 : 5, _0x50bb71);
        _0x576c16.holder.position.y = _0x3984ee + 0.01 - _0x576c16.depth;
        _0x576c16.top.color.copy(_0x576c16.base).lerp(_0x2be986, _0x576c16.glow);
      }
    }
  };
  const _0x100dc0 = new THREE.Group();
  const _0x5d9fd7 = _0x546437(-1.2, 0.02, 0.96);
  _0x100dc0.position.copy(_0x5d9fd7);
  const _0x1102ba = () => Math.max(0.02, _0x5e7f43.position.x - (_0x23dde4 + 0.05) / 2 - 0.19 - _0x5d9fd7.x);
  const _0x2b9ff8 = new THREE.Group();
  _0x2b9ff8.rotation.y = -0.18;
  _0x100dc0.add(_0x2b9ff8);
  const _0x26b14a = 0.145;
  const _0x4b9b80 = 0.1;
  const _0x30ff1c = 0.21;
  const _0x3ec8d7 = new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  {
    const _0xbbc446 = _0x3ec8d7.attributes.position;
    const _0x396cbf = [];
    const _0x459252 = new THREE.Color("#fbfbf3");
    const _0x22be58 = new THREE.Color("#dedad0");
    const _0x2383bf = new THREE.Color();
    for (let _0x2e3de5 = 0; _0x2e3de5 < _0xbbc446.count; _0x2e3de5++) {
      const _0x1208ee = _0xbbc446.getX(_0x2e3de5);
      const _0xd03cf2 = _0xbbc446.getY(_0x2e3de5);
      const _0x42783b = _0xbbc446.getZ(_0x2e3de5);
      _0xbbc446.setXYZ(_0x2e3de5, _0x1208ee * (1 - _0x42783b * 0.14), _0xd03cf2 * (1 - _0x42783b * 0.18), _0x42783b);
      _0x2383bf.copy(_0x22be58).lerp(_0x459252, K.smooth(0.15, 0.75, _0xd03cf2));
      _0x396cbf.push(_0x2383bf.r, _0x2383bf.g, _0x2383bf.b);
    }
    _0x3ec8d7.setAttribute("color", new THREE.Float32BufferAttribute(_0x396cbf, 3));
  }
  const _0x138ed5 = new THREE.MeshBasicMaterial({
    vertexColors: true,
    color: "#ffffff"
  });
  const _0x32a674 = new THREE.Mesh(_0x3ec8d7, _0x138ed5);
  _0x32a674.scale.set(_0x26b14a, _0x4b9b80, _0x30ff1c);
  const _0xede778 = (_0x307d9d, _0x51c2e9, _0x4ab185) => {
    const _0x344edd = new THREE.Mesh(_0x3ec8d7, K.back(_0x307d9d));
    _0x344edd.scale.set(_0x26b14a + _0x51c2e9, _0x4b9b80 + _0x51c2e9, _0x30ff1c + _0x51c2e9);
    _0x344edd.position.y = -_0x51c2e9 * 0.3;
    _0x344edd.renderOrder = _0x4ab185;
    return _0x344edd;
  };
  const _0x125377 = (_0x13e2ea, _0x2ae6e0) => _0x4b9b80 * (1 - _0x2ae6e0 * 0.18 / _0x30ff1c) * Math.sqrt(Math.max(0, 1 - (_0x13e2ea / (_0x26b14a * (1 - _0x2ae6e0 * 0.14 / _0x30ff1c))) ** 2 - (_0x2ae6e0 / _0x30ff1c) ** 2));
  const _0x45dd0e = new K.TaperTube(12, 4, new THREE.MeshBasicMaterial({
    color: "#2a2a27",
    depthTest: false
  }), 6);
  _0x45dd0e.update((_0x3607ec, _0xa0db00) => {
    const _0x4f8d26 = K.mix(_0x30ff1c * 0.02, _0x30ff1c * 0.95, _0x3607ec);
    return _0xa0db00.set(0, _0x125377(0, _0x4f8d26) + 0.002, _0x4f8d26);
  }, () => 0.0045);
  const _0x179230 = new THREE.MeshBasicMaterial({
    color: "#e9a94f",
    depthTest: false
  });
  const _0x1b1795 = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), _0x179230);
  const _0x56ebe2 = _0x546437(0.016, 0.012, 0.03);
  _0x1b1795.scale.copy(_0x56ebe2);
  _0x1b1795.position.set(0, _0x125377(0, _0x30ff1c * 0.5) + 0.004, _0x30ff1c * 0.5);
  _0x1b1795.renderOrder = 7;
  const _0x46df6b = new THREE.MeshBasicMaterial({
    color: "#5d3a10",
    transparent: true,
    opacity: 0,
    depthTest: false
  });
  const _0x56ce16 = [0, 1, 2].map(() => {
    const _0x35ad0a = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 4), _0x46df6b);
    _0x35ad0a.renderOrder = 8;
    return _0x35ad0a;
  });
  const _0x521157 = (_0x197681, _0x4717e9) => {
    const _0x17b763 = new THREE.CircleGeometry(1, 24, _0x197681, Math.PI / 2);
    _0x17b763.rotateX(Math.PI / 2);
    const _0xd8a2a1 = new THREE.Mesh(_0x17b763, new THREE.MeshBasicMaterial({
      color: "#9cc63a",
      transparent: true,
      opacity: 0,
      depthTest: false,
      side: THREE.DoubleSide
    }));
    _0xd8a2a1.scale.set(_0x26b14a * 0.78, 1, _0x30ff1c * 0.82);
    _0xd8a2a1.position.set(_0x4717e9, _0x125377(0.04, _0x30ff1c * 0.4) + 0.001, _0x30ff1c * 0.08);
    _0xd8a2a1.renderOrder = 5;
    return _0xd8a2a1;
  };
  const _0x499123 = {
    left: _0x521157(0, 0.004),
    right: _0x521157(Math.PI / 2, -0.004)
  };
  const _0x3319aa = new THREE.Group();
  const _0x5d4c0a = _0xede778("#f4f1e6", 0.03, -2);
  const _0x1b2a7e = _0xede778("#1d1d1b", 0.013, -1);
  _0x2b9ff8.add(_0x5d4c0a, _0x1b2a7e, _0x32a674, _0x499123.left, _0x499123.right, _0x45dd0e.mesh, _0x1b1795, ..._0x56ce16, _0x3319aa);
  const _0x31d489 = new THREE.MeshBasicMaterial({
    color: "#b9d84f",
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const _0x427b14 = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), _0x31d489);
  _0x427b14.position.y = 0.004;
  _0x427b14.renderOrder = -3;
  _0x427b14.visible = false;
  _0x100dc0.add(_0x427b14);
  K.scene.add(_0x100dc0);
  const _0x2530a5 = new THREE.Color("#ffffff");
  const _0x29582a = new THREE.Color("#f8f7f0");
  const _0x492e6d = new THREE.Color("#dff09a");
  const _0x36d168 = new THREE.Color("#e9a94f");
  const _0x1ef3e7 = new THREE.Color("#b9d84f");
  const _0x2bf9ab = {
    white: "#ffffff",
    body: "#f8f7f0",
    lit: "#dff09a",
    wheel: "#e9a94f",
    cable: "#2a2a27",
    hit: "#b9d84f",
    button: "#9cc63a"
  };
  const _0x4451c0 = new K.TaperTube(24, 6, K.flat("#2a2a27"), 1);
  K.scene.add(_0x4451c0.mesh);
  const _0x2ef9cf = _0x546437(0, 0, 0);
  const _0x1f0b50 = _0x546437(-1.6, 0.02, 1.7);
  const _0xf1341d = _0x546437(0, 0, 0);
  const _0x4647a4 = _0x546437(0, 0, 0);
  K.mouseProp = {
    group: _0x100dc0,
    home: _0x5d9fd7,
    hitMeshes: [_0x32a674],
    offset: _0x546437(0, 0, 0),
    kick: _0x546437(0, 0, 0),
    pressed: 0,
    lit: {
      left: 0,
      right: 0,
      other: 0
    },
    turn: 0,
    turning: 0,
    rippleAge: 1,
    flat: true,
    // PUDDING-FORK[F023] 鼠标固定活动区域；null 表示旧版无边界行为（隐藏鼠标时）。
    bounds: null,
    follow: new K.Spring(_0x546437(0, 0, 0), 4, 0.75),
    update(_0x375c91, _0x4c33fa) {
      this.kick.multiplyScalar(1 - K.approach(3, _0x375c91));
      this.offset.copy(this.follow.step(this.kick, _0x375c91));
      if (this.bounds) {
        this.offset.x = Math.min(Math.max(this.offset.x, this.bounds.xMin - _0x5d9fd7.x), this.bounds.xMax - _0x5d9fd7.x);
        this.offset.z = Math.min(Math.max(this.offset.z, this.bounds.zMin - _0x5d9fd7.z), this.bounds.zMax - _0x5d9fd7.z);
      } else if (this.offset.x > 0) {
        const _0x3e6c11 = _0x1102ba();
        this.offset.x = _0x3e6c11 * Math.tanh(this.offset.x / _0x3e6c11);
      }
      _0x100dc0.position.copy(_0x5d9fd7).add(this.offset);
      if (this.bounds) {
        _0x100dc0.position.x = Math.min(Math.max(_0x100dc0.position.x, this.bounds.xMin), this.bounds.xMax);
        _0x100dc0.position.z = Math.min(Math.max(_0x100dc0.position.z, this.bounds.zMin), this.bounds.zMax);
      } else {
        // PUDDING-FORK[F021] 鼠标的弹簧偏移也不能把它推出画布左边界。
        _0x100dc0.position.x = Math.max(-1.2, _0x100dc0.position.x);
      }
      const _0x3d510b = _0x4c33fa.left || _0x4c33fa.right || _0x4c33fa.other;
      this.pressed += ((_0x3d510b ? 1 : 0) - this.pressed) * K.approach(30, _0x375c91);
      for (const _0x29fcf6 of ["left", "right", "other"]) {
        this.lit[_0x29fcf6] += ((_0x4c33fa[_0x29fcf6] ? 1 : 0) - this.lit[_0x29fcf6]) * K.approach(30, _0x375c91);
      }
      _0x499123.left.material.opacity = this.lit.left;
      _0x499123.right.material.opacity = this.lit.right;
      _0x2b9ff8.rotation.z = (this.lit.right - this.lit.left) * 0.12;
      this.turning = Math.max(0, this.turning - _0x375c91 / 0.5);
      const _0xdfd67a = Math.max(this.lit.other, this.turning);
      _0x179230.color.copy(_0x36d168).lerp(_0x1ef3e7, _0xdfd67a);
      _0x1b1795.scale.set(_0x56ebe2.x * (1 + _0xdfd67a * 0.5), _0x56ebe2.y * (1 - this.lit.other * 0.4), _0x56ebe2.z * (1 + _0xdfd67a * 0.2));
      _0x46df6b.opacity = Math.min(1, this.turning * 3);
      _0x56ce16.forEach((_0x4fc04f, _0x311e83) => {
        const _0x1b31fa = ((_0x311e83 / 3 + this.turn * 0.25) % 1 + 1) % 1;
        const _0x3b2446 = (_0x1b31fa - 0.5) * 2 * _0x1b1795.scale.z * 0.8;
        const _0x5d1aab = Math.sqrt(1 - (_0x3b2446 / _0x1b1795.scale.z) ** 2);
        _0x4fc04f.position.set(_0x1b1795.position.x, _0x1b1795.position.y + _0x1b1795.scale.y * _0x5d1aab, _0x1b1795.position.z + _0x3b2446);
        _0x4fc04f.scale.set(_0x1b1795.scale.x * 1.05 * _0x5d1aab, 0.003, 0.005);
        _0x4fc04f.visible = _0x46df6b.opacity > 0.01;
      });
      _0x2b9ff8.scale.set(1 + this.pressed * 0.06, 1 - this.pressed * 0.2, 1 + this.pressed * 0.03);
      _0x138ed5.color.copy(this.flat ? _0x29582a : _0x2530a5).lerp(_0x492e6d, this.pressed * 0.4);
      this.rippleAge = Math.min(1, this.rippleAge + _0x375c91 / 0.45);
      _0x427b14.visible = this.rippleAge < 1 && _0x100dc0.visible;
      if (_0x427b14.visible) {
        const _0x98ec0f = this.rippleAge;
        _0x427b14.scale.setScalar(K.mix(0.2, 0.4, 1 - (1 - _0x98ec0f) ** 2));
        _0x31d489.opacity = (1 - _0x98ec0f) * 0.85;
      }
      _0x100dc0.updateMatrixWorld();
      _0x2ef9cf.set(0, _0x4b9b80 * 0.25, _0x30ff1c * 0.98).applyMatrix4(_0x2b9ff8.matrixWorld);
      _0xf1341d.set((_0x2ef9cf.x + _0x1f0b50.x) / 2 + 0.1, 0.02, (_0x2ef9cf.z + _0x1f0b50.z) / 2 + 0.12);
      _0x4451c0.update((_0x30c1c6, _0x187a35) => _0x187a35.set((1 - _0x30c1c6) ** 2 * _0x2ef9cf.x + (1 - _0x30c1c6) * 2 * _0x30c1c6 * _0xf1341d.x + _0x30c1c6 * _0x30c1c6 * _0x1f0b50.x, (1 - _0x30c1c6) ** 2 * _0x2ef9cf.y + (1 - _0x30c1c6) * 2 * _0x30c1c6 * _0xf1341d.y + _0x30c1c6 * _0x30c1c6 * _0x1f0b50.y, (1 - _0x30c1c6) ** 2 * _0x2ef9cf.z + (1 - _0x30c1c6) * 2 * _0x30c1c6 * _0xf1341d.z + _0x30c1c6 * _0x30c1c6 * _0x1f0b50.z), () => 0.011);
    },
    cable: true,
    click(_0x58f8a3) {
      this.pressed = 1;
      this.lit[_0x58f8a3] = 1;
      this.rippleAge = 0;
    },
    roll(_0x3f2096) {
      this.turn += _0x3f2096;
      this.turning = 1;
    },
    setVisible(_0x402226) {
      _0x100dc0.visible = _0x402226;
      _0x4451c0.mesh.visible = _0x402226 && this.cable;
    },
    setCable(_0x4e3df4) {
      this.cable = _0x4e3df4;
      _0x4451c0.mesh.visible = _0x4e3df4 && _0x100dc0.visible;
    },
    setColors(_0x1e307b) {
      _0x1e307b = _0x1e307b || _0x2bf9ab;
      _0x2530a5.set(_0x1e307b.white || _0x1e307b.body);
      _0x29582a.set(_0x1e307b.body);
      _0x492e6d.set(_0x1e307b.lit);
      _0x36d168.set(_0x1e307b.wheel);
      _0x1ef3e7.set(_0x1e307b.hit);
      _0x4451c0.mesh.material.color.set(_0x1e307b.cable || _0x2bf9ab.cable);
      const _0x1991fc = _0x1e307b.button ? new THREE.Color(_0x1e307b.button) : new THREE.Color(_0x1e307b.hit).offsetHSL(0, -0.09, -0.08);
      for (const _0x5e694f of [_0x499123.left, _0x499123.right]) {
        _0x5e694f.material.color.copy(_0x1991fc);
      }
      _0x31d489.color.set(_0x1e307b.hit);
    },
    decor: _0x3319aa,
    size: {
      MW: _0x26b14a,
      MH: _0x4b9b80,
      ML: _0x30ff1c
    },
    onTop: _0x125377,
    setStyle(_0x46ec97) {
      const _0x4ee255 = _0x46ec97 !== "3d";
      this.flat = _0x4ee255;
      _0x138ed5.vertexColors = !_0x4ee255;
      _0x138ed5.color.copy(_0x4ee255 ? _0x29582a : _0x2530a5);
      _0x138ed5.needsUpdate = true;
    },
    top(_0x74ddc3) {
      _0x100dc0.updateMatrixWorld();
      return _0x74ddc3.copy(_0x4647a4.set(0, _0x4b9b80 + 0.045, -_0x30ff1c * 0.3)).applyMatrix4(_0x2b9ff8.matrixWorld);
    }
  };
  const _0x3285a8 = new THREE.Group();
  const _0x2ec0d6 = _0x546437(-1, 0.02, -0.28);
  const _0x16d473 = -10;
  _0x3285a8.position.copy(_0x2ec0d6);
  const _0x33f0e0 = [];
  {
    const _0x199211 = _0x34108c => _0x34108c;
    const _0x2114ad = 0.15;
    const _0x48c6e9 = 0.29;
    const _0x1998a5 = _0x199211(K.flat("#9fcdea"));
    const _0xd9b20b = _0x199211(K.flat("#f8f7ef"));
    const _0x35b9cc = _0x199211(K.back("#1d1d1b"));
    const _0x271a37 = _0x199211(K.back("#f4f1e6"));
    const _0x3cf457 = _0x199211(K.flat("#6f4a30"));
    const _0x367f8a = _0x199211(K.flat("#a77a52"));
    const _0x5410d9 = _0x199211(K.flat("#f8f7ef"));
    const _0xdb8ca5 = new THREE.CylinderGeometry(_0x2114ad, _0x2114ad * 0.9, _0x48c6e9, 36);
    _0xdb8ca5.translate(0, _0x48c6e9 / 2, 0);
    const _0x3516b8 = new THREE.Mesh(_0xdb8ca5, _0x1998a5);
    const _0x48d7c6 = new THREE.Mesh(_0xdb8ca5, _0x35b9cc);
    _0x48d7c6.scale.set(1.1, 1.04, 1.1);
    _0x48d7c6.position.y = -0.005;
    _0x48d7c6.renderOrder = -1;
    const _0x538bdc = new THREE.Mesh(_0xdb8ca5, _0x271a37);
    _0x538bdc.scale.set(1.22, 1.09, 1.22);
    _0x538bdc.position.y = -0.012;
    _0x538bdc.renderOrder = -2;
    const _0xc575b8 = new THREE.Mesh(new THREE.TorusGeometry(_0x2114ad - 0.012, 0.014, 8, 36).rotateX(Math.PI / 2), _0xd9b20b);
    _0xc575b8.position.y = _0x48c6e9;
    const _0x3854d0 = new THREE.Mesh(new THREE.CircleGeometry(_0x2114ad - 0.02, 32), _0x3cf457);
    _0x3854d0.rotation.x = -Math.PI / 2;
    _0x3854d0.position.y = _0x48c6e9 + 0.002;
    const _0x29403c = new THREE.Mesh(new THREE.RingGeometry(_0x2114ad * 0.42, _0x2114ad * 0.62, 32), _0x367f8a);
    _0x29403c.rotation.x = -Math.PI / 2;
    _0x29403c.position.y = _0x48c6e9 + 0.004;
    const _0x3f33f5 = _0x52c2f3 => new THREE.TorusGeometry(0.078, _0x52c2f3, 10, 24, Math.PI).rotateZ(Math.PI / 2);
    const _0x29831a = new THREE.Mesh(_0x3f33f5(0.019), _0x1998a5);
    _0x29831a.position.set(-_0x2114ad + 0.012, _0x48c6e9 * 0.52, 0);
    const _0x521171 = new THREE.Mesh(_0x3f33f5(0.03), _0x35b9cc);
    _0x521171.position.copy(_0x29831a.position);
    _0x521171.renderOrder = -1;
    const _0x57ec3c = new THREE.Mesh(_0x3f33f5(0.042), _0x271a37);
    _0x57ec3c.position.copy(_0x29831a.position);
    _0x57ec3c.renderOrder = -2;
    const _0x279c6d = new THREE.Group();
    const _0x48c774 = (_0x22140e, _0x27ed53, _0xb95cfb, _0x298907) => {
      const _0x5e3a56 = new THREE.Mesh(new THREE.CircleGeometry(1, 20), _0x5410d9);
      _0x5e3a56.position.set(_0x22140e, _0x27ed53, 0);
      _0x5e3a56.scale.set(_0xb95cfb, _0x298907, 1);
      _0x279c6d.add(_0x5e3a56);
    };
    _0x48c774(0, -0.012, 0.036, 0.03);
    _0x48c774(-0.038, 0.03, 0.014, 0.017);
    _0x48c774(0, 0.045, 0.014, 0.017);
    _0x48c774(0.038, 0.03, 0.014, 0.017);
    _0x279c6d.position.set(0.01, _0x48c6e9 * 0.47, _0x2114ad * 0.96 + 0.004);
    _0x3285a8.add(_0x57ec3c, _0x538bdc, _0x521171, _0x48d7c6, _0x3516b8, _0x29831a, _0xc575b8, _0x3854d0, _0x29403c, _0x279c6d);
    _0x3285a8.traverse(_0x41a768 => {
      if (_0x41a768.isMesh) {
        _0x41a768.renderOrder += _0x16d473;
      }
    });
    const _0xdb07cb = new THREE.MeshBasicMaterial({
      color: "#fbfaf3",
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    for (const _0x3a45a9 of [-0.035, 0.04]) {
      const _0x497092 = new K.TaperTube(14, 5, _0xdb07cb.clone(), 3);
      _0x3285a8.add(_0x497092.mesh);
      _0x33f0e0.push({
        tube: _0x497092,
        x: _0x3a45a9,
        phase: _0x3a45a9 > 0 ? 1.7 : 0
      });
    }
    _0x3285a8.userData.mats = [_0x1998a5, _0xd9b20b, _0x35b9cc, _0x271a37, _0x3cf457, _0x367f8a, _0x5410d9];
    _0x3285a8.userData.top = _0x48c6e9;
    _0x3285a8.userData.paint = {
      mug: _0x1998a5,
      coffee: _0x3cf457,
      crema: _0x367f8a,
      print: _0x279c6d
    };
  }
  const _0x7cead7 = new THREE.Group();
  _0x3285a8.add(_0x7cead7);
  const _0x281443 = {
    mug: "#9fcdea",
    coffee: "#6f4a30",
    crema: "#a77a52"
  };
  K.scene.add(_0x3285a8);
  _0x3285a8.visible = false;
  K.cup = {
    group: _0x3285a8,
    home: _0x2ec0d6,
    radius: 0.15,
    hitMeshes: [_0x3285a8.children[4]],
    opacity: 1,
    setOpacity(_0x2cf962) {
      this.opacity = _0x2cf962;
      const _0x1b1248 = [..._0x3285a8.userData.mats];
      _0x7cead7.traverse(_0x5973c1 => {
        if (_0x5973c1.material) {
          _0x1b1248.push(_0x5973c1.material);
        }
      });
      for (const _0x4363cc of _0x1b1248) {
        if (_0x4363cc.transparent !== _0x2cf962 < 1) {
          _0x4363cc.transparent = _0x2cf962 < 1;
          _0x4363cc.needsUpdate = true;
        }
        _0x4363cc.opacity = _0x2cf962;
      }
      _0x3285a8.visible = _0x2cf962 > 0.01;
    },
    setColors(_0x139604) {
      _0x139604 = _0x139604 || _0x281443;
      const _0x4c327d = _0x3285a8.userData.paint;
      _0x4c327d.mug.color.set(_0x139604.mug);
      _0x4c327d.coffee.color.set(_0x139604.coffee);
      _0x4c327d.crema.color.set(_0x139604.crema);
      _0x4c327d.print.visible = _0x139604.print !== false;
    },
    decor: _0x7cead7,
    order: _0x16d473,
    size: {
      R: 0.15,
      H: 0.29
    },
    update(_0x3f376c, _0x415084 = 1) {
      for (const _0x1df47c of _0x33f0e0) {
        const _0x3e0f71 = (_0x3f376c * 0.45 + _0x1df47c.phase) % 1;
        _0x1df47c.tube.mesh.material.opacity = Math.sin(_0x3e0f71 * Math.PI) * 0.8 * _0x415084 * this.opacity;
        _0x1df47c.tube.mesh.visible = _0x1df47c.tube.mesh.material.opacity > 0.02;
        if (!_0x1df47c.tube.mesh.visible) {
          continue;
        }
        const _0x597917 = 0.06 + _0x3e0f71 * 0.08;
        _0x1df47c.tube.update((_0x53712a, _0x58894f) => _0x58894f.set(_0x1df47c.x + Math.sin(_0x53712a * 5 + _0x3f376c * 2 + _0x1df47c.phase) * 0.025 * _0x53712a, _0x3285a8.userData.top + _0x597917 + _0x53712a * 0.2, 0), _0x1a037b => Math.sin(Math.PI * Math.min(1, _0x1a037b * 1.1 + 0.05)) * 0.012);
      }
    }
  };
})();
