'use strict';

const CUSTOM_SCHEMA = [{
  group: "颜色",
  part: "colors",
  items: [{
    key: "fur",
    label: "毛色",
    type: "color",
    def: "#f2a65e"
  }, {
    key: "light",
    label: "浅色（口鼻、围兜、白袜）",
    type: "color",
    def: "#fff1dc"
  }, {
    key: "stripe",
    label: "花纹颜色（条纹、斑点、头顶色块）",
    type: "color",
    def: "#d0752f"
  }, {
    key: "patchA",
    label: "三花色块一",
    type: "color",
    def: "#ee9c4f"
  }, {
    key: "patchB",
    label: "三花色块二",
    type: "color",
    def: "#3a302b"
  }, {
    key: "point",
    label: "重点色",
    type: "color",
    def: "#5a3f31"
  }, {
    key: "inner",
    label: "内耳",
    type: "color",
    def: "#f7b9a8"
  }, {
    key: "nose",
    label: "鼻子",
    type: "color",
    def: "#ef8a80"
  }, {
    key: "paw",
    label: "爪子",
    type: "color",
    def: "#fff6e8"
  }, {
    key: "pad",
    label: "肉垫",
    type: "color",
    def: "#f19aa6"
  }, {
    key: "eyeL",
    label: "左边的眼睛",
    type: "color",
    def: "#93c255"
  }, {
    key: "eyeR",
    label: "右边的眼睛",
    type: "color",
    def: "#93c255"
  }, {
    key: "rim",
    label: "外描边",
    type: "color",
    def: "#fff8ea",
    hint: "围着整只猫的那圈线。深色猫用浅色，浅色猫用深一点的颜色更清楚。"
  }]
}, {
  group: "花纹",
  part: "marks",
  items: [{
    key: "stripes",
    label: "虎斑条纹",
    type: "toggle",
    def: true
  }, {
    key: "spots",
    label: "斑点",
    type: "toggle",
    def: false,
    hint: "身上和尾巴上的豹纹点，用花纹颜色。"
  }, {
    key: "van",
    label: "头顶色块",
    type: "toggle",
    def: false,
    hint: "头顶、耳朵和尾巴是花纹颜色，像土耳其梵猫。"
  }, {
    key: "muzzle",
    label: "浅色口鼻",
    type: "toggle",
    def: true
  }, {
    key: "bib",
    label: "浅色围兜",
    type: "toggle",
    def: true
  }, {
    key: "tuxedo",
    label: "燕尾服（脸中间一道白、胸口白）",
    type: "toggle",
    def: false
  }, {
    key: "socks",
    label: "白袜（前腿下半截浅色）",
    type: "toggle",
    def: false
  }, {
    key: "calico",
    label: "三花色块",
    type: "toggle",
    def: false
  }, {
    key: "points",
    label: "重点色（脸、耳朵、腿、尾巴）",
    type: "toggle",
    def: false
  }, {
    key: "inner",
    label: "内耳颜色",
    type: "toggle",
    def: true
  }, {
    key: "face",
    label: "鼻子和嘴",
    type: "toggle",
    def: true,
    hint: "黑猫的鼻子和嘴看不清，内置的黑猫就没画。"
  }, {
    key: "cheek",
    label: "淡淡的脸红",
    type: "toggle",
    def: true
  }]
}, {
  group: "体型",
  part: "shape",
  items: [{
    key: "head",
    label: "头",
    type: "range",
    min: 0.85,
    max: 1.2,
    step: 0.05,
    def: 1
  }, {
    key: "girth",
    label: "胖瘦",
    type: "range",
    min: 0.88,
    max: 1.18,
    step: 0.02,
    def: 1
  }, {
    key: "ears",
    label: "耳朵",
    type: "range",
    min: 0.8,
    max: 1.5,
    step: 0.05,
    def: 1
  }, {
    key: "eyes",
    label: "眼睛",
    type: "range",
    min: 0.8,
    max: 1.3,
    step: 0.05,
    def: 1
  }, {
    key: "tail",
    label: "尾巴粗细",
    type: "range",
    min: 0.7,
    max: 1.5,
    step: 0.05,
    def: 1
  }]
}];
const CUSTOM_MAX = 8;
function CUSTOM_FROM(_0x37bff7) {
  const _0x3658e6 = COATS[_0x37bff7] || COATS.black;
  const _0x5ea334 = EYES[_0x3658e6.eye] || EYES.gold;
  const _0x5ef6df = _0x4ce4a3 => CUSTOM_SCHEMA.flatMap(_0x1ca4d8 => _0x1ca4d8.items).find(_0x3a4bf0 => _0x3a4bf0.key === _0x4ce4a3).def;
  return CUSTOM_SANITIZE({
    colors: {
      fur: _0x3658e6.fur,
      light: _0x3658e6.light || _0x3658e6.fur,
      stripe: _0x3658e6.tabby || CUSTOM_MIX(_0x3658e6.fur, "#000000", 0.25),
      patchA: _0x3658e6.patchA || _0x5ef6df("patchA"),
      patchB: _0x3658e6.patchB || _0x5ef6df("patchB"),
      point: _0x3658e6.point || _0x5ef6df("point"),
      inner: _0x3658e6.inner || _0x3658e6.fur,
      nose: _0x3658e6.nose || "#2a2a2a",
      paw: _0x3658e6.paw,
      pad: _0x3658e6.pad || _0x5ef6df("pad"),
      eyeL: _0x5ea334,
      eyeR: _0x5ea334,
      rim: _0x3658e6.rim
    },
    marks: {
      stripes: !!_0x3658e6.tabby && !!_0x3658e6.striped,
      spots: false,
      van: false,
      muzzle: !!_0x3658e6.muzzle,
      bib: !!_0x3658e6.bib,
      tuxedo: !!_0x3658e6.tuxedo,
      socks: false,
      calico: !!_0x3658e6.calico,
      points: !!_0x3658e6.points,
      inner: !!_0x3658e6.innerAmt,
      face: !!_0x3658e6.nose,
      cheek: !!_0x3658e6.cheek
    },
    shape: {
      ears: _0x3658e6.ears || 1
    }
  });
}
const CUSTOM_SANITIZE = _0x1468d2 => SCHEMA_SANITIZE(CUSTOM_SCHEMA, _0x1468d2, "我的猫");
function SCHEMA_SANITIZE(_0x288e6e, _0x2863c6, _0x29734b) {
  _0x2863c6 = _0x2863c6 && typeof _0x2863c6 === "object" ? _0x2863c6 : {};
  const _0x199b99 = {
    id: typeof _0x2863c6.id === "string" && /^[A-Za-z0-9]{1,16}$/.test(_0x2863c6.id) ? _0x2863c6.id : "",
    name: typeof _0x2863c6.name === "string" && _0x2863c6.name.trim() ? _0x2863c6.name.trim().slice(0, 20) : _0x29734b
  };
  for (const _0x136a67 of _0x288e6e) {
    const _0x3f844d = _0x2863c6[_0x136a67.part] && typeof _0x2863c6[_0x136a67.part] === "object" ? _0x2863c6[_0x136a67.part] : {};
    _0x199b99[_0x136a67.part] ||= {};
    for (const _0x4ce67d of _0x136a67.items) {
      const _0x51fe33 = _0x3f844d[_0x4ce67d.key];
      _0x199b99[_0x136a67.part][_0x4ce67d.key] = _0x4ce67d.type === "color" ? typeof _0x51fe33 === "string" && /^#[0-9a-f]{6}$/i.test(_0x51fe33) ? _0x51fe33.toLowerCase() : _0x4ce67d.def : _0x4ce67d.type === "toggle" ? typeof _0x51fe33 === "boolean" ? _0x51fe33 : _0x4ce67d.def : typeof _0x51fe33 === "number" && isFinite(_0x51fe33) ? Math.min(_0x4ce67d.max, Math.max(_0x4ce67d.min, _0x51fe33)) : _0x4ce67d.def;
    }
  }
  return _0x199b99;
}
function CUSTOM_MIX(_0x2db03d, _0x15af0a, _0x2bf728) {
  const _0x1b429f = (_0x49bcec, _0x2246aa) => parseInt(_0x49bcec.slice(1 + _0x2246aa * 2, 3 + _0x2246aa * 2), 16);
  return "#" + [0, 1, 2].map(_0x3f81f9 => Math.round(_0x1b429f(_0x2db03d, _0x3f81f9) + (_0x1b429f(_0x15af0a, _0x3f81f9) - _0x1b429f(_0x2db03d, _0x3f81f9)) * _0x2bf728).toString(16).padStart(2, "0")).join("");
}
function CUSTOM_LUMA(_0xd2fd31) {
  const _0x2bfc36 = _0x597fb6 => parseInt(_0xd2fd31.slice(1 + _0x597fb6 * 2, 3 + _0x597fb6 * 2), 16) / 255;
  return _0x2bfc36(0) * 0.299 + _0x2bfc36(1) * 0.587 + _0x2bfc36(2) * 0.114;
}
function CUSTOM_DERIVE(_0x5a16ce) {
  const {
    colors: _0x559c31,
    marks: _0x107b37
  } = _0x5a16ce;
  const _0x409c01 = CUSTOM_LUMA(_0x559c31.fur) < 0.2;
  const _0x5e03f6 = CUSTOM_LUMA(_0x559c31.fur) > 0.8;
  const _0x203bba = _0x456b1f => CUSTOM_MIX(_0x559c31.fur, "#3a2414", _0x456b1f);
  return {
    fur: _0x559c31.fur,
    light: _0x559c31.light,
    tabby: _0x559c31.stripe,
    striped: _0x107b37.stripes,
    patchA: _0x559c31.patchA,
    patchB: _0x559c31.patchB,
    point: _0x559c31.point,
    rim: _0x559c31.rim,
    ink: _0x409c01 ? _0x559c31.fur : _0x203bba(_0x5e03f6 ? 0.4 : 0.35),
    arm: _0x409c01 ? "#8a8984" : _0x203bba(_0x5e03f6 ? 0.3 : 0.28),
    lid: _0x409c01 ? null : _0x203bba(0.6),
    paw: _0x559c31.paw,
    pad: _0x559c31.pad,
    toe: CUSTOM_LUMA(_0x559c31.paw) < 0.3 ? CUSTOM_MIX(_0x559c31.paw, "#ffffff", 0.2) : CUSTOM_MIX(_0x559c31.paw, _0x559c31.fur, 0.35),
    whisker: _0x5e03f6 ? CUSTOM_MIX(_0x559c31.fur, "#000000", 0.28) : CUSTOM_MIX(_0x559c31.rim, "#ffffff", 0.5),
    nose: _0x107b37.face ? _0x559c31.nose : null,
    mouth: _0x107b37.face ? _0x409c01 ? "#9a8f88" : _0x203bba(0.5) : null,
    inner: _0x559c31.inner,
    muzzle: +_0x107b37.muzzle,
    bib: +_0x107b37.bib,
    tuxedo: +_0x107b37.tuxedo,
    calico: +_0x107b37.calico,
    points: +_0x107b37.points,
    innerAmt: +_0x107b37.inner,
    spots: +_0x107b37.spots,
    van: +_0x107b37.van,
    socks: +_0x107b37.socks,
    cheek: _0x107b37.cheek ? 0.3 : 0,
    shade: _0x409c01 ? 0 : 0.5,
    eyeL: _0x559c31.eyeL,
    eyeR: _0x559c31.eyeR,
    shape: _0x5a16ce.shape
  };
}
const BOARD_SCHEMA = [{
  group: "键盘",
  part: "colors",
  items: [{
    key: "case",
    label: "底座",
    type: "color",
    def: "#252523"
  }, {
    key: "letter",
    label: "字母键帽",
    type: "color",
    def: "#f8f7ef"
  }, {
    key: "mod",
    label: "功能键帽",
    type: "color",
    def: "#e0ddd2",
    hint: "Tab、大写、Shift、Ctrl、⌘、退格、方向键这些。"
  }, {
    key: "accent",
    label: "esc 和回车",
    type: "color",
    def: "#e9b064"
  }, {
    key: "hit",
    label: "按下时的亮色",
    type: "color",
    def: "#b9d84f",
    hint: "按下的键帽、鼠标左键和点击时桌上的波纹。"
  }]
}, {
  group: "鼠标",
  part: "colors",
  items: [{
    key: "mouse",
    label: "鼠标",
    type: "color",
    def: "#f8f7f0"
  }, {
    key: "wheel",
    label: "滚轮",
    type: "color",
    def: "#e9a94f"
  }, {
    key: "cable",
    label: "鼠标线",
    type: "color",
    def: "#2a2a27",
    hint: "菜单里关掉「鼠标线」就不显示。"
  }]
}];
const BOARD_MAX = 8;
const BOARD_BASES = {
  cream: ["#f8f7ef", "#e0ddd2", "#e9b064", "#252523"],
  dark: ["#4a4a46", "#383835", "#e9b064", "#1b1b1a"],
  pink: ["#fdeef2", "#f6cdd9", "#ee8fb4", "#6b3f4e"],
  mint: ["#eef8f2", "#c9e8d9", "#72c3a1", "#2f4a40"]
};
function BOARD_FROM(_0x42cb6d) {
  const [_0x491088, _0x5c94b4, _0x3c99ff, _0x23c80e] = BOARD_BASES[_0x42cb6d] || BOARD_BASES.cream;
  return BOARD_SANITIZE({
    colors: {
      letter: _0x491088,
      mod: _0x5c94b4,
      accent: _0x3c99ff,
      case: _0x23c80e
    }
  });
}
const BOARD_SANITIZE = _0x5bdabd => SCHEMA_SANITIZE(BOARD_SCHEMA, _0x5bdabd, "我的键盘");
function BOARD_DERIVE(_0x5e1590) {
  const _0x3bbc1d = _0x5e1590.colors;
  const _0x22e5a6 = _0x957f97 => CUSTOM_MIX(_0x957f97, "#000000", 0.1 + (1 - CUSTOM_LUMA(_0x957f97)) * 0.18);
  return {
    tops: [_0x3bbc1d.letter, _0x3bbc1d.mod, _0x3bbc1d.accent],
    sides: [_0x3bbc1d.letter, _0x3bbc1d.mod, _0x3bbc1d.accent].map(_0x22e5a6),
    case: _0x3bbc1d.case,
    plate: CUSTOM_LUMA(_0x3bbc1d.case) > 0.6 ? CUSTOM_MIX(_0x3bbc1d.case, "#000000", 0.06) : CUSTOM_MIX(_0x3bbc1d.case, "#ffffff", 0.05),
    hit: _0x3bbc1d.hit,
    mouse: {
      body: _0x3bbc1d.mouse,
      lit: CUSTOM_MIX(_0x3bbc1d.mouse, _0x3bbc1d.hit, 0.55),
      wheel: _0x3bbc1d.wheel,
      cable: _0x3bbc1d.cable,
      hit: _0x3bbc1d.hit
    }
  };
}