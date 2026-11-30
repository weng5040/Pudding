// ============================================================================
// 可调参数（tuning）—— 用户能在「设置 → 行为」里改的所有数值，集中在这一个文件
// ============================================================================
//
// 【为什么单独成文件】
// CONTRIBUTING.md 约定：所有可调参数只允许出现在 web/tuning.js。任何其它模块
// 需要用到这些数值，都必须通过 TUNING 读取，不允许在别处写死常量。这样调平衡
// 只需改这一处，也便于把设置项自动渲染成界面。
//
// 【三份导出，各有用途】
//   TUNING_SCHEMA  —— 描述「有哪些参数、怎么显示、取值范围、默认值、提示文案」。
//                     settings 界面按这个结构自动生成滑杆/开关，因此新增参数
//                     不需要写任何界面代码。
//   TUNING         —— 由 SCHEMA 里的 def 汇总出的「当前生效值」的初值表。
//                     behavior.js 启动时以它为底，再叠加用户存档。
//   TUNING_PRESETS —— 几套性格预设（默认/高冷/粘人/暴躁/胆小），设置页的一键切换。
//
// 【SCHEMA 的结构约定】
// 顶层是分组数组，每组：
//   group   分组标题（显示给用户看的中文）
//   switch  可选。该组的开关字段名；关掉整组时界面会隐藏下面的滑杆。
//           注意：switch 指向的字段本身也在 items 里，是一个 toggle 项。
//   items   该组的具体参数，每项：
//     key      字段名，必须与 behavior.js 里读取 TUNING.<key> 的名字一致
//     label    界面上的中文标签
//     type     'range' 滑杆 | 'toggle' 开关
//     min/max/step  滑杆范围与步长（type==='range' 时必需）
//     def      默认值。TUNING 表就是从这里来的
//     unit     数值单位（显示在滑杆右侧）
//     hint     说明文案，鼠标悬停或展开时显示
//     advanced true 表示「高级」参数，默认折叠
//     fmt      可选。把数值格式化成显示文本的函数（如把 23.5 显示成 23:30）
//
// 【修改时的注意事项】
//   1) 改 def 会改变所有新用户的默认行为，也会影响老用户「从未动过该项」时的表现；
//   2) 删字段会让老存档里的对应值变成孤儿（不会报错，但会被忽略）；
//   3) 新增字段必须同时出现在 items 里，否则 TUNING 里不会有它，behavior.js
//      读到 undefined，行为会静默失效；
//   4) 预设 values 里只写与默认不同的字段，未写的自动取 def。
// ============================================================================

'use strict';

/**
 * 把「小时数」格式化成 HH:MM。
 *
 * 深夜时间的取值范围是 21..26（26 表示次日凌晨 2 点），这样跨零点也不用特殊处理。
 * 因此显示时要对 24 取模：23.5 → '23:30'，25.0 → '01:00'。
 *
 * @param {number} h 小时数，可含 .5 的小数部分
 * @returns {string} 形如 '23:30' 的显示文本
 */
const hourLabel = h => `${String(Math.floor(h) % 24).padStart(2, '0')}:${h % 1 ? '30' : '00'}`;

