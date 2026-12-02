// ============================================================================
// 自定义配色（custom）—— 猫的花色与键盘配色的「表单定义 + 清洗 + 派生」
// ============================================================================
//
// 【模块职责】
// 设置页允许用户自定义猫的花色（custom.html）与键盘配色。
// 这个文件不画任何东西，只做三件事：
//   1. 用 SCHEMA 描述「有哪些可调项、取值范围、默认值」（设置页据此自动生成表单）；
//   2. 把用户存的（可能损坏的）数据清洗成合法值（SANITIZE）；
//   3. 把合法值派生成渲染真正需要的完整调色板（DERIVE）。
//
// 【为什么要分「清洗」和「派生」两步】
// 清洗后的数据要落盘（存进设置），所以必须小、稳定、只含用户真正选的东西；
// 派生出来的颜色（比如描边色、肉垫高光色、阴影色）都是算出来的，不该存。
// 这样以后改派生规则时，老用户的存档依然有效。
//
// 【两套并行的定义】结构与代码完全同构，只是作用对象不同：
//   CUSTOM_*  —— 猫：毛色 / 花纹开关 / 体型
//   BOARD_*   —— 键盘与鼠标配色
//
// 【谁在用】
//   custom.html  —— 用 SCHEMA 生成表单，用 FROM 取预设、SANITIZE 校验、MAX 限制数量
//   cat.js       —— 当 coat === 'custom' 时调 CUSTOM_DERIVE(CUSTOM_SANITIZE(...))
//                   当 board === 'custom' 时调 BOARD_DERIVE(BOARD_SANITIZE(...))
// 这些名字是全局的（不用 K 命名空间），因为 custom.js 要在 cat.js 之前加载。
// ============================================================================

// CUSTOM_SCHEMA：猫的自定义项定义表。设置页会按 group 分组渲染成表单。
// 每一项的字段含义（三套 SCHEMA 共用同一套约定）：
//   group  分组标题（中文，直接显示）
//   part   数据落在 custom 对象的哪个子对象下（colors / marks / shape）
//   items  该分组下的具体条目数组
// 每个 item：
//   key    字段名，同时是 colors/marks/shape 里的键
//   label  界面上的中文标签
//   type   'color' 取色器 / 'toggle' 开关 / 'range' 滑杆
//   def    默认值（清洗时的兜底，也是「恢复默认」用的值）
//   min/max/step  仅 range 用；hint 是可选的说明文字
'use strict';

