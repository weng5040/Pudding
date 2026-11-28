'use strict';

(() => {
  const _0x4f4ec3 = ["keys", "pets", "petSec", "napSec", "pushes", "breaks", "focus", "blinks"];
  const _0x17edc3 = 35;
  const _0x3e86f4 = [[0, "刚认识"], [15, "混熟了"], [50, "亲近"], [120, "黏你"], [300, "家人"]];
  const _0xda1fcc = ["2026-02-17", "2027-02-06", "2028-01-26", "2029-02-13", "2030-02-03", "2031-01-23", "2032-02-11", "2033-01-31", "2034-02-19", "2035-02-08"];
  const _0x20f768 = _0x339d20 => String(_0x339d20).padStart(2, "0");
  const _0x20b5cd = (_0x292338 = new Date()) => `${_0x292338.getFullYear()}-${_0x20f768(_0x292338.getMonth() + 1)}-${_0x20f768(_0x292338.getDate())}`;
  const _0x5da486 = () => ({
    v: 1,
    firstMet: _0x20b5cd(),
    lastSeen: Date.now(),
    bond: 0,
    days: {}
  });
  let _0x289ed5 = _0x5da486();
  let _0x46d081 = false;
  let _0x23ac30 = false;
  let _0x3472af = 0;
  let _0x580507 = true;
  const _0x56c652 = _0x3db20e => typeof _0x3db20e === "number" && isFinite(_0x3db20e) && _0x3db20e >= 0 ? _0x3db20e : 0;
  function _0x167a23() {
    const _0x2c3f32 = _0x20b5cd();
    if (!_0x289ed5.days[_0x2c3f32]) {
      _0x289ed5.days[_0x2c3f32] = Object.fromEntries(_0x4f4ec3.map(_0x54a4d8 => [_0x54a4d8, 0]));
      const _0x39f787 = Object.keys(_0x289ed5.days).sort();
      while (_0x39f787.length > _0x17edc3) {
        delete _0x289ed5.days[_0x39f787.shift()];
      }
    }
    return _0x289ed5.days[_0x2c3f32];
  }
  function _0x5c4fbc(_0x1bc277) {
    window.webkit?.messageHandlers?.cat?.postMessage(_0x1bc277);
  }
  K.life = {
    dayKey: _0x20b5cd,
    get mem() {
      return _0x289ed5;
    },
    load(_0x4afa3a) {
      const _0x4c7ed0 = _0x5da486();
      if (_0x4afa3a && typeof _0x4afa3a === "object") {
        if (/^\d{4}-\d\d-\d\d$/.test(_0x4afa3a.firstMet)) {
          _0x4c7ed0.firstMet = _0x4afa3a.firstMet;
        }
        _0x4c7ed0.lastSeen = _0x56c652(_0x4afa3a.lastSeen) || _0x4c7ed0.lastSeen;
        _0x4c7ed0.bond = _0x56c652(_0x4afa3a.bond);
        for (const [_0x4bc787, _0x234a84] of Object.entries(_0x4afa3a.days || {})) {
          if (!/^\d{4}-\d\d-\d\d$/.test(_0x4bc787) || !_0x234a84 || typeof _0x234a84 !== "object") {
            continue;
          }
          _0x4c7ed0.days[_0x4bc787] = Object.fromEntries(_0x4f4ec3.map(_0x356848 => [_0x356848, _0x56c652(_0x234a84[_0x356848])]));
        }
      }
      const _0x5b3f1a = _0x46d081 ? null : _0x289ed5;
      _0x289ed5 = _0x4c7ed0;
      if (_0x5b3f1a) {
        for (const [_0x206f58, _0x455e12] of Object.entries(_0x5b3f1a.days)) {
          const _0x2f44ec = _0x289ed5.days[_0x206f58] ||= Object.fromEntries(_0x4f4ec3.map(_0xd1399c => [_0xd1399c, 0]));
          for (const _0x578b40 of _0x4f4ec3) {
            _0x2f44ec[_0x578b40] += _0x455e12[_0x578b40];
          }
        }
      }
      _0x46d081 = true;
      return _0x4c7ed0;
    },
    setPersist(_0x52f9a7) {
      _0x580507 = _0x52f9a7;
    },
    add(_0xdc5fe7, _0x3619fe = 1) {
      _0x167a23()[_0xdc5fe7] += _0x3619fe;
      _0x23ac30 = true;
    },
    addBond(_0x193d42) {
      _0x289ed5.bond += _0x193d42;
      _0x23ac30 = true;
    },
    today: _0x167a23,
    level() {
      let _0x4c2784 = 0;
      while (_0x4c2784 + 1 < _0x3e86f4.length && _0x289ed5.bond >= _0x3e86f4[_0x4c2784 + 1][0]) {
        _0x4c2784++;
      }
      const [_0x78d55b, _0x17a55d] = _0x3e86f4[_0x4c2784];
      const _0x25721f = _0x3e86f4[_0x4c2784 + 1]?.[0];
      return {
        level: _0x4c2784 + 1,
        name: _0x17a55d,
        progress: _0x25721f ? (_0x289ed5.bond - _0x78d55b) / (_0x25721f - _0x78d55b) : 1,
        next: _0x25721f
      };
    },
    daysTogether() {
      const [_0x2ec394, _0xd25b81, _0x1b9990] = _0x289ed5.firstMet.split("-").map(Number);
      return Math.max(1, Math.floor((Date.now() - new Date(_0x2ec394, _0xd25b81 - 1, _0x1b9990).getTime()) / 86400000) + 1);
    },
    tick(_0xd46290 = false) {
      const _0x164d65 = Date.now();
      if (!_0x580507 || !_0x46d081 || !_0x23ac30 && !_0xd46290 || !_0xd46290 && _0x164d65 - _0x3472af < 60000) {
        return;
      }
      _0x289ed5.lastSeen = _0x164d65;
      _0x3472af = _0x164d65;
      _0x23ac30 = false;
      _0x5c4fbc({
        memory: _0x289ed5
      });
    },
    festival(_0x491605 = new Date()) {
      const _0x481d56 = _0x491605.getMonth() + 1;
      const _0x12cafa = _0x491605.getDate();
      const _0x457357 = _0x20b5cd(_0x491605);
      if (_0x481d56 === 12 && _0x12cafa >= 18 && _0x12cafa <= 26) {
        return "xmas";
      }
      if (_0x481d56 === 10 && _0x12cafa >= 29 || _0x481d56 === 11 && _0x12cafa === 1) {
        return "halloween";
      }
      for (const _0x4fa518 of _0xda1fcc) {
        const [_0x571f5d, _0x1c0f46, _0x508150] = _0x4fa518.split("-").map(Number);
        const _0x52c4c9 = (_0x491605 - new Date(_0x571f5d, _0x1c0f46 - 1, _0x508150)) / 86400000;
        if (_0x52c4c9 >= -3 && _0x52c4c9 < 8) {
          return "cny";
        }
      }
      if (_0x457357.slice(5) === _0x289ed5.firstMet.slice(5) && _0x457357 !== _0x289ed5.firstMet) {
        return "birthday";
      }
      return null;
    },
    winter(_0x13e79d = new Date()) {
      return [12, 1, 2].includes(_0x13e79d.getMonth() + 1);
    }
  };
})();