// ---------------------------------------------------------------------------
// 参数表：五个分组，对应猫的五类行为倾向
// ---------------------------------------------------------------------------
const TUNING_SCHEMA = [{
  // ===== 第一组：不耐烦 =====
  // 猫被打字声、乱拍键盘、过度摸头、睡梦中被吵醒时积累烦躁，积累到阈值就甩尾巴
  // 捶桌。这一组控制「多容易被惹烦」和「消气多快」。
  group: '不耐烦（尾巴捶桌）',
  switch: 'annoyOn',
  items: [{
    key: 'annoyOn',
    label: '会不耐烦',
    type: 'toggle',
    def: true,
    hint: '关掉后不会再生气，也不会甩尾巴捶桌。'
  }, {
    key: 'typeRate',
    label: '打字多快会烦',
    type: 'range',
    min: 4,
    max: 20,
    step: 1,
    def: 9,
    unit: '键/秒',
    hint: '持续快于这个速度，烦躁会慢慢累积。平常打字大约每秒 3–5 键。'
  }, {
    key: 'mashKeys',
    label: '几个键一起按算乱拍',
    type: 'range',
    advanced: true,
    min: 3,
    max: 8,
    step: 1,
    def: 4,
    unit: '个',
    hint: '0.15 秒内按下这么多键，算一次乱拍，马上烦一大截。'
  }, {
    key: 'petLimit',
    label: '摸头多久会烦',
    type: 'range',
    min: 2,
    max: 30,
    step: 1,
    def: 4,
    unit: '秒',
    hint: '摸了这么久还没呼噜起来就会烦，呼噜起来以后怎么摸都不烦。越熟它越能忍，每升一级多忍四分之一。'
  }, {
    key: 'wakeAnnoy',
    label: '被吵醒有多烦',
    type: 'range',
    advanced: true,
    min: 0,
    max: 100,
    step: 5,
    def: 35,
    unit: '%',
    hint: '睡着时被键盘或鼠标吵醒，烦躁一下子加这么多。'
  }, {
    // 烦躁值达到这个百分比，就从「忍耐」转入「捶桌」状态。
    key: 'crossAt',
    label: '烦到多少开始捶桌',
    type: 'range',
    advanced: true,
    min: 20,
    max: 100,
    step: 5,
    def: 60,
    unit: '%'
  }, {
    key: 'calmRate',
    label: '消气速度',
    type: 'range',
    advanced: true,
    min: 2,
    max: 50,
    step: 1,
    def: 10,
    unit: '%/秒',
    hint: '安静 2 秒后，每秒消掉这么多烦躁。'
  }, {
    // 捶桌动作的频率。数值越大尾巴拍得越快，烦躁感越强。
    key: 'thumpRate',
    label: '捶桌节奏',
    type: 'range',
    advanced: true,
    min: 1,
    max: 5,
    step: 0.1,
    def: 2.6,
    unit: '下/秒'
  }]
}, {
  // ===== 第二组：好奇 =====
  // 鼠标快速划过屏幕时，猫会瞪圆眼睛、瞳孔放大、耳朵竖起盯着光标。
  group: '好奇（快速移动鼠标）',
  switch: 'curiousOn',
  items: [{
    key: 'curiousOn',
    label: '会好奇',
    type: 'toggle',
    def: true,
    hint: '快速移动鼠标时，猫瞪大眼睛、瞳孔放大，竖起耳朵盯着光标。'
  }, {
    // 触发好奇所需的鼠标速度阈值（屏幕点/秒）。调低更易触发。
    key: 'curiousSpeed',
    label: '鼠标多快会好奇',
    type: 'range',
    min: 300,
    max: 4000,
    step: 100,
    def: 1400,
    unit: '点/秒'
  }, {
    // 好奇时瞳孔宽度相对于平时竖瞳的百分比。大于 100 表示比平时更圆更大。
    key: 'pupilSize',
    label: '好奇时瞳孔多大',
    type: 'range',
    advanced: true,
    min: 100,
    max: 300,
    step: 10,
    def: 230,
    unit: '%',
    hint: '相对平时竖瞳的宽度。'
  }, {
    // 鼠标停下后仍保持好奇姿态的时长，超时后逐渐放松。
    key: 'curiousHold',
    label: '好奇持续多久',
    type: 'range',
    advanced: true,
    min: 0.5,
    max: 6,
    step: 0.5,
    def: 2,
    unit: '秒',
    hint: '鼠标停下后，还要盯这么久才放松。'
  }]
}, {
  // ===== 第三组：亲近 =====
  // 摸头呼噜、慢眨眼回应、长时间只用鼠标时主动来找存在感。
  group: '亲近',
  items: [{
    // 摸头持续多久开始呼噜。呼噜时前爪会交替踩奶。
    key: 'purrAfter',
    label: '摸头多久开始呼噜',
    type: 'range',
    min: 0.5,
    max: 10,
    step: 0.5,
    def: 1.5,
    unit: '秒',
    hint: '呼噜时两只前爪轮流踩奶。呼噜声在「桌面 → 声音」里打开。'
  }, {
    // 双击猫头 = 对它慢眨眼，它有这个概率回眨。好感度越高概率越大。
    key: 'blinkBack',
    label: '回应慢眨眼的概率',
    type: 'range',
    advanced: true,
    min: 0,
    max: 100,
    step: 5,
    def: 60,
    unit: '%',
    hint: '双击猫头，就是对它慢眨眼。越熟越容易回应。'
  }, {
    // 只用鼠标、完全没碰键盘多久之后，猫会自己按一下键盘或用尾巴拍空格来引起注意。
    key: 'needyAfter',
    label: '只用鼠标多久来找存在感',
    type: 'range',
    min: 0,
    max: 30,
    step: 1,
    def: 3,
    unit: '分钟',
    hint: '它自己按一下键盘或用尾巴拍空格，再看着你。0 表示不会。'
  }]
}, {
  // ===== 第四组：睡觉 =====
  group: '睡觉',
  items: [{
    // 睡着之后再无人理会的时长，超过后猫会走到键盘上趴下（挡住输入）。
    key: 'sprawlAfter',
    label: '睡多久后霸占键盘',
    type: 'range',
    min: 0,
    max: 30,
    step: 1,
    def: 3,
    unit: '分钟',
    hint: '睡着后再过这么久没人理，它会走到键盘上趴下。0 表示不会。'
  }]
}, {
  // ===== 第五组：照顾你 =====
  // 连续工作提醒、深夜催睡。这一组是「猫反过来照顾人」的行为。
  group: '照顾你',
  items: [{
    // 连续工作时间超过这个分钟数，猫会趴到键盘上不让你打字，强制休息。
    key: 'breakAfter',
    label: '连续工作多久提醒休息',
    type: 'range',
    min: 0,
    max: 120,
    step: 5,
    def: 50,
    unit: '分钟',
    hint: '它会趴到键盘上不让你打字，离开一会儿算休息过了，摸摸它就再给你 10 分钟。中间停 3 分钟以上算休息过。0 表示不提醒。'
  }, {
    key: 'nightOn',
    label: '深夜催睡',
    type: 'toggle',
    def: false,
    hint: '过了下面的时间你还在用电脑，它会犯困、打哈欠，偶尔催你睡觉。'
  }, {
    // 取值 21..26，26 表示次日凌晨 2 点；fmt 负责显示成 01:00 这种形式。
    key: 'nightAt',
    label: '几点算深夜',
    type: 'range',
    min: 21,
    max: 26,
    step: 0.5,
    def: 23.5,
    fmt: hourLabel
  }]
}];

