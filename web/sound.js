'use strict';

(() => {
  let _0x212bb1 = null;
  let _0x1ead80 = null;
  let _0xca00a9 = null;
  const _0x2c04a2 = new WeakMap();
  let _0x1018b2 = [];
  const _0x58f8c5 = 6;
  const _0x1869c6 = new Set(["Space", "Enter", "NumpadEnter", "Backspace", "ShiftLeft", "ShiftRight"]);
  const _0x30b8d9 = [0, 2, 4, 7, 9, 12, 14, 16];
  const _0x4f78a7 = 1047;
  const _0xabfa74 = (_0x43261d, _0x49b042 = 0.05) => _0x43261d * (1 + _0x49b042 * (Math.random() * 2 - 1));
  function _0x3c0761() {
    if (_0x212bb1) {
      return true;
    }
    const _0x5a2c61 = window.AudioContext || window.webkitAudioContext;
    if (!_0x5a2c61) {
      return false;
    }
    _0x212bb1 = new _0x5a2c61();
    _0x1ead80 = _0x212bb1.createGain();
    const _0x2cdcb1 = _0x212bb1.createDynamicsCompressor();
    _0x2cdcb1.threshold.value = -6;
    _0x2cdcb1.knee.value = 0;
    _0x2cdcb1.ratio.value = 20;
    _0x2cdcb1.attack.value = 0.001;
    _0x2cdcb1.release.value = 0.1;
    _0x1ead80.connect(_0x2cdcb1).connect(_0x212bb1.destination);
    return true;
  }
  function _0x5e274e(_0x3e7906) {
    let _0x1360a7 = _0x2c04a2.get(_0x3e7906);
    if (!_0x1360a7) {
      _0x1360a7 = _0x3e7906.createBuffer(1, Math.round(_0x3e7906.sampleRate * 0.2), _0x3e7906.sampleRate);
      const _0x5ac846 = _0x1360a7.getChannelData(0);
      for (let _0x360e38 = 0; _0x360e38 < _0x5ac846.length; _0x360e38++) {
        _0x5ac846[_0x360e38] = Math.random() * 2 - 1;
      }
      _0x2c04a2.set(_0x3e7906, _0x1360a7);
    }
    return _0x1360a7;
  }
  function _0x561ad6() {
    const _0x451975 = _0x212bb1.createBuffer(1, _0x212bb1.sampleRate * 2, _0x212bb1.sampleRate);
    const _0x500625 = _0x451975.getChannelData(0);
    let _0x3f024c = 0;
    for (let _0x49a1f4 = 0; _0x49a1f4 < _0x500625.length; _0x49a1f4++) {
      _0x3f024c = (_0x3f024c + (Math.random() * 2 - 1) * 0.02) / 1.02;
      _0x500625[_0x49a1f4] = _0x3f024c * 3.5;
    }
    const _0x1b5b86 = _0x212bb1.createBufferSource();
    _0x1b5b86.buffer = _0x451975;
    _0x1b5b86.loop = true;
    const _0x9b1e81 = _0x212bb1.createBiquadFilter();
    _0x9b1e81.type = "lowpass";
    _0x9b1e81.frequency.value = 420;
    const _0x52e95e = _0x212bb1.createGain();
    _0x52e95e.gain.value = 0.55;
    const _0xa658a0 = _0x212bb1.createOscillator();
    _0xa658a0.frequency.value = 25;
    const _0x2c276f = _0x212bb1.createGain();
    _0x2c276f.gain.value = 0.45;
    _0xa658a0.connect(_0x2c276f).connect(_0x52e95e.gain);
    _0xca00a9 = _0x212bb1.createGain();
    _0xca00a9.gain.value = 0;
    _0x1b5b86.connect(_0x9b1e81).connect(_0x52e95e).connect(_0xca00a9).connect(_0x1ead80);
    _0x1b5b86.start();
    _0xa658a0.start();
  }
  function _0x1f05b2(_0x31bb3f, _0xb4d708, _0x47bbd6, _0x17b0ec, _0x179078, _0x123c06 = 0.002) {
    const _0x4b06f2 = _0x31bb3f.createGain();
    _0x4b06f2.gain.setValueAtTime(0.0001, _0x47bbd6);
    _0x4b06f2.gain.linearRampToValueAtTime(_0x17b0ec, _0x47bbd6 + _0x123c06);
    _0x4b06f2.gain.exponentialRampToValueAtTime(0.0001, _0x47bbd6 + _0x179078);
    _0x4b06f2.connect(_0xb4d708);
    return _0x4b06f2;
  }
  function _0x2e7b68(_0xb163db, _0x296bfb, _0x3789a4, {
    type: _0x15ae1c,
    freq: _0x3d56ac,
    q = 1,
    dur: _0x214905,
    gain: _0x1f1f21,
    attack: _0x2b5063,
    sweep: _0xecdc1a
  }) {
    const _0xcce464 = _0xb163db.createBufferSource();
    const _0x2248b8 = _0x5e274e(_0xb163db);
    _0xcce464.buffer = _0x2248b8;
    _0xcce464.loop = true;
    const _0x225b0e = _0xb163db.createBiquadFilter();
    _0x225b0e.type = _0x15ae1c;
    _0x225b0e.frequency.setValueAtTime(_0x3d56ac, _0x3789a4);
    if (_0xecdc1a) {
      _0x225b0e.frequency.exponentialRampToValueAtTime(_0xecdc1a, _0x3789a4 + _0x214905);
    }
    _0x225b0e.Q.value = q;
    const _0x17e405 = _0x1f05b2(_0xb163db, _0x296bfb, _0x3789a4, _0x1f1f21, _0x214905, _0x2b5063);
    _0xcce464.connect(_0x225b0e).connect(_0x17e405);
    _0xcce464.onended = () => _0x17e405.disconnect();
    _0xcce464.start(_0x3789a4, Math.random() * _0x2248b8.duration);
    _0xcce464.stop(_0x3789a4 + _0x214905 + 0.01);
    return _0x3789a4 + _0x214905;
  }
  function _0x64dfbd(_0x46326c, _0x572089, _0x55a12e, {
    type = "sine",
    f0: _0x20f7b4,
    f1 = _0x20f7b4,
    dur: _0x3541a7,
    gain: _0x3cc5e,
    attack: _0x40a77d
  }) {
    const _0x437cf2 = _0x46326c.createOscillator();
    _0x437cf2.type = type;
    _0x437cf2.frequency.setValueAtTime(_0x20f7b4, _0x55a12e);
    if (f1 !== _0x20f7b4) {
      _0x437cf2.frequency.exponentialRampToValueAtTime(f1, _0x55a12e + _0x3541a7);
    }
    const _0x2211ff = _0x1f05b2(_0x46326c, _0x572089, _0x55a12e, _0x3cc5e, _0x3541a7, _0x40a77d);
    _0x437cf2.connect(_0x2211ff);
    _0x437cf2.onended = () => _0x2211ff.disconnect();
    _0x437cf2.start(_0x55a12e);
    _0x437cf2.stop(_0x55a12e + _0x3541a7 + 0.01);
    return _0x55a12e + _0x3541a7;
  }
  function _0x554ed4(_0xc55858, _0x33c2d4, _0x3d1920, _0x3c1aa9, _0x2c776d, _0x53b051) {
    const _0x5ed16c = _0x1869c6.has(_0x2c776d);
    const _0x457f44 = _0x2c776d === "Enter" || _0x2c776d === "NumpadEnter";
    const _0x29063c = _0x5ed16c ? 0.65 : 1;
    let _0x4aba12 = _0x3d1920;
    const _0xb03bdd = (_0x3e3e38, _0x46ef4e, _0x58011d) => {
      _0x4aba12 = Math.max(_0x4aba12, _0x46ef4e(_0xc55858, _0x33c2d4, _0x3e3e38, _0x58011d));
    };
    if (_0x3c1aa9 === "blue") {
      if (_0x53b051) {
        _0xb03bdd(_0x3d1920, _0x2e7b68, {
          type: "highpass",
          freq: _0xabfa74(_0x29063c * 4200),
          dur: 0.012,
          gain: _0xabfa74(0.5)
        });
        _0xb03bdd(_0x3d1920 + 0.01, _0x2e7b68, {
          type: "bandpass",
          freq: _0xabfa74(_0x29063c * 1300),
          q: 1.5,
          dur: _0x5ed16c ? 0.05 : 0.03,
          gain: _0xabfa74(0.35)
        });
        if (_0x5ed16c) {
          _0xb03bdd(_0x3d1920 + 0.03, _0x2e7b68, {
            type: "bandpass",
            freq: _0xabfa74(2400),
            q: 3,
            dur: 0.03,
            gain: 0.12
          });
        }
      } else {
        _0xb03bdd(_0x3d1920, _0x2e7b68, {
          type: "highpass",
          freq: _0xabfa74(_0x29063c * 3600),
          dur: 0.008,
          gain: _0xabfa74(0.25)
        });
        _0xb03bdd(_0x3d1920 + 0.006, _0x2e7b68, {
          type: "bandpass",
          freq: _0xabfa74(_0x29063c * 1600),
          q: 1.5,
          dur: 0.02,
          gain: 0.12
        });
      }
    } else if (_0x3c1aa9 === "red") {
      if (_0x53b051) {
        _0xb03bdd(_0x3d1920, _0x2e7b68, {
          type: "lowpass",
          freq: _0xabfa74(_0x29063c * 900),
          dur: _0x5ed16c ? 0.05 : 0.035,
          gain: _0xabfa74(0.4)
        });
        _0xb03bdd(_0x3d1920, _0x64dfbd, {
          f0: _0xabfa74(_0x29063c * 230),
          f1: _0x29063c * 150,
          dur: _0x5ed16c ? 0.07 : 0.045,
          gain: _0xabfa74(0.35)
        });
        if (_0x5ed16c) {
          _0xb03bdd(_0x3d1920 + 0.035, _0x2e7b68, {
            type: "bandpass",
            freq: _0xabfa74(1800),
            q: 3,
            dur: 0.025,
            gain: 0.06
          });
        }
      } else {
        _0xb03bdd(_0x3d1920, _0x2e7b68, {
          type: "lowpass",
          freq: _0xabfa74(_0x29063c * 1300),
          dur: 0.02,
          gain: 0.08
        });
      }
    } else if (_0x3c1aa9 === "typewriter") {
      if (!_0x53b051) {
        return _0x3d1920;
      }
      _0xb03bdd(_0x3d1920, _0x2e7b68, {
        type: "bandpass",
        freq: _0xabfa74(_0x29063c * 2500),
        q: 2,
        dur: 0.02,
        gain: _0xabfa74(0.9)
      });
      _0xb03bdd(_0x3d1920, _0x2e7b68, {
        type: "lowpass",
        freq: 320,
        dur: 0.04,
        gain: 0.4
      });
      _0xb03bdd(_0x3d1920, _0x64dfbd, {
        f0: _0xabfa74(3300),
        dur: 0.05,
        gain: 0.04
      });
      if (_0x457f44) {
        _0xb03bdd(_0x3d1920 + 0.04, _0x64dfbd, {
          f0: 2100,
          dur: 1,
          gain: 0.22,
          attack: 0.003
        });
        _0xb03bdd(_0x3d1920 + 0.04, _0x64dfbd, {
          f0: 4200,
          dur: 0.5,
          gain: 0.06,
          attack: 0.003
        });
        _0xb03bdd(_0x3d1920 + 0.12, _0x2e7b68, {
          type: "bandpass",
          freq: 700,
          sweep: 2200,
          q: 4,
          dur: 0.35,
          gain: 0.18,
          attack: 0.05
        });
      }
    } else if (_0x3c1aa9 === "paw") {
      if (!_0x53b051) {
        return _0x3d1920;
      }
      const _0x1817db = _0xabfa74(_0x5ed16c ? 420 : 620, 0.08);
      const _0x13d7c1 = _0x5ed16c ? 0.09 : 0.06;
      _0xb03bdd(_0x3d1920, _0x64dfbd, {
        f0: _0x1817db,
        f1: _0x1817db * 0.42,
        dur: _0x13d7c1,
        gain: 0.6
      });
      _0xb03bdd(_0x3d1920, _0x2e7b68, {
        type: "lowpass",
        freq: 1400,
        dur: 0.025,
        gain: 0.12,
        attack: 0.003
      });
      if (_0x457f44) {
        _0xb03bdd(_0x3d1920 + 0.07, _0x64dfbd, {
          f0: _0x1817db * 1.3,
          f1: _0x1817db * 0.55,
          dur: 0.09,
          gain: 0.5
        });
      }
    } else if (_0x3c1aa9 === "bubble") {
      if (!_0x53b051) {
        return _0x3d1920;
      }
      const _0x26ba5d = _0xabfa74(_0x5ed16c ? 300 : 420, 0.1);
      const _0x3952ce = _0x5ed16c ? 0.07 : 0.05;
      for (let _0x242d37 = 0; _0x242d37 < (_0x457f44 ? 3 : 1); _0x242d37++) {
        _0xb03bdd(_0x3d1920 + _0x242d37 * 0.06, _0x64dfbd, {
          f0: _0x26ba5d * (1 + _0x242d37 * 0.3),
          f1: _0x26ba5d * (1 + _0x242d37 * 0.3) * 2.4,
          dur: _0x3952ce,
          gain: _0x242d37 ? 0.45 : 0.55,
          attack: 0.004
        });
      }
    } else if (_0x3c1aa9 === "musicbox") {
      if (!_0x53b051) {
        return _0x3d1920;
      }
      const _0x511f20 = _0x457f44 ? [0, 4, 7, 12] : [_0x30b8d9[Math.floor(Math.random() * _0x30b8d9.length)] - (_0x5ed16c ? 12 : 0)];
      const _0x350178 = _0x457f44 ? 0.6 : 0.35;
      _0x511f20.forEach((_0x5d046e, _0x3bc518) => {
        const _0x5b7576 = _0x4f78a7 * Math.pow(2, _0x5d046e / 12);
        _0xb03bdd(_0x3d1920 + _0x3bc518 * 0.07, _0x64dfbd, {
          f0: _0x5b7576,
          dur: _0x350178,
          gain: 0.32
        });
        _0xb03bdd(_0x3d1920 + _0x3bc518 * 0.07, _0x64dfbd, {
          f0: _0x5b7576 * 3,
          dur: _0x350178 * 0.4,
          gain: 0.06
        });
      });
    }
    return _0x4aba12;
  }
  K.sound = {
    enabled: false,
    keys: "off",
    volume: 0.6,
    voice: _0x554ed4,
    purr(_0x3eef05, _0x109cc1) {
      if (_0x1ead80) {
        _0x1ead80.gain.value = this.volume;
      }
      if (!this.enabled || _0x3eef05 <= 0.01) {
        if (_0xca00a9) {
          _0xca00a9.gain.setTargetAtTime(0, _0x212bb1.currentTime, 0.08);
        }
        return;
      }
      if (!_0x3c0761()) {
        return;
      }
      if (!_0xca00a9) {
        _0x561ad6();
      }
      if (_0x212bb1.state === "suspended") {
        _0x212bb1.resume().catch(() => {});
      }
      const _0x4c93ca = 0.6 + Math.max(0, Math.sin(_0x109cc1 * Math.PI * 2)) * 0.4;
      _0xca00a9.gain.setTargetAtTime(_0x3eef05 * _0x4c93ca * 0.5, _0x212bb1.currentTime, 0.06);
    },
    key(_0x438771, _0xd80ecb) {
      if (this.keys === "off" || !_0x3c0761()) {
        return;
      }
      if (_0x212bb1.state === "suspended") {
        _0x212bb1.resume().catch(() => {});
      }
      _0x1ead80.gain.value = this.volume;
      const _0x1f769a = _0x212bb1.currentTime;
      _0x1018b2 = _0x1018b2.filter(_0x3c09af => _0x3c09af > _0x1f769a);
      if (_0x1018b2.length >= _0x58f8c5) {
        return;
      }
      const _0xf0c2f4 = _0x554ed4(_0x212bb1, _0x1ead80, _0x1f769a, this.keys, _0x438771, _0xd80ecb);
      if (_0xf0c2f4 > _0x1f769a) {
        _0x1018b2.push(_0xf0c2f4);
      }
    },
    get sounding() {
      if (_0x212bb1) {
        return _0x1018b2.filter(_0x2bab02 => _0x2bab02 > _0x212bb1.currentTime).length;
      } else {
        return 0;
      }
    }
  };
})();