const CUSTOM_SCHEMA = [{
  group: '颜色',
  part: 'colors',
  items: [{
    key: 'fur',
    label: '毛色',
    type: 'color',
    def: '#f2a65e'
  }, {
    key: 'light',
    label: '浅色（口鼻、围兜、白袜）',
    type: 'color',
    def: '#fff1dc'
  }, {
    key: 'stripe',
    label: '花纹颜色（条纹、斑点、头顶色块）',
    type: 'color',
    def: '#d0752f'
  }, {
    key: 'patchA',
    label: '三花色块一',
    type: 'color',
    def: '#ee9c4f'
  }, {
    key: 'patchB',
    label: '三花色块二',
    type: 'color',
    def: '#3a302b'
  }, {
    key: 'point',
    label: '重点色',
    type: 'color',
    def: '#5a3f31'
  }, {
    key: 'inner',
    label: '内耳',
    type: 'color',
    def: '#f7b9a8'
  }, {
    key: 'nose',
    label: '鼻子',
    type: 'color',
    def: '#ef8a80'
  }, {
    key: 'paw',
    label: '爪子',
    type: 'color',
    def: '#fff6e8'
  }, {
    key: 'pad',
    label: '肉垫',
    type: 'color',
    def: '#f19aa6'
  }, {
    key: 'eyeL',
    label: '左边的眼睛',
    type: 'color',
    def: '#93c255'
  }, {
    key: 'eyeR',
    label: '右边的眼睛',
    type: 'color',
    def: '#93c255'
  }, {
    key: 'rim',
    label: '外描边',
    type: 'color',
    def: '#fff8ea',
    hint: '围着整只猫的那圈线。深色猫用浅色，浅色猫用深一点的颜色更清楚。'
  }]
}, {
  group: '花纹',
  part: 'marks',
  items: [{
    key: 'stripes',
    label: '虎斑条纹',
    type: 'toggle',
    def: true
  }, {
    key: 'spots',
    label: '斑点',
    type: 'toggle',
    def: false,
    hint: '身上和尾巴上的豹纹点，用花纹颜色。'
  }, {
    key: 'van',
    label: '头顶色块',
    type: 'toggle',
    def: false,
    hint: '头顶、耳朵和尾巴是花纹颜色，像土耳其梵猫。'
  }, {
    key: 'muzzle',
    label: '浅色口鼻',
    type: 'toggle',
    def: true
  }, {
    key: 'bib',
    label: '浅色围兜',
    type: 'toggle',
    def: true
  }, {
    key: 'tuxedo',
    label: '燕尾服（脸中间一道白、胸口白）',
    type: 'toggle',
    def: false
  }, {
    key: 'socks',
    label: '白袜（前腿下半截浅色）',
    type: 'toggle',
    def: false
  }, {
    key: 'calico',
    label: '三花色块',
    type: 'toggle',
    def: false
  }, {
    key: 'points',
    label: '重点色（脸、耳朵、腿、尾巴）',
    type: 'toggle',
    def: false
  }, {
    key: 'inner',
    label: '内耳颜色',
    type: 'toggle',
    def: true
  }, {
    key: 'face',
    label: '鼻子和嘴',
    type: 'toggle',
    def: true,
    hint: '黑猫的鼻子和嘴看不清，内置的黑猫就没画。'
  }, {
    key: 'cheek',
    label: '淡淡的脸红',
    type: 'toggle',
    def: true
  }]
}, {
  group: '体型',
  part: 'shape',
  items: [{
    key: 'head',
    label: '头',
    type: 'range',
    min: 0.85,
    max: 1.2,
    step: 0.05,
    def: 1
  }, {
    key: 'girth',
    label: '胖瘦',
    type: 'range',
    min: 0.88,
    max: 1.18,
    step: 0.02,
    def: 1
  }, {
    key: 'ears',
    label: '耳朵',
    type: 'range',
    min: 0.8,
    max: 1.5,
    step: 0.05,
    def: 1
  }, {
    key: 'eyes',
    label: '眼睛',
    type: 'range',
    min: 0.8,
    max: 1.3,
    step: 0.05,
    def: 1
  }, {
    key: 'tail',
    label: '尾巴粗细',
    type: 'range',
    min: 0.7,
    max: 1.5,
    step: 0.05,
    def: 1
  }]
}];
// CUSTOM_MAX：最多能存几套自定义猫。超过后设置页会禁止再新建（避免存档无限膨胀）。
// 8 是个经验值：够用，且 localStorage 里放得下。
const CUSTOM_MAX = 8;
// CUSTOM_FROM(id)：把「内置猫」的花色转成一份自定义配置。
// 用途：用户点「以某只内置猫为模板」时，从 COATS 里取出该猫的字段，
// 补上 COATS 没写的项（用 SCHEMA 的 def 兜底），再走一遍清洗，
// 得到一份和手调出来完全同构的数据。
// 关键点：COATS 里的字段名和 SCHEMA 的 key 不完全一致（历史原因），
// 所以这里有一层显式映射，例如 coat.tabby → colors.stripe。
function CUSTOM_FROM(id) {
  // 取内置花色；找不到就退回黑猫（保证任何 id 都能得到一份可用配置）。
  const coat = COATS[id] || COATS.black;
  // 眼睛颜色在 COATS 里只存一个名字（如 'gold'），这里查 EYES 表换成具体色值。
  const eye = EYES[coat.eye] || EYES.gold;
// defOf(key)：从 SCHEMA 里查某个字段的默认值。
// 用来补 COATS 没定义的颜色项（patchA / patchB / point / pad）。
  // flatMap 把所有分组的 items 摊平，再按 key 找。
  const defOf = key => CUSTOM_SCHEMA.flatMap(group => group.items).find(item => item.key === key).def;
  return CUSTOM_SANITIZE({
    colors: {
      fur: coat.fur,
      light: coat.light || coat.fur,
      // 虎斑纹色：COATS 用 tabby 命名，没有就用毛色压暗 25% 当纹色。
      stripe: coat.tabby || CUSTOM_MIX(coat.fur, '#000000', 0.25),
      patchA: coat.patchA || defOf('patchA'),
      patchB: coat.patchB || defOf('patchB'),
      point: coat.point || defOf('point'),
      // 内耳色缺省跟随毛色（这样不会出现突兀的粉色耳朵）。
      inner: coat.inner || coat.fur,
      nose: coat.nose || '#2a2a2a',
      paw: coat.paw,
      pad: coat.pad || defOf('pad'),
      eyeL: eye,
      eyeR: eye,
      rim: coat.rim
    },
    marks: {
// 花纹开关：这里全部从 COATS 的字段推导。
// 注意 stripes 要求 tabby（有纹色）和 striped（开关）同时成立 ——
// 只有纹色没开开关时不该画条纹。
// spots / van / socks 三个是后来新增的花纹，内置猫一律不启用，
      // 所以这里写死 false，用户想要得自己在设置页打开。
      stripes: !!coat.tabby && !!coat.striped,
      spots: false,
      van: false,
      muzzle: !!coat.muzzle,
      bib: !!coat.bib,
      tuxedo: !!coat.tuxedo,
      socks: false,
      calico: !!coat.calico,
      points: !!coat.points,
      // inner 的开关在 COATS 里叫 innerAmt（因为 inner 已经被「内耳色值」占用了）。
      inner: !!coat.innerAmt,
      // face 表示「画不画鼻子和嘴」：黑猫鼻子嘴看不清，内置黑猫就没开。
      face: !!coat.nose,
      cheek: !!coat.cheek
    },
    shape: {
      // 耳朵大小：内置猫基本是 1（标准），个别猫会调大。
      ears: coat.ears || 1
    }
  });
}
// CUSTOM_SANITIZE(raw)：猫配置的清洗入口。
// 把任意（可能来自旧版本、可能被手改坏的）数据洗成合法配置，
// 兜底名用「我的猫」——用户没起名时显示这个。
const CUSTOM_SANITIZE = raw => SCHEMA_SANITIZE(CUSTOM_SCHEMA, raw, '我的猫');
// SCHEMA_SANITIZE(schema, input, fallbackName)：通用清洗器，猫和键盘共用。
// 逐项按 SCHEMA 校验：
//   color  必须是 #rrggbb（不区分大小写），统一转小写后存；否则用 def
//   toggle 必须是布尔；否则用 def
//   range  必须是有限数字，并夹到 [min, max]；否则用 def
// 另外 id 只允许 1~16 位字母数字（会拼进 DOM id 与文件名，必须限制字符集），
// name 去首尾空白并截到 20 字（防止超长名字把界面撑破）。
// 返回值一定包含 SCHEMA 里列出的全部字段，不会有缺项 ——
// 这样下游 DERIVE 可以放心直接读，不用到处写 undefined 判断。
function SCHEMA_SANITIZE(schema, input, fallbackName) {
  input = input && typeof input === 'object' ? input : {};
  // out 先放两个公共字段（id / name），再按分组逐个填。
  const out = {
    id: typeof input.id === 'string' && /^[A-Za-z0-9]{1,16}$/.test(input.id) ? input.id : '',
    name: typeof input.name === 'string' && input.name.trim() ? input.name.trim().slice(0, 20) : fallbackName
  };
// 逐分组处理。src 是该分组对应的原始子对象；不存在就当空对象，
  // 于是所有字段都会走 def 兜底 —— 这正是「旧存档缺字段」时想要的行为。
  for (const group of schema) {
    const src = input[group.part] && typeof input[group.part] === 'object' ? input[group.part] : {};
    out[group.part] ||= {};
    for (const item of group.items) {
      const value = src[item.key];
// 三目嵌套对应三种 type：color → toggle → range（range 是默认分支）。
      // range 用 isFinite 而不是 typeof number：NaN 和 Infinity 也要被拒。
      out[group.part][item.key] = item.type === 'color' ? typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value) ? value.toLowerCase() : item.def : item.type === 'toggle' ? typeof value === 'boolean' ? value : item.def : typeof value === 'number' && isFinite(value) ? Math.min(item.max, Math.max(item.min, value)) : item.def;
    }
  }
  return out;
}
// CUSTOM_MIX(a, b, t)：两个 #rrggbb 颜色按比例线性混合，返回 #rrggbb。
// t = 0 得 a，t = 1 得 b。逐通道插值，四舍五入后补零成两位十六进制。
// 这是整个自定义配色体系里最基础的工具 —— 派生色几乎全靠它。
function CUSTOM_MIX(a, b, t) {
  const channel = (hex, index) => parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16);
  return '#' + [0, 1, 2].map(i => Math.round(channel(a, i) + (channel(b, i) - channel(a, i)) * t).toString(16).padStart(2, '0')).join('');
}
// CUSTOM_LUMA(hex)：算颜色的相对亮度（0=纯黑，1=纯白）。
// 用 Rec.601 权重（0.299/0.587/0.114）—— 对人眼感知的近似足够好，且计算便宜。
// 用途：判断「这只猫算深色还是浅色」，据此决定描边、墨线、鼻子嘴该用深还是浅，
// 否则浅色猫配浅色描边就完全看不见了。
function CUSTOM_LUMA(hex) {
  const channel = index => parseInt(hex.slice(1 + index * 2, 3 + index * 2), 16) / 255;
  return channel(0) * 0.299 + channel(1) * 0.587 + channel(2) * 0.114;
}
// CUSTOM_DERIVE(raw)：把清洗后的猫配置派生成渲染用的完整调色板。
// 输入是 { colors, marks, shape }，输出是扁平的一层字段（fur/ink/rim/eyeL/...），
// 直接喂给 cat.js 与 fur.js 的 shader uniform。
// 派生的核心思路：用户只选「主色」，其余颜色都按主色的明暗自动推导，
// 保证任何配色都不会出现「看不清」的组合。
function CUSTOM_DERIVE(raw) {
  const {
    colors,
    marks
  } = raw;
// 两个明暗判定（阈值 0.2 / 0.8 是经验值，覆盖了绝大多数真实毛色）：
//   isDark  极深毛色（黑猫、深灰）→ 描边改用毛色本身，墨线也用毛色，避免「糊成一团」；
  //   isLight 极浅毛色（白猫、奶白）→ 胡须改用毛色压暗，否则白胡须在白毛上看不见。
  const isDark = CUSTOM_LUMA(colors.fur) < 0.2;
  const isLight = CUSTOM_LUMA(colors.fur) > 0.8;
// tint(t)：把毛色往深棕（#3a2414）方向压 t 比例。
  // 用暖棕而不是纯黑，是为了让暗部带一点温度，不像「蒙了层灰」。
  const tint = t => CUSTOM_MIX(colors.fur, '#3a2414', t);
  return {
    fur: colors.fur,
    light: colors.light,
    tabby: colors.stripe,
    striped: marks.stripes,
    patchA: colors.patchA,
    patchB: colors.patchB,
    point: colors.point,
    rim: colors.rim,
    // ink：眼睛/鼻子的墨线色。深色猫直接用毛色（等于不描），否则用压暗的暖棕。
    ink: isDark ? colors.fur : tint(isLight ? 0.4 : 0.35),
// arm：手臂内侧的阴影色。深色猫用一个固定灰（#8a8984）而不是毛色 ——
    // 因为纯黑手臂内侧再压暗就全黑了，看不出结构。
    arm: isDark ? '#8a8984' : tint(isLight ? 0.3 : 0.28),
// lid：眼睑色（闭眼时盖住眼睛的那层）。深色猫返回 null 表示「不画眼睑」，
    // 由渲染端用毛色代替 —— 否则深色眼睑会在深色脸上留一块突兀的暗斑。
    lid: isDark ? null : tint(0.6),
    paw: colors.paw,
    pad: colors.pad,
// toe：脚趾尖的高光色。深色肉垫往白里提，浅色肉垫往毛色里压，
    // 总之要和肉垫本身拉开一点差异，否则看不出脚趾。
    toe: CUSTOM_LUMA(colors.paw) < 0.3 ? CUSTOM_MIX(colors.paw, '#ffffff', 0.2) : CUSTOM_MIX(colors.paw, colors.fur, 0.35),
// whisker：胡须色。浅色猫用毛色压暗（白胡须在白毛上不可见），
    // 深色猫用描边色提亮（黑胡须在黑毛上也不可见）。
    whisker: isLight ? CUSTOM_MIX(colors.fur, '#000000', 0.28) : CUSTOM_MIX(colors.rim, '#ffffff', 0.5),
    // nose / mouth：只有 marks.face 打开时才给颜色，否则为 null（渲染端跳过）。
    nose: marks.face ? colors.nose : null,
    mouth: marks.face ? isDark ? '#9a8f88' : tint(0.5) : null,
    inner: colors.inner,
// 以下一串 +marks.xxx 是把布尔开关转成 0/1 数值 ——
    // shader uniform 只吃数字，用 0/1 当强度系数比传布尔更省事。
    muzzle: +marks.muzzle,
    bib: +marks.bib,
    tuxedo: +marks.tuxedo,
    calico: +marks.calico,
    points: +marks.points,
    innerAmt: +marks.inner,
    spots: +marks.spots,
    van: +marks.van,
    socks: +marks.socks,
    // cheek：腮红强度。开着就是 0.3（一个很淡的值），关着是 0。
    cheek: marks.cheek ? 0.3 : 0,
    // shade：整体体积阴影强度。深色猫给 0（压暗也看不出来，反而脏），浅色猫给 0.5。
    shade: isDark ? 0 : 0.5,
    eyeL: colors.eyeL,
    eyeR: colors.eyeR,
    // shape 原样透传（head/girth/ears/eyes/tail 都是直接乘在几何上的比例，不需要派生）。
    shape: raw.shape
  };
}
// BOARD_SCHEMA：键盘与鼠标的配色定义表。
// 分两组但共用同一个 part（'colors'）—— 因为对用户来说就是「一套键盘配色」，
// 分组只是为了界面上分两块显示。
// 注意 hit（按下时的亮色）同时作用于键帽高亮、鼠标左键、桌面波纹，
// 所以它的 hint 特别说明了这一点。
const BOARD_SCHEMA = [{
  group: '键盘',
  part: 'colors',
  items: [{
    key: 'case',
    label: '底座',
    type: 'color',
    def: '#252523'
  }, {
    key: 'letter',
    label: '字母键帽',
    type: 'color',
    def: '#f8f7ef'
  }, {
    key: 'mod',
    label: '功能键帽',
    type: 'color',
    def: '#e0ddd2',
    hint: 'Tab、大写、Shift、Ctrl、⌘、退格、方向键这些。'
  }, {
    key: 'accent',
    label: 'esc 和回车',
    type: 'color',
    def: '#e9b064'
  }, {
    key: 'hit',
    label: '按下时的亮色',
    type: 'color',
    def: '#b9d84f',
    hint: '按下的键帽、鼠标左键和点击时桌上的波纹。'
  }]
}, {
  group: '鼠标',
  part: 'colors',
  items: [{
    key: 'mouse',
    label: '鼠标',
    type: 'color',
    def: '#f8f7f0'
  }, {
    key: 'wheel',
    label: '滚轮',
    type: 'color',
    def: '#e9a94f'
  }, {
    key: 'cable',
    label: '鼠标线',
    type: 'color',
    def: '#2a2a27',
    hint: '菜单里关掉「鼠标线」就不显示。'
  }]
}];
// BOARD_MAX：最多能存几套自定义键盘配色（与 CUSTOM_MAX 同理）。
const BOARD_MAX = 8;
// BOARD_BASES：四套内置键盘配色的「原料」，顺序固定为：
//   [字母键帽, 功能键帽, 强调色(esc/回车), 底座]
// 只给这四个是因为其余颜色（侧面、定位板、鼠标高亮）都能从它们派生出来，
// 见 BOARD_DERIVE。
const BOARD_BASES = {
  cream: ['#f8f7ef', '#e0ddd2', '#e9b064', '#252523'],
  dark: ['#4a4a46', '#383835', '#e9b064', '#1b1b1a'],
  pink: ['#fdeef2', '#f6cdd9', '#ee8fb4', '#6b3f4e'],
  mint: ['#eef8f2', '#c9e8d9', '#72c3a1', '#2f4a40']
};
// BOARD_FROM(id)：用内置配色当模板生成一份自定义键盘配置。
// 与 CUSTOM_FROM 同构：解构出四个基色 → 填进 colors → 走清洗补全缺项。
function BOARD_FROM(id) {
  const [letter, mod, accent, caseColor] = BOARD_BASES[id] || BOARD_BASES.cream;
  return BOARD_SANITIZE({
    colors: {
      letter,
      mod,
      accent,
      case: caseColor
    }
  });
}
// BOARD_SANITIZE(raw)：键盘配色的清洗入口（兜底名「我的键盘」）。
const BOARD_SANITIZE = raw => SCHEMA_SANITIZE(BOARD_SCHEMA, raw, '我的键盘');
// BOARD_DERIVE(raw)：把清洗后的键盘配色派生成渲染用的完整配色。
// 输出结构与 keyboard.js 的 THEMES 完全一致（tops / sides / case / plate / hit / mouse），
// 所以 keyboard.js 拿到它可以直接当主题用，不需要额外转换。
function BOARD_DERIVE(raw) {
  const colors = raw.colors;
// shade(hex)：算键帽侧面的颜色 —— 统一压暗，但暗色键帽压得更多。
// 公式 0.1 + (1 - luma) * 0.18 的含义：基础压暗 10%，颜色越暗额外压得越多，
  // 这样浅色键帽的侧面不会显得「脏」，深色键帽的侧面又能看出立体感。
  const shade = hex => CUSTOM_MIX(hex, '#000000', 0.1 + (1 - CUSTOM_LUMA(hex)) * 0.18);
  return {
    tops: [colors.letter, colors.mod, colors.accent],
    sides: [colors.letter, colors.mod, colors.accent].map(shade),
    case: colors.case,
// plate：定位板（键帽之间的底板）颜色。
// 亮底座压暗一点点、暗底座提亮一点点 —— 永远和底座拉开微小差异，
    // 这样键帽缝隙处能看到层次，但不会抢戏。
    plate: CUSTOM_LUMA(colors.case) > 0.6 ? CUSTOM_MIX(colors.case, '#000000', 0.06) : CUSTOM_MIX(colors.case, '#ffffff', 0.05),
    hit: colors.hit,
// mouse：鼠标的四个派生色。
    // lit 是按下左键时的高亮色（鼠标本体色与 hit 色按 0.55 混合）。
    mouse: {
      body: colors.mouse,
      lit: CUSTOM_MIX(colors.mouse, colors.hit, 0.55),
      wheel: colors.wheel,
      cable: colors.cable,
      hit: colors.hit
    }
  };
}