// ---------------------------------------------------------------------------
// 当前生效值
// ---------------------------------------------------------------------------
// 只放 def 作为初值。用户存档在 behavior.js 载入时覆盖到这份对象上；
// 因此这里不要写任何运行时才能确定的值。
const TUNING = {};
for (const g of TUNING_SCHEMA) {
  for (const it of g.items) {
    TUNING[it.key] = it.def;
  }
}

// ---------------------------------------------------------------------------
// 性格预设
// ---------------------------------------------------------------------------
// values 里只列「与默认不同」的字段，未列出的沿用 def。
// 空对象表示全部用默认值（即「默认」预设）。
const TUNING_PRESETS = [{
  name: '默认',
  hint: '',
  values: {}
}, {
  // 高冷：耐心差、呼噜难、几乎不主动找人、对快速鼠标也不敏感。
  name: '高冷',
  hint: '不太黏人，摸久了就烦，很少回应你',
  values: {
    petLimit: 3,
    purrAfter: 4,
    blinkBack: 25,
    needyAfter: 0,
    typeRate: 8,
    curiousSpeed: 2000
  }
}, {
  // 粘人：怎么摸都行、秒呼噜、常来找你、吵醒也不生气、消气极快。
  name: '粘人',
  hint: '怎么摸都行，很快呼噜，常来找你',
  values: {
    petLimit: 30,
    purrAfter: 0.5,
    blinkBack: 95,
    needyAfter: 2,
    wakeAnnoy: 0,
    calmRate: 30
  }
}, {
  // 暴躁：一点就着、捶桌更快更频繁、消气慢、不太回应慢眨眼。
  name: '暴躁',
  hint: '一点就着，消气还慢',
  values: {
    typeRate: 6,
    mashKeys: 3,
    petLimit: 2,
    wakeAnnoy: 80,
    crossAt: 40,
    calmRate: 5,
    thumpRate: 3.5,
    blinkBack: 35
  }
}, {
  // 胆小：容易被吵醒和惊到，瞳孔放得更大，鼠标稍快就紧张，好奇持续更久。
  name: '胆小',
  hint: '容易被吵醒和惊到，一点动静就瞪圆眼睛',
  values: {
    wakeAnnoy: 60,
    mashKeys: 3,
    pupilSize: 290,
    curiousSpeed: 900,
    blinkBack: 50,
    curiousHold: 4
  }
}];
