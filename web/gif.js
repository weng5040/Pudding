'use strict';

(() => {
  const _0x3ec8a6 = (_0x2d4839, _0xcacc23, _0xfe6880) => _0x2d4839 >> 3 << 10 | _0xcacc23 >> 3 << 5 | _0xfe6880 >> 3;
  function _0x10181a(_0x220679) {
    const _0x4ed09e = new Uint32Array(32768);
    for (const _0x1541ec of _0x220679) {
      for (let _0x419920 = 0; _0x419920 < _0x1541ec.length; _0x419920 += 8) {
        _0x4ed09e[_0x3ec8a6(_0x1541ec[_0x419920], _0x1541ec[_0x419920 + 1], _0x1541ec[_0x419920 + 2])]++;
      }
    }
    const _0x5c672e = [];
    for (let _0x49e820 = 0; _0x49e820 < _0x4ed09e.length; _0x49e820++) {
      if (_0x4ed09e[_0x49e820]) {
        _0x5c672e.push(_0x49e820);
      }
    }
    const _0x53b9c7 = (_0x5d5e95, _0x1e7e0c) => _0x5d5e95 >> 10 - _0x1e7e0c * 5 & 31;
    let _0x400d5a = [_0x5c672e];
    while (_0x400d5a.length < 256) {
      let _0x58b269 = -1;
      let _0x4ddb19 = 0;
      let _0x1d3f0a = 0;
      _0x400d5a.forEach((_0x517090, _0x27af29) => {
        if (_0x517090.length < 2) {
          return;
        }
        for (let _0x4350df = 0; _0x4350df < 3; _0x4350df++) {
          let _0x3c1d06 = 31;
          let _0x239ea5 = 0;
          let _0x1042b7 = 0;
          for (const _0x5c54c9 of _0x517090) {
            const _0x22904e = _0x53b9c7(_0x5c54c9, _0x4350df);
            _0x3c1d06 = Math.min(_0x3c1d06, _0x22904e);
            _0x239ea5 = Math.max(_0x239ea5, _0x22904e);
            _0x1042b7 += _0x4ed09e[_0x5c54c9];
          }
          const _0x4faecf = (_0x239ea5 - _0x3c1d06) * Math.sqrt(_0x1042b7);
          if (_0x4faecf > _0x4ddb19) {
            _0x4ddb19 = _0x4faecf;
            _0x58b269 = _0x27af29;
            _0x1d3f0a = _0x4350df;
          }
        }
      });
      if (_0x58b269 < 0) {
        break;
      }
      const _0x1200be = _0x400d5a[_0x58b269].sort((_0x5d9083, _0x192fa1) => _0x53b9c7(_0x5d9083, _0x1d3f0a) - _0x53b9c7(_0x192fa1, _0x1d3f0a));
      let _0x3a694d = 0;
      let _0x465d0d = 0;
      let _0x17d48f = 1;
      for (const _0xfbffc6 of _0x1200be) {
        _0x3a694d += _0x4ed09e[_0xfbffc6];
      }
      for (let _0x403392 = 0; _0x403392 < _0x1200be.length - 1; _0x403392++) {
        _0x465d0d += _0x4ed09e[_0x1200be[_0x403392]];
        if (_0x465d0d >= _0x3a694d / 2) {
          _0x17d48f = _0x403392 + 1;
          break;
        }
      }
      _0x400d5a.splice(_0x58b269, 1, _0x1200be.slice(0, _0x17d48f), _0x1200be.slice(_0x17d48f));
    }
    const _0x4ea48d = _0x400d5a.map(_0xda76e9 => {
      let _0x4f820d = 0;
      let _0x329470 = 0;
      let _0x585316 = 0;
      let _0x36c6f3 = 0;
      for (const _0x12112a of _0xda76e9) {
        const _0x51dfbc = _0x4ed09e[_0x12112a];
        _0x4f820d += _0x53b9c7(_0x12112a, 0) * _0x51dfbc;
        _0x329470 += _0x53b9c7(_0x12112a, 1) * _0x51dfbc;
        _0x585316 += _0x53b9c7(_0x12112a, 2) * _0x51dfbc;
        _0x36c6f3 += _0x51dfbc;
      }
      return [_0x4f820d / _0x36c6f3 * 8.226, _0x329470 / _0x36c6f3 * 8.226, _0x585316 / _0x36c6f3 * 8.226].map(_0x296418 => Math.min(255, Math.round(_0x296418)));
    });
    while (_0x4ea48d.length < 256) {
      _0x4ea48d.push([0, 0, 0]);
    }
    const _0x4a693a = new Int16Array(32768).fill(-1);
    const _0x1221cb = _0x109cd1 => {
      if (_0x4a693a[_0x109cd1] >= 0) {
        return _0x4a693a[_0x109cd1];
      }
      const _0x44bbdf = _0x53b9c7(_0x109cd1, 0) * 8.226;
      const _0x76e4f = _0x53b9c7(_0x109cd1, 1) * 8.226;
      const _0x55a464 = _0x53b9c7(_0x109cd1, 2) * 8.226;
      let _0x502506 = 0;
      let _0x596015 = Infinity;
      for (let _0x3aca0a = 0; _0x3aca0a < _0x400d5a.length; _0x3aca0a++) {
        const _0x2bb5e4 = _0x4ea48d[_0x3aca0a];
        const _0x2661f8 = (_0x2bb5e4[0] - _0x44bbdf) ** 2 + (_0x2bb5e4[1] - _0x76e4f) ** 2 + (_0x2bb5e4[2] - _0x55a464) ** 2;
        if (_0x2661f8 < _0x596015) {
          _0x596015 = _0x2661f8;
          _0x502506 = _0x3aca0a;
        }
      }
      return _0x4a693a[_0x109cd1] = _0x502506;
    };
    return {
      colors: _0x4ea48d,
      nearest: _0x1221cb
    };
  }
  function _0x3262f5(_0x222b02, _0x19efb1) {
    const _0x547fe2 = 8;
    const _0x592f99 = 256;
    const _0x5c9cb0 = 257;
    _0x19efb1.push(_0x547fe2);
    const _0x35d0ce = [];
    let _0x360fea = 0;
    let _0x59b2e9 = 0;
    let _0x47b785 = _0x547fe2 + 1;
    const _0x31bda0 = _0x5e1513 => {
      _0x360fea |= _0x5e1513 << _0x59b2e9;
      _0x59b2e9 += _0x47b785;
      while (_0x59b2e9 >= 8) {
        _0x35d0ce.push(_0x360fea & 255);
        _0x360fea >>>= 8;
        _0x59b2e9 -= 8;
      }
    };
    let _0x3d19a1 = new Map();
    let _0x231302 = _0x5c9cb0 + 1;
    _0x31bda0(_0x592f99);
    let _0x21a9ba = _0x222b02[0];
    for (let _0x33f4d2 = 1; _0x33f4d2 < _0x222b02.length; _0x33f4d2++) {
      const _0x46ec3d = _0x222b02[_0x33f4d2];
      const _0x5d465a = _0x21a9ba << 8 | _0x46ec3d;
      const _0x5f4d6e = _0x3d19a1.get(_0x5d465a);
      if (_0x5f4d6e !== undefined) {
        _0x21a9ba = _0x5f4d6e;
        continue;
      }
      _0x31bda0(_0x21a9ba);
      if (_0x231302 < 4096) {
        _0x3d19a1.set(_0x5d465a, _0x231302++);
        if (_0x231302 > 1 << _0x47b785 && _0x47b785 < 12) {
          _0x47b785++;
        }
      } else {
        _0x31bda0(_0x592f99);
        _0x3d19a1 = new Map();
        _0x231302 = _0x5c9cb0 + 1;
        _0x47b785 = _0x547fe2 + 1;
      }
      _0x21a9ba = _0x46ec3d;
    }
    _0x31bda0(_0x21a9ba);
    _0x31bda0(_0x5c9cb0);
    if (_0x59b2e9 > 0) {
      _0x35d0ce.push(_0x360fea & 255);
    }
    for (let _0x35256c = 0; _0x35256c < _0x35d0ce.length; _0x35256c += 255) {
      const _0x3977b6 = _0x35d0ce.slice(_0x35256c, _0x35256c + 255);
      _0x19efb1.push(_0x3977b6.length, ..._0x3977b6);
    }
    _0x19efb1.push(0);
  }
  K.gif = {
    encode(_0x31ef85, _0x3a9a3e, _0xc8e8, _0x5762e5) {
      const {
        colors: _0x29ef97,
        nearest: _0x598b9d
      } = _0x10181a(_0x31ef85);
      const _0x2a9d22 = [];
      const _0x1a8d76 = _0x49c22b => _0x2a9d22.push(_0x49c22b & 255, _0x49c22b >> 8);
      _0x2a9d22.push(...[..."GIF89a"].map(_0x4104c8 => _0x4104c8.charCodeAt(0)));
      _0x1a8d76(_0x3a9a3e);
      _0x1a8d76(_0xc8e8);
      _0x2a9d22.push(247, 0, 0);
      for (const _0x43a8d1 of _0x29ef97) {
        _0x2a9d22.push(..._0x43a8d1);
      }
      _0x2a9d22.push(33, 255, 11, ...[..."NETSCAPE2.0"].map(_0x1d978e => _0x1d978e.charCodeAt(0)), 3, 1, 0, 0, 0);
      for (const _0x430ea7 of _0x31ef85) {
        _0x2a9d22.push(33, 249, 4, 4, _0x5762e5 & 255, _0x5762e5 >> 8, 0, 0);
        _0x2a9d22.push(44);
        _0x1a8d76(0);
        _0x1a8d76(0);
        _0x1a8d76(_0x3a9a3e);
        _0x1a8d76(_0xc8e8);
        _0x2a9d22.push(0);
        const _0x2b6f88 = new Uint8Array(_0x3a9a3e * _0xc8e8);
        for (let _0x1f643e = 0, _0xfd6711 = 0; _0xfd6711 < _0x2b6f88.length; _0x1f643e += 4, _0xfd6711++) {
          _0x2b6f88[_0xfd6711] = _0x598b9d(_0x3ec8a6(_0x430ea7[_0x1f643e], _0x430ea7[_0x1f643e + 1], _0x430ea7[_0x1f643e + 2]));
        }
        _0x3262f5(_0x2b6f88, _0x2a9d22);
      }
      _0x2a9d22.push(59);
      return new Uint8Array(_0x2a9d22);
    }
  };
})();