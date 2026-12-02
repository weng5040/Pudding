// ============================================================================
// 键盘（keyboard）—— 键盘外壳、键帽、鼠标与咖啡杯的建模与动画
// ============================================================================
//
// 【模块职责】
// 场景里所有「桌面硬件」都在这个文件里：键盘本体（外壳 + 108 个键帽）、
// 鼠标（含线缆与点击涟漪）、以及一个装饰用的咖啡杯。
// 猫本身不在这里（见 cat.js），猫与这些硬件的交互由 behavior.js 编排。
//
// 【对外接口】三个对象挂在 K 上，behavior.js 只通过它们操作硬件：
//   K.keyboard  —— 按键按下/抬起、换主题、换布局、设白边宽度、查键帽坐标
//   K.mouseProp —— 鼠标移动/点击/滚轮、显隐、换色、查顶面坐标
//   K.cup       —— 咖啡杯显隐、换色、蒸汽动画
// 内部状态（keys 表、材质、几何缓存）全部留在闭包里，不对外暴露。
//
// 【坐标与尺寸约定】
// 键盘整体挂在一个 Group（board）下，board 负责「在桌面上的位置与倾角」，
// 键帽挂在 board 的子 Group（capGeo）下，只管局部排布。
// 关键尺寸（场景单位，约等于「一个键宽」的量级）：
//   U          = 0.15   设计基准键距
//   CAP        = 0.129  键帽实际宽度（略小于键距，留出缝隙）
//   CAP_H      = 0.058  键帽高度
//   sideMat    = U*15+0.16 = 2.41  键盘外壳宽（15 个单位键）
//   MOUSE_ROOM = U*5 +0.16 = 0.91  键盘外壳深（5 行）
//   MW         = 0.12   外壳厚度
// 注意 sideMat 这个名字来自「侧面材质」，但实际是外壳宽度 —— 历史遗留命名。
//
// 【与其它模块的耦合】
//   K.keyboardLayouts —— 由 keyboardLayouts.js 提供，是真正的布局表（64/87/96/108）
//   K.boardThemes     —— 可选，插件注册的额外主题
//   K.boardDecor      —— 可选，主题切换后的回调，用来换装饰件
//   K.cat.home.x      —— 小猫身体中轴，setBoardShift 用它做居中基准
//   K.flat/K.back/K.TaperTube/K.Spring/K.clamp/K.mix/K.smooth/K.approach —— core.js
// ============================================================================


'use strict';

(() => {
  // 从 core.js 的命名空间里取出向量构造器。本文件所有位置计算都用它。
  // 注意这里只解构了 V，其它数学工具（clamp/mix/smooth/approach）用 K.xxx 调用。
  const {
    V
  } = K;
  // 设计基准键距。实际键距会按布局自适应（见 buildLayout 里的 unit）。
  const U = 0.15;
  // 键帽实际宽度。比键距小 0.021，差值就是键与键之间的缝隙。
  // 目前代码里键帽尺寸是按 unit 现算的，这个常量只在老路径里用到。
  const CAP = 0.129;
  // 默认的 64 键紧凑布局表：每行一个数组，每键为
  // [键码, 宽度(单位键数), 显示文字, 强调色?]。
  // 注意：该表只用于「还没有 keyboardLayouts.js 时」的兜底；实际渲染走
  // K.keyboardLayouts（见 buildLayout）。保留它是为了让老版本浏览器不至于空屏。
  const ROWS = [
    [
      ['Escape', 1, 'esc', 'orange'],
      ['Digit1', 1, '1'],
      ['Digit2', 1, '2'],
      ['Digit3', 1, '3'],
      ['Digit4', 1, '4'],
      ['Digit5', 1, '5'],
      ['Digit6', 1, '6'],
      ['Digit7', 1, '7'],
      ['Digit8', 1, '8'],
      ['Digit9', 1, '9'],
      ['Digit0', 1, '0'],
      ['Minus', 1, '-'],
      ['Equal', 1, '='],
      ['Backspace', 2, '⌫', 'mod']
    ],
    [
      ['Tab', 1.5, '⇥', 'mod'],
      ['KeyQ', 1, 'Q'],
      ['KeyW', 1, 'W'],
      ['KeyE', 1, 'E'],
      ['KeyR', 1, 'R'],
      ['KeyT', 1, 'T'],
      ['KeyY', 1, 'Y'],
      ['KeyU', 1, 'U'],
      ['KeyI', 1, 'I'],
      ['KeyO', 1, 'O'],
      ['KeyP', 1, 'P'],
      ['BracketLeft', 1, '['],
      ['BracketRight', 1, ']'],
      ['Backslash', 1.5, '\\', 'mod']
    ],
    [
      ['CapsLock', 1.75, '⇪', 'mod'],
      ['KeyA', 1, 'A'],
      ['KeyS', 1, 'S'],
      ['KeyD', 1, 'D'],
      ['KeyF', 1, 'F'],
      ['KeyG', 1, 'G'],
      ['KeyH', 1, 'H'],
      ['KeyJ', 1, 'J'],
      ['KeyK', 1, 'K'],
      ['KeyL', 1, 'L'],
      ['Semicolon', 1, ';'],
      ['Quote', 1, "'"],
      ['Enter', 2.25, '⏎', 'orange']
    ],
    [
      ['ShiftLeft', 2.25, '⇧', 'mod'],
      ['KeyZ', 1, 'Z'],
      ['KeyX', 1, 'X'],
      ['KeyC', 1, 'C'],
      ['KeyV', 1, 'V'],
      ['KeyB', 1, 'B'],
      ['KeyN', 1, 'N'],
      ['KeyM', 1, 'M'],
      ['Comma', 1, ','],
      ['Period', 1, '.'],
      ['Slash', 1, '/'],
      ['ShiftRight', 1.75, '⇧', 'mod'],
      ['ArrowUp', 1, '↑', 'mod']
    ],
    [
      ['ControlLeft', 1.25, '⌃', 'mod'],
      ['AltLeft', 1.25, '⌥', 'mod'],
      ['MetaLeft', 1.25, '⌘', 'mod'],
      ['Space', 6.25, 'space'],
      ['MetaRight', 1, '⌘', 'mod'],
      ['ArrowLeft', 1, '←', 'mod'],
      ['ArrowDown', 1, '↓', 'mod'],
      ['ArrowRight', 1, '→', 'mod']
    ]
  ];
  // 键码别名表：把「键盘上不存在的键」映射到「最接近的实键」。
  // 桌面猫只做了 64 键的物理模型，但用户可能按 F5、小键盘、Home 等键，
  // 这些键在模型上没有对应键帽，就把它们映射到最近似的键上，
  // 让猫爪仍然有地方落 —— 否则按 F5 时猫会毫无反应，看起来像坏了。
  const ALIAS = {
    Backquote: 'Escape',
    Delete: 'Backspace',
    Fn: 'ControlLeft',
    ControlRight: 'MetaRight',
    AltRight: 'MetaRight',
    IntlBackslash: 'ShiftLeft',
    NumpadEnter: 'Enter',
    ContextMenu: 'MetaRight',
    Home: 'ArrowLeft',
    End: 'ArrowRight',
    PageUp: 'ArrowUp',
    PageDown: 'ArrowDown',
    Insert: 'Backspace',
    Help: 'Backspace'
  };
  // F1..F12 批量映射到数字行：F1→Digit1 … F10→Digit0、F11→Minus、F12→Equal。
  // 下面两行是冗余兜底（循环里已经算过 F11/F12），保留是为了明确表达意图。
  for (let i = 1; i <= 12; i++) {
    ALIAS['F' + i] = 'Digit' + (i === 10 ? 0 : i === 11 ? 'Minus' : i === 12 ? 'Equal' : i);
  }
  ALIAS.F11 = 'Minus';
  ALIAS.F12 = 'Equal';
  // 小键盘数字 0..9 映射到主键盘数字行。
  for (let i = 0; i <= 9; i++) {
    ALIAS['Numpad' + i] = 'Digit' + i;
  }
  // 小键盘运算符映射到主键盘的对应符号键。
  Object.assign(ALIAS, {
    NumpadAdd: 'Equal',
    NumpadSubtract: 'Minus',
    NumpadMultiply: 'Digit8',
    NumpadDivide: 'Slash',
    NumpadDecimal: 'Period',
    NumpadEqual: 'Equal'
  });
  // 特殊显示表：某些键在模型上的键帽文字与物理键名不同。
  // 例如 Backquote 的键帽上要显示反引号，而不是 'Backquote' 这个词。
  // 未列出的键走 keys.get(code).label（布局表里的 label 字段）。
  const W = {
    Backquote: '`',
    Delete: '⌦',
    Home: '↖',
    End: '↘',
    PageUp: '⇞',
    PageDown: '⇟',
    Insert: 'ins',
    Help: 'ins',
    Fn: 'fn',
    ControlRight: '⌃',
    AltRight: '⌥',
    NumpadAdd: '+',
    NumpadSubtract: '-',
    NumpadMultiply: '*',
    NumpadDivide: '/'
  };
  // 左手按键集合。用于「打字时用哪只爪子」的判定：
  // 标准指法下左半区归左爪，右半区归右爪。
  // PUDDING-FORK[F018] 用显式键表判断而不是比较坐标，
  // 因为布局切换后坐标会变，而「哪些键属于左手」是键盘的固有属性。
  const LEFT_HAND = new Set([
    'Escape', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5',
    'Tab', 'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT',
    'CapsLock', 'KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG',
    'ShiftLeft', 'KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB',
    'ControlLeft', 'AltLeft', 'MetaLeft'
  ]);
  // 键盘外壳白边宽度系数（0..3）。由 setOutline 修改，初始为原版外观。
  // PUDDING-FORK[F020] 键盘白边总系数：0 = 完全关闭，1 = 原版外观，3 = 300%。
  let caseRim = 1;
  // board：键盘整体。位置/倾角在这里控制，键帽排布在子节点 capGeo 里。
  const board = new THREE.Group();
  // PUDDING-FORK[F022] 初始位置与小猫身体中轴一致，实际位置由 setBoardShift 更新。
  // 初始位置：x=0 表示与小猫身体中轴对齐（实际由 setBoardShift 更新），
  // y=0.02 抬离桌面一点点避免 z-fighting，z=1 在猫身前。
  board.position.set(0.0, 0.02, 1);
  // 绕 X 轴倾斜 0.06 弧度（约 3.4°）：模拟键盘的轻微前低后高，
  // 也让透视相机看过去更有立体感。这个倾角会影响 surfaceAt 的高度计算。
  board.rotation.x = 0.06;
  K.scene.add(board);
  const capGeo = new THREE.Group();
  board.add(capGeo);
  // 外壳尺寸：宽 15 个单位键 + 0.16 余量，深 5 行 + 0.16 余量。
  const sideMat = U * 15 + 0.16;
  const MOUSE_ROOM = U * 5 + 0.16;
  // 外壳厚度（从桌面到键帽底座的高度）。
  const MW = 0.12;
  // PUDDING-FORK[F023] 鼠标固定区域宽度与区域/键盘之间的安全间距。
  const MOUSE_ZONE_W = 0.56;
  // 鼠标区与键盘之间的间隙。
  const wheel = 0.08;
  // slab(w, d, h, r, color, y)：造一块「圆角厚板」，是外壳与按键的唯一几何来源。
  //   w/d/h —— 宽/深/厚
  //   r     —— 圆角半径
  //   color —— 颜色
  //   y     —— 底面的 y 偏移（用于把板子垫高或压低）
  // 做法：用 THREE.Shape 在 XY 平面画圆角矩形（四角用二次贝塞尔），
  // 再用 ExtrudeGeometry 沿 Z 拉出厚度，最后旋转 90° 让厚度朝上。
  function slab(w, d, h, r, color, y) {
    const s = new THREE.Shape();
    const x0 = -w / 2;
    const z0 = -d / 2;
    s.moveTo(x0 + r, z0);
    s.lineTo(x0 + w - r, z0);
    s.quadraticCurveTo(x0 + w, z0, x0 + w, z0 + r);
    s.lineTo(x0 + w, z0 + d - r);
    s.quadraticCurveTo(x0 + w, z0 + d, x0 + w - r, z0 + d);
    s.lineTo(x0 + r, z0 + d);
    s.quadraticCurveTo(x0, z0 + d, x0, z0 + d - r);
    s.lineTo(x0, z0 + r);
    s.quadraticCurveTo(x0, z0, x0 + r, z0);
    const g = new THREE.ExtrudeGeometry(s, {
      depth: h,
      bevelEnabled: false,
      curveSegments: 6
    });
    g.rotateX(Math.PI / 2);
    g.translate(0, y + h, 0);
    return new THREE.Mesh(g, K.flat(color));
  }
  // 键盘底壳（深色）。它是鼠标/键盘的公共底座，鼠标区就长在它左侧。
  const caseMesh = slab(sideMat, MOUSE_ROOM, MW, 0.07, '#252523', 0);
  // buttonGeo 缓存外壳描边网格。因为 setOutline 会被反复调用（用户拖滑块），
  // 这里复用同一个 Mesh、只换 geometry/material，避免每次新建对象泄漏显存。
  let buttonGeo = null;
  // button(rim)：重建外壳描边层。rim 是白边宽度系数。
  const button = rim => {
    // 用同一套 slab 形状再拉出一个「外壳」，比内壳大一圈，
    // 只画背面（BackSide）→ 看起来就是键盘外面套了一层白边。
    // rim 为 0 时整体隐藏（见函数末尾的 visible 判断）。
    const mesh = slab(
      sideMat + 0.05 * rim,
      MOUSE_ROOM + 0.05 * rim,
      MW + 0.02 * rim,
      0.09 * rim,
      '#f4f1e6',
      -0.01 * rim
    );
    mesh.material.side = THREE.BackSide;
    if (!buttonGeo) {
      buttonGeo = mesh;
      board.add(buttonGeo);
    } else {
      buttonGeo.geometry.dispose();
      buttonGeo.material.dispose();
      buttonGeo.geometry = mesh.geometry;
      buttonGeo.material = mesh.material;
    }
    buttonGeo.visible = rim > 0.001;
  };
  // 首次按初始白边系数建一次外壳。
  button(caseRim);
  // 面板：比外壳略小、略高一点的一块深色薄板，做出「键盘内凹」的层次。
  const plate = slab(sideMat - 0.05, MOUSE_ROOM - 0.05, 0.01, 0.05, '#2b2b28', MW);
  board.add(caseMesh, plate);
  // 键帽几何缓存：键 = 宽/高比，同一比例只生成一次几何。
  // 108 个键里绝大多数比例相同（1:1），缓存后实际只造 3~4 个几何。
  const bodyWhite = new Map();
  // keyCapGeometry(aspect)：造一个「上宽下窄」的键帽台体。
  //   aspect —— 键帽宽高比（宽键 > 1）
  // 做法：用 radialSegments=4 的圆柱当模具（横截面是正方形），
  // 旋转 45° 让方块的边对齐坐标轴，再把顶面按 aspect 拉开。
  // 圆柱的「上半径 0.8×√½、下半径 √½」形成约 20% 的斜度。
  function keyCapGeometry(aspect) {
    if (!bodyWhite.has(aspect)) {
      const geo = new THREE.CylinderGeometry(Math.SQRT1_2 * 0.8, Math.SQRT1_2, 1, 4, 1);
      geo.rotateY(Math.PI / 4);
      geo.translate(0, 0.5, 0);
      const pos = geo.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        pos.setX(i, pos.getX(i) + Math.sign(pos.getX(i)) * (aspect - 1) / 2);
      }
      bodyWhite.set(aspect, geo);
    }
    return bodyWhite.get(aspect);
  }
  // 三种键帽侧面材质：base（米白）/ mod（灰）/ orange（橙）。
  // 注意：这三个是「共享材质」，换主题时原地改 color，所有键帽一起变色。
  // cableStart 这个名字是历史遗留 —— 它同时被鼠标线缆和 base 键帽共用。
  const cableStart = K.flat('#e6e3d8');
  const sideMod = K.flat('#cbc7ba');
  const sideOrange = K.flat('#d39a4e');
  // 键帽上的小圆点：每个键帽前缘画一个深色扁椭圆，
  // 是这类「复古打字机键帽」的标志性细节。用一个平面旋转放平即可。
  const dotGeo = new THREE.PlaneGeometry(0.014, 0.02);
  dotGeo.rotateX(-Math.PI / 2);
  const dotMat = K.flat('#2a2a27');
  // 键帽高度。键帽顶面 y = 外壳厚 MW + 0.01 + CAP_H（见 keyTop/surfaceAt）。
  const CAP_H = 0.058;
  // 键帽顶面的三个基础色（THREE.Color 对象，供 lerp 高亮用）。
  const COLORS = {
    base: new THREE.Color('#f8f7ef'),
    mod: new THREE.Color('#e0ddd2'),
    orange: new THREE.Color('#e9b064')
  };
  // 四套内置主题。每套定义：三个槽位的顶面色/侧面色、外壳色、面板色。
  // 槽位顺序固定为 [base, mod, orange]，与 COLORS 的键名一一对应。
  const THEMES = {
    cream: {
      tops: ['#f8f7ef', '#e0ddd2', '#e9b064'],
      sides: ['#e6e3d8', '#cbc7ba', '#d39a4e'],
      case: '#252523',
      plate: '#2b2b28'
    },
    dark: {
      tops: ['#4a4a46', '#383835', '#e9b064'],
      sides: ['#353532', '#2a2a28', '#c08a42'],
      case: '#1b1b1a',
      plate: '#222221'
    },
    pink: {
      tops: ['#fdeef2', '#f6cdd9', '#ee8fb4'],
      sides: ['#efd5dd', '#e2b2c1', '#d6779d'],
      case: '#6b3f4e',
      plate: '#774857'
    },
    mint: {
      tops: ['#eef8f2', '#c9e8d9', '#72c3a1'],
      sides: ['#d4ebdf', '#aed6c4', '#55a585'],
      case: '#2f4a40',
      plate: '#375449'
    }
  };
  // 高亮色（按下时键帽顶面趋向的颜色，黄绿）。可被主题的 hit 字段覆盖。
  const HIT = new THREE.Color('#b9d84f');
  // keys：物理键码 → 键状态对象。是整个模块的核心数据结构。
  // 每个值形如 { code, label, holder, top, base, x, z, down, pressedAt, glow, depth, weight }，
  // 其中 holder 是键帽的父 Group（按下时整体下沉），top 是顶面材质（做高亮 lerp）。
  const keys = new Map();
  // PUDDING-FORK[F018] 键盘布局切换：64 / 87 / 96 / 108，保持现有外壳与键帽外观，按布局自适应键距。
  // buildLayout(layoutId)：按布局表重建全部键帽。返回是否成功。
  // 这是整个文件最复杂的函数，做四件事：
  //   1. 取出布局表，算出自适应键距；
  //   2. 保存 Esc 上的装饰件，清空旧键帽；
  //   3. 逐键造键帽 + 圆点，登记到 keys；
  //   4. 把装饰件挂回新的 Esc 键上。
  const buildLayout = layoutId => {
    const layout = K.keyboardLayouts && (K.keyboardLayouts[layoutId] || K.keyboardLayouts['64']);
    if (!layout) {
      return false;
    }
    // 键距自适应：单位键宽 unit 取三者的最小值，保证整个键盘能塞进外壳。
    //   U                          —— 设计基准键距
    //   (sideMat - 0.1)/totalUnits —— 横向塞得下
    //   (MOUSE_ROOM - 0.1)/totalRows —— 纵向塞得下
    const unit = Math.min(U, (sideMat - 0.1) / layout.totalUnits, (MOUSE_ROOM - 0.1) / layout.totalRows);
    // 键帽之间的缝隙占单位键宽的 14%
    const gap = unit * 0.14;
    // 装饰件（如 Esc 上的猫爪小贴纸）挂在 Escape 键的 holder 下。
    // 重建布局前要先把它们摘出来，重建后再挂回去，
    // 否则会随 capGeo.children 一起被清掉。
    // 判定方式：带 userData.__key 的是键帽本体，其余都是装饰。
    const decorNodes = [];
    const escapeKey = keys.get('Escape');
    if (escapeKey) {
      for (const child of [...escapeKey.holder.children]) {
        if (!child.userData.__key) {
          decorNodes.push(child);
        }
      }
    }
      // 清空旧键帽。注意要复制一份数组再遍历 —— 边遍历边 remove 会漏删。
    for (const child of [...capGeo.children]) {
      capGeo.remove(child);
    }
    keys.clear();
      // rowCenter：行的中心索引。用来把「第 0 行」换算成以中心为原点的 z 坐标。
    const rowCenter = (layout.totalRows - 1) / 2;
    for (const def of layout.keys) {
      // 键帽尺寸 = 单位数 × 键距 − 缝隙；rowSpan 让高键（如小键盘 +）纵向占两格。
      // 注意：布局表里 rowY 越大越靠前（靠近身体），所以下面 z 要乘 -unit 反过来。
      const uWidth = def.uWidth;
      const rowSpan = def.rowSpan || 1;
      const w = uWidth * unit - gap;
      const d = rowSpan * unit - gap;
      // 位置换算：布局表的坐标系原点在键盘左上角、x 向右、y 向下；
      // 这里转成 three 的世界坐标 —— x 以键盘中心为原点（所以先减 totalUnits/2），
      // z 以键盘中心行为原点（减 rowCenter），并取反使「第 0 行」在最远处。
      const x = (layout.totalUnits / 2 - def.uStart - uWidth / 2) * unit;
      const z = (def.rowY - rowCenter) * -unit;
      // accent：键的强调色槽位。默认 'base'，布局表里可写 'mod'/'orange'。
      const accent = def.accent || 'base';
      // 顶面材质：每个键帽一份独立材质（因为高亮是逐键 lerp 的），
      // 初始颜色从 COLORS 里克隆 —— 必须克隆，否则所有键共享同一个 Color 对象。
      const topMat = new THREE.MeshBasicMaterial({
        color: (COLORS[accent] || COLORS.base).clone()
      });
      // 侧面材质按槽位选共享材质（侧面不需要逐键变色，共用即可）。
      const side = accent === 'mod' ? sideMod : accent === 'orange' ? sideOrange : cableStart;
      // 键帽是「上宽下窄」的台体：用 4 段圆柱（radialSegments=4）当模具，
      // 顶面比底面窄一点，看起来就有键盘帽的斜度。
      // 三个材质分别对应侧面 / 顶面 / 底面（底面看不见，压深色省事）。
      const cap = new THREE.Mesh(keyCapGeometry(w / d), [side, topMat, K.flat('#1f1f1d')]);
      cap.scale.set(d, CAP_H, d);
      cap.userData.__key = true;
      // holder：键帽容器。下沉动画作用在它身上（改 position.y），
      // 这样键帽本体与圆点会一起动，不用分别处理。
      const holder = new THREE.Group();
      holder.position.set(x, MW + 0.01, z);
      // 键帽前缘的小圆点，位置比键帽顶面高 0.001 避免 z-fighting，
      // 沿 z 往前偏 0.36 倍键深，落在键帽前缘。
      const dot = new THREE.Mesh(dotGeo, dotMat);
      dot.position.set(0, CAP_H + 0.001, -d * 0.36);
      dot.userData.__key = true;
      holder.add(cap, dot);
      capGeo.add(holder);
      // 登记键状态。x/z 是局部坐标（相对 board），
      // 外部要用世界坐标请走 keyTop() 或自己加 board.position。
      // pressedAt 初始 -100 表示「很久以前」，避免首帧被判为刚按下。
      keys.set(def.code, {
        code: def.code,
        label: def.label,
        holder,
        top: topMat,
        base: COLORS[accent] || COLORS.base,
        x,
        z,
        down: false,
        pressedAt: -100,
        glow: 0,
        depth: 0,
        weight: 0
      });
    }
      // 把装饰件挂回新的 Esc 键。如果新布局里没有 Esc（理论上不会），装饰件就丢弃。
    if (decorNodes.length) {
      const target = keys.get('Escape');
      if (target) {
        for (const node of decorNodes) {
          target.holder.add(node);
        }
      }
    }
    return true;
  };
  // 初始按 64 键布局建一次。keyboardLayouts.js 尚未加载时会自动回退到 64。
  buildLayout('64');
  // 复用的世界坐标向量，供 keyTop 默认参数使用，避免每帧分配。
  const world = new THREE.Vector3();
  // K.keyboard 是对外接口：behavior.js 只通过它来按键、换主题、换布局、
  // 查询键帽世界坐标（用于让猫爪落在正确位置）。
  // 内部状态（keys、COLORS、caseRim 等）不对外暴露，避免外部直接改。
  K.keyboard = {
    group: board,
    releaseAll() {
      // releaseAll()：把所有键复位成「未按下」。
      // 窗口失焦时调用 —— 否则用户按着键切走，键帽会一直保持下沉状态。
      for (const k of keys.values()) {
        k.down = false;
        k.weight = 0;
        k.pressedAt = -100;
      }
    },
    // weigh(cx, range, extra)：给每个键算一个 0/1 权重，表示「它是否在猫爪落点附近」。
    //   cx    —— 目标 x 坐标（世界坐标）
    //   range —— 允许的横向误差
    //   extra —— 额外的点列表 [{x,z}]，用于双爪同时按下时另一只爪的位置
    // 权重会在 update 里被换算成键帽下沉量（见 weight * 0.024）。
    weigh(cx, range, extra = []) {
      for (const k of keys.values()) {
        const wx = k.x + board.position.x;
        const wz = k.z + board.position.z;
        k.weight = Math.abs(wx - cx) < range || extra.some(p => Math.abs(p.x - wx) < 0.1 && Math.abs(p.z - wz) < 0.09) ? 1 : 0;
      }
    },
    // setTheme(name, custom)：切换键盘配色。
    //   name   —— THEMES 里的键名（cream/dark/pink/mint），或 K.boardThemes 注册的自定义主题
    //   custom —— 直接传一个主题对象，优先级最高
      // 三级回退：显式对象 → 内置主题 → 插件注册的主题 → 默认 cream。
      // 这样即使插件传了不存在的主题名也不会崩。
    setTheme(name, custom) {
      const theme = custom || THEMES[name] || K.boardThemes && K.boardThemes[name] || THEMES.cream;
      // 键帽顶面颜色按 base/mod/orange 三个槽位同步到 COLORS，
      // 之后 update 里做 lerp 高亮时用的是 COLORS 里的对象，所以必须原地 set 而不是重新赋值。
      ['base', 'mod', 'orange'].forEach((slot, i) => COLORS[slot].set(theme.tops[i]));
      // 键帽侧面同理：cableStart/sideMod/sideOrange 是三个共享材质，原地改 color 即可全局生效。
      [cableStart, sideMod, sideOrange].forEach((mat, i) => mat.color.set(theme.sides[i]));
      caseMesh.material.color.set(theme.case);
      plate.material.color.set(theme.plate);
      HIT.set(theme.hit || '#b9d84f');
      K.mouseProp.setColors(theme.mouse);
      K.cup.setColors(theme.cup);
      if (K.boardDecor) {
        K.boardDecor(name);
      }
      // 主题切换后，已经亮着的键要立刻按新配色重算一遍高亮，
      // 否则会停留在旧主题的高亮色上直到下次按键。
      for (const k of keys.values()) {
        k.top.color.copy(k.base).lerp(HIT, k.glow);
      }
    },
    // randomLetter()：随机挑一个字母键。
    // 用于「猫乱按键盘」的行为 —— 只挑 A-Z，不挑功能键，
    // 否则屏幕上会弹出菜单或关闭窗口。
    randomLetter() {
      const letters = [...keys.values()].filter(k => /^Key[A-Z]$/.test(k.code));
      return letters[Math.floor(Math.random() * letters.length)];
    },
      // hitMeshes：参与鼠标拾取的网格（点击/悬停检测用）。
      // 只登记外壳与面板，不登记键帽 —— 键帽的交互走 behavior.js 的按键逻辑。
    hitMeshes: [caseMesh, plate],
      // 当前布局 id 与可选布局列表。layouts 来自 keyboardLayouts.js 的键名。
    layout: '64',
    layouts: K.keyboardLayouts ? Object.keys(K.keyboardLayouts) : ['64'],
    // setLayout(id)：切换键盘布局（64/87/96/108）。
    // 返回 true 表示切换成功，false 表示布局表里没有这个 id。
    setLayout(id) {
      if (id === this.layout) {
        return true;
      }
      if (!buildLayout(id)) {
        return false;
      }
      this.layout = id;
      return true;
    },
    // setOutline(value)：设置键盘外壳白边宽度系数。
    // 0 = 不画外壳，1 = 原版外观，3 = 300% 粗。
    // 返回值是夹紧后的实际系数，调用方可据此判断是否生效。
    setOutline(value) {
      // PUDDING-FORK[F020] 键盘白边宽度，0 = 不绘制外壳，1 = 原版，3 = 300%。
      const n = Number(value);
      caseRim = K.clamp(Number.isFinite(n) ? n : 1, 0, 3);
      button(caseRim);
      // 两层外壳同时缩放：外层（米白，加粗 0.03）与内层（深色描边，加粗 0.013）。
      // 位置 y 也跟着抬一点（-grow * 0.3），否则变粗后外壳会陷进桌面。
      for (const [shellMesh, grow, order] of [
        [shellOuter, 0.03, -2],
        [shellInner, 0.013, -1]
      ]) {
        shellMesh.scale.set(MOUSE_W + grow * caseRim, MOUSE_H + grow * caseRim, MOUSE_L + grow * caseRim);
        shellMesh.position.y = -grow * caseRim * 0.3;
        shellMesh.visible = caseRim > 0.001;
      }
      return caseRim;
    },
    // setBoardShift(shift, withMouse)：桌面布局的核心函数。
    // 把「键盘（+ 可选鼠标区）」作为一个整体，居中到小猫身体中轴。
    //   shift     —— 额外横向偏移（通常来自设置里的位置微调）
    //   withMouse —— 是否把鼠标区域算进整体宽度
    // 两件事一起做：更新鼠标的固定活动区域（bounds），以及键盘自身的 x。
    setBoardShift(shift, withMouse = true) {
      // PUDDING-FORK[F023] 桌面布局：没有鼠标区域时键盘单独居中；有鼠标区域时
      // “鼠标固定区域 + 间距 + 键盘”整体居中到小猫身体中轴。
      // 居中基准：小猫身体的 home.x（cat.js 提供），加上用户微调量。
      // K.cat.home 尚未初始化时退化为 0，避免首帧报错。
      const centerX = (K.cat && K.cat.home ? K.cat.home.x : 0.0) + (typeof shift === 'number' && Number.isFinite(shift) ? shift : 0);
      // 整体宽度：带鼠标区时 = 鼠标区宽 + 间隙 + 键盘宽；不带时只有键盘宽。
      // 常量名含义：MOUSE_ZONE_W 鼠标区宽、wheel 鼠标区与键盘之间的间隙、sideMat 键盘宽。
      const totalW = withMouse ? MOUSE_ZONE_W + wheel + sideMat : sideMat;
      // 整体左边界。下面两种模式都基于它算具体位置。
      const left = centerX - totalW / 2;
      if (withMouse) {
        // 带鼠标区：鼠标区占左侧 onTop 宽，键盘从 onTop + wheel 开始。
        // bounds 是鼠标可移动的矩形范围，边距各留 0.02 防止贴边。
        MOUSE_HOME.x = left + MOUSE_ZONE_W / 2;
        K.mouseProp.bounds = {
          xMin: left + 0.02,
          xMax: left + MOUSE_ZONE_W - 0.02,
          zMin: MOUSE_HOME.z - 0.16,
          zMax: MOUSE_HOME.z + 0.16
        };
        board.position.x = left + MOUSE_ZONE_W + wheel + sideMat / 2;
      } else {
        // 不带鼠标区（隐藏鼠标时）：键盘直接居中，鼠标只是被挪到画面外，
        // bounds 置 null 表示「不做边界限制」，走旧版的 tanh 软限制逻辑。
        MOUSE_HOME.x = centerX - 0.9;
        K.mouseProp.bounds = null;
        board.position.x = centerX;
      }
      // 鼠标线缆的固定端点（插在键盘左后方），随键盘位置一起移动。
      CABLE_END.x = board.position.x - sideMat / 2 + 0.1;
    },
      // size：外壳尺寸的对外快照，behavior.js 用它算猫能站的范围。
    size: {
      W: sideMat,
      D: MOUSE_ROOM,
      H: MW,
      CAP_H
    },
    // capHolder(code)：按物理键码取「键帽容器」。
    // 猫爪要落在键帽上时，cat.js 会把 holder 的世界坐标当作落点，
    // 所以这里返回 holder 而不是 mesh —— holder 的 y 会随按键下沉。
    capHolder: code => {
      const k = keys.get(code);
      return k ? k.holder : null;
    },
    // surfaceAt(x, z)：查询键盘表面上某点的 y 高度。
    // 猫在键盘上走动时，脚的高度要靠它来贴地：
    // 在键帽范围内取键帽顶面高度，超出范围则平滑过渡到桌面高度。
    //   out = max(横向超出量, 纵向超出量)，>0 表示已在键盘外
    surfaceAt(x, z) {
      const dx = x - board.position.x;
      const dz = z - board.position.z;
      const out = Math.max(Math.abs(dx) - sideMat / 2, Math.abs(dz) - MOUSE_ROOM / 2);
      const topY = board.position.y + MW + 0.01 + CAP_H - 0.024 - dz * Math.sin(board.rotation.x);
      // K.smooth(-0.02, 0.06, out)：在边缘 ±0.02~0.06 的窄带里做过渡，
      // 让猫爪从键帽走到桌面时高度连续，不会「掉下去」。
      return K.mix(topY, board.position.y, K.smooth(-0.02, 0.06, out));
    },
    // resolve(code)：把任意键码解析成实际存在的键对象。
    // 先直接查，再查别名表（例如 NumpadEnter → Enter、F5 → Digit5）。
    // 找不到返回 null，调用方需自行判空。
    resolve(code) {
      return keys.get(code) || keys.get(ALIAS[code]) || null;
    },
    // leftHand(code)：该键是否属于左手区（用于决定伸哪只爪）。
    // 小键盘一律归右手，所以直接返回 false。
    leftHand(code) {
      // PUDDING-FORK[F018] 左右手按标准指法用显式键表判断，不能依赖键位坐标或渲染位置。
      if (typeof code !== 'string' || code.startsWith('Numpad')) {
        return false;
      }
      // 先把键码归一化（别名表转换），再查左手集合。
      const canonical = ALIAS[code] || code;
      return LEFT_HAND.has(canonical);
    },
    // label(code)：取键帽上应显示的文字。
    // 三级回退：特殊显示表 W（如 Backquote 显示 `）→ 键对象自带的 label → 原样返回。
    label(code) {
      const k = this.resolve(code);
      return W[code] || (k ? k.label : /^F\d+$/.test(code) ? code : code);
    },
      // 先刷新矩阵：keyTop 要用 board.matrixWorld，若本帧还没渲染过就是旧值。
    // keyTop(k, out)：把某个键的「帽顶中心」换算成世界坐标。
    // 用于让猫爪精确落在键帽上。out 参数可复用向量，避免每帧分配。
    // 注意 depth：键被按下时 holder 会下沉，帽顶也要跟着降，所以这里减 k.depth。
    keyTop(k, out = world) {
      board.updateMatrixWorld();
      return out.set(k.x, MW + 0.01 + CAP_H - k.depth, k.z).applyMatrix4(board.matrixWorld);
    },
    // update(dt)：每帧更新所有键的动画状态。
    // 两件事：键帽下沉（depth）与高亮（glow），都用指数趋近做平滑。
    // 按下时用更快的速率（60/40）响应，松开时用更慢的速率（24/5）回弹 ——
    // 这是键盘手感的通用做法：按下去要脆，弹回来要软。
    update(dt) {
      // target：本帧键帽应下沉多少。
      //   down（真实按下）→ 0.032，比 weight（猫爪压住）的 0.024 更深，
      //   这样「用户按键」和「猫踩键」在视觉上能区分开。
      for (const k of keys.values()) {
        const target = Math.max(k.down ? 0.032 : 0, k.weight * 0.024);
        k.depth += (target - k.depth) * K.approach(k.down ? 60 : 24, dt);
        k.glow += ((k.down ? 1 : 0) - k.glow) * K.approach(k.down ? 40 : 5, dt);
      // holder 的基础 y 是外壳厚 + 0.01，减去 depth 就是下沉后的位置。
        k.holder.position.y = MW + 0.01 - k.depth;
        k.top.color.copy(k.base).lerp(HIT, k.glow);
      }
    }
  };
  // ===== 鼠标（含线缆）=====
  // 鼠标是一个独立的 Group，跟着弹簧偏移在固定区域内漂移，
  // 并用一条二次贝塞尔管（cable）连回键盘 —— 移动时线缆会自然弯曲。
  const mouse = new THREE.Group();
  // MOUSE_HOME：鼠标的「家」位置 —— 所有偏移都相对它计算。
  // 初始值随便给，setBoardShift 会按键盘位置重算。
  const MOUSE_HOME = V(-1.2, 0.02, 0.96);
  mouse.position.copy(MOUSE_HOME);
  // 鼠标能向前（朝键盘方向）移动的最大距离。
  // 取 0.02 下限，避免键盘贴得太近时出现除以 0（下面用 tanh 做软限位）。
  const maxForward = () => Math.max(0.02, board.position.x - (sideMat + 0.05) / 2 - 0.19 - MOUSE_HOME.x);
  // shape：鼠标的几何容器。单独一层是为了能整体做侧倾（rotation.z）
  // 而不影响 mouse 的位置与线缆计算。
  const shape = new THREE.Group();
  shape.rotation.y = -0.18;
  mouse.add(shape);
  // 鼠标椭球的三轴半径：宽 / 高 / 长。
  // 后面的 onTop、外壳缩放、侧键位置全部基于这三个常量。
  const MOUSE_W = 0.145;
  const MOUSE_H = 0.1;
  const MOUSE_L = 0.21;
  // 鼠标上盖：半球（上半球），下面再补一个平底。
  const domeGeo = new THREE.SphereGeometry(1, 40, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  // 鼠标上盖用半球（phiLength 全周、thetaLength 半周）做圆顶，
  // 再逐顶点做两件事：
  //   1. 后部收窄（z 越大越窄），做出鼠标「前宽后窄」的轮廓；
  //   2. 写入顶点色，从上到下由亮到暗，做出体积感。
  // 顶点色比光照便宜得多，且不受渲染器光照设置影响。
  {
  // q/top/tmpColor 只在这个块里用，用花括号限制作用域，避免污染外层。
    const q = domeGeo.attributes.position;
    const top = [];
    const LIGHT = new THREE.Color('#fbfbf3');
    const DARK = new THREE.Color('#dedad0');
    const tmpColor = new THREE.Color();
    for (let i = 0; i < q.count; i++) {
      // 原始球面坐标。y 是「高度」，z 是「前后」，x 是「左右」。
      const x = q.getX(i);
      const y = q.getY(i);
      const z = q.getZ(i);
      // 前后收窄：z 越大（越靠后）横向与高度都收一点，形成鼠标的握把。
      q.setXYZ(i, x * (1 - z * 0.14), y * (1 - z * 0.18), z);
      tmpColor.copy(DARK).lerp(LIGHT, K.smooth(0.15, 0.75, y));
      top.push(tmpColor.r, tmpColor.g, tmpColor.b);
    }
    domeGeo.setAttribute('color', new THREE.Float32BufferAttribute(top, 3));
  }
  // 上盖材质：开顶点色，基色设为白（顶点色会与之相乘，所以白色表示「完全用顶点色」）。
  const bodyMat = new THREE.MeshBasicMaterial({
    vertexColors: true,
    color: '#ffffff'
  });
  // dome 是鼠标的可见主体，也是鼠标拾取的主要目标。
  const dome = new THREE.Mesh(domeGeo, bodyMat);
  dome.scale.set(MOUSE_W, MOUSE_H, MOUSE_L);
  // shell(color, grow, order)：鼠标外壳层。与键盘外壳同理，
  // 放大一圈只画背面，得到「描边」效果。order 越小越先画（在越下层）。
  const shell = (color, grow, order) => {
    const m = new THREE.Mesh(domeGeo, K.back(color));
    m.scale.set(MOUSE_W + grow, MOUSE_H + grow, MOUSE_L + grow);
    m.position.y = -grow * 0.3;
    m.renderOrder = order;
    return m;
  };
  // onTop(x, z)：查询鼠标上盖在某点的 y 高度。
  // 球面方程变形而来：椭球上 y = H·√(1 − (x/W)² − (z/L)²)，
  // 其中 W、L 还要按 z 施加与顶点收窄一致的缩放，才能和实际网格吻合。
  // 用途：让鼠标上的滚轮、侧键、线缆起点都贴在曲面上，而不是浮空。
  const onTop = (x, z) => MOUSE_H * (1 - z * 0.18 / MOUSE_L) * Math.sqrt(Math.max(0, 1 - (x / (MOUSE_W * (1 - z * 0.14 / MOUSE_L))) ** 2 - (z / MOUSE_L) ** 2));
  const seam = new K.TaperTube(12, 4, new THREE.MeshBasicMaterial({
    color: '#2a2a27',
    depthTest: false
  }), 6);
  // 中缝：一条沿鼠标中轴的细管，画出左右键的分界。
  // depthTest: false + renderOrder 6 → 永远画在最上层，不会被上盖遮住。
  seam.update((t, out) => {
    const z = K.mix(MOUSE_L * 0.02, MOUSE_L * 0.95, t);
    return out.set(0, onTop(0, z) + 0.002, z);
  }, () => 0.0045);
  // 滚轮：一个小椭球，颜色随「滚动/点击」状态在中黄与黄绿之间 lerp。
  const wheelMat = new THREE.MeshBasicMaterial({
    color: '#e9a94f',
    depthTest: false
  });
  const wheelMesh = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), wheelMat);
  const WHEEL_SIZE = V(0.016, 0.012, 0.03);
  wheelMesh.scale.copy(WHEEL_SIZE);
  wheelMesh.position.set(0, onTop(0, MOUSE_L * 0.5) + 0.004, MOUSE_L * 0.5);
  wheelMesh.renderOrder = 7;
  // 滚轮纹路：三个小球沿滚轮弧面排布，随 turn 角度滚动 ——
  // 这是「滚轮真的在转」的视觉暗示。共用同一个材质，靠 opacity 统一显隐。
  const buttonMat = new THREE.MeshBasicMaterial({
    color: '#5d3a10',
    transparent: true,
    opacity: 0,
    depthTest: false
  });
  const wheelLines = [0, 1, 2].map(() => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 4), buttonMat);
    m.renderOrder = 8;
    return m;
  });
  // sideButton(startAngle, offsetX)：鼠标侧键的高亮片。
  // 用四分之一圆环（CircleGeometry 的 thetaLength=π/2）切出弧形，
  // 平放后贴在鼠标侧面；按下时 opacity 从 0 升到 1。
  const sideButton = (startAngle, offsetX) => {
    const geo = new THREE.CircleGeometry(1, 24, startAngle, Math.PI / 2);
    geo.rotateX(Math.PI / 2);
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      color: '#9cc63a',
      transparent: true,
      opacity: 0,
      depthTest: false,
      side: THREE.DoubleSide
    }));
    m.scale.set(MOUSE_W * 0.78, 1, MOUSE_L * 0.82);
    m.position.set(offsetX, onTop(0.04, MOUSE_L * 0.4) + 0.001, MOUSE_L * 0.08);
    m.renderOrder = 5;
    return m;
  };
  // 左右键高亮片。startAngle 相差 90° 让两片分居左右，
  // offsetX 微调左右位置（±0.004），避免两片重叠。
  const sideButtons = {
    left: sideButton(0, 0.004),
    right: sideButton(Math.PI / 2, -0.004)
  };
  const decorGroup = new THREE.Group();
  // 两层外壳：外层米白（粗）+ 内层深色（细），叠出双线描边。
  const shellOuter = shell('#f4f1e6', 0.03, -2);
  const shellInner = shell('#1d1d1b', 0.013, -1);
  // 按固定顺序加入，保证绘制层次：外壳 → 上盖 → 侧键高亮 → 中缝 → 滚轮 → 纹路 → 装饰。
  shape.add(shellOuter, shellInner, dome, sideButtons.left, sideButtons.right, seam.mesh, wheelMesh, ...wheelLines, decorGroup);
  // 点击涟漪：一个圆环，从鼠标中心向外扩散并淡出。
  // 用 RingGeometry 内半径 0.86 外半径 1，缩放整体来放大。
  const rippleMat = new THREE.MeshBasicMaterial({
    color: '#b9d84f',
    transparent: true,
    opacity: 0,
    depthWrite: false
  });
  const ripple = new THREE.Mesh(new THREE.RingGeometry(0.86, 1, 40).rotateX(-Math.PI / 2), rippleMat);
  ripple.position.y = 0.004;
  ripple.renderOrder = -3;
  ripple.visible = false;
  mouse.add(ripple);
  // 鼠标挂在场景根节点，而不是键盘下 —— 因为它要独立移动。
  K.scene.add(mouse);
  // 鼠标配色（可被主题覆盖）。五个 Color 对象原地 set，
  // 因此材质引用不变，改色不需要重建材质。
  const WHITE = new THREE.Color('#ffffff');
  const BODY = new THREE.Color('#f8f7f0');
  const LIT = new THREE.Color('#dff09a');
  const WHEEL = new THREE.Color('#e9a94f');
  const MOUSE_HIT = new THREE.Color('#b9d84f');
  // MOUSE_COLORS：鼠标的默认配色。字段名与 setColors 的入参一致。
  const MOUSE_COLORS = {
    white: '#ffffff',
    body: '#f8f7f0',
    lit: '#dff09a',
    wheel: '#e9a94f',
    cable: '#2a2a27',
    hit: '#b9d84f',
    button: '#9cc63a'
  };
  // 线缆：一条 24 段的管，中心线是二次贝塞尔曲线，
  // 从鼠标尾部（CABLE_START）经控制点（CABLE_MID）到键盘左后方（CABLE_END）。
  // 每帧随鼠标位置重算，所以移动鼠标时线缆会自然弯折。
  const cable = new K.TaperTube(24, 6, K.flat('#2a2a27'), 1);
  K.scene.add(cable.mesh);
  // 线缆的三个控制点（每帧重算）：
  //   CABLE_START —— 鼠标尾部
  //   CABLE_MID   —— 贝塞尔控制点（决定弯曲形状）
  //   CABLE_END   —— 插在键盘上的固定端
  // 另外 faceTop 是鼠标顶面采样点，复用避免分配。
  const CABLE_START = V(0, 0, 0);
  const CABLE_END = V(-1.6, 0.02, 1.7);
  const CABLE_MID = V(0, 0, 0);
  const faceTop = V(0, 0, 0);
  // K.mouseProp：鼠标对外接口。
  // 内部用弹簧（follow）驱动 offset，再用 tanh 或 bounds 限制活动范围，
  // 这样鼠标移动有一点「重量感」，不会硬邦邦地贴着目标点。
  K.mouseProp = {
    group: mouse,
    home: MOUSE_HOME,
    hitMeshes: [dome],
    offset: V(0, 0, 0),
    kick: V(0, 0, 0),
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
      // follow：驱动鼠标偏移的弹簧。频率 4Hz、阻尼 0.75 —— 轻微过冲，有重量感。
    follow: new K.Spring(V(0, 0, 0), 4, 0.75),
    // update(dt, input)：每帧更新鼠标状态。
    //   input = { left, right, other } 表示当前按下的鼠标键
    // 顺序：推进弹簧 → 限位 → 应用到 group → 更新按键高亮 → 更新滚轮 → 重算线缆。
    update(dt, input) {
      // kick 衰减：外部（behavior.js）给一个瞬时速度，这里按 3/s 的速率衰减掉，
      // 再把它作为弹簧的目标位置 —— 于是鼠标会「被推一下然后弹回原位」。
      this.kick.multiplyScalar(1 - K.approach(3, dt));
      this.offset.copy(this.follow.step(this.kick, dt));
      // 限位策略二选一：
      //   有 bounds（新版桌面布局）→ 硬夹紧在矩形内；
      //   无 bounds（旧版）→ 用 tanh 做软限位：越靠近上限走得越慢，永远不会越界。
      // tanh 的好处是连续可导，弹簧不会在边界处抖动。
      if (this.bounds) {
        this.offset.x = Math.min(Math.max(this.offset.x, this.bounds.xMin - MOUSE_HOME.x), this.bounds.xMax - MOUSE_HOME.x);
        this.offset.z = Math.min(Math.max(this.offset.z, this.bounds.zMin - MOUSE_HOME.z), this.bounds.zMax - MOUSE_HOME.z);
      } else if (this.offset.x > 0) {
        const limit = maxForward();
      // 软限位的实现：offset.x = limit * tanh(offset.x / limit)，
      // 当 offset.x << limit 时近似线性（自由移动），接近 limit 时渐近饱和。
        this.offset.x = limit * Math.tanh(this.offset.x / limit);
      }
      // 把偏移应用到实际位置。注意 mouse.position 是 MOUSE_HOME + offset，
      // 而 bounds 夹紧作用在最终位置上（含 MOUSE_HOME），两者坐标系不同，别混。
      mouse.position.copy(MOUSE_HOME).add(this.offset);
      if (this.bounds) {
        mouse.position.x = Math.min(Math.max(mouse.position.x, this.bounds.xMin), this.bounds.xMax);
        mouse.position.z = Math.min(Math.max(mouse.position.z, this.bounds.zMin), this.bounds.zMax);
      } else {
        // PUDDING-FORK[F021] 鼠标的弹簧偏移也不能把它推出画布左边界。
        mouse.position.x = Math.max(-1.2, mouse.position.x);
      }
      // any：是否有任意鼠标键按下。用于整体压缩效果。
      const any = input.left || input.right || input.other;
      // pressed：整体按下量（0..1），用于鼠标整体的压缩形变。
      this.pressed += ((any ? 1 : 0) - this.pressed) * K.approach(30, dt);
      // 左右键/中键的高亮量各自独立平滑。
      for (const side of ['left', 'right', 'other']) {
        this.lit[side] += ((input[side] ? 1 : 0) - this.lit[side]) * K.approach(30, dt);
      }
      sideButtons.left.material.opacity = this.lit.left;
      sideButtons.right.material.opacity = this.lit.right;
      // 左右键按下时鼠标整体侧倾：右键按下往右歪，左键往左歪。
      shape.rotation.z = (this.lit.right - this.lit.left) * 0.12;
      // turning：滚轮发光计时器，从 1 线性衰减到 0（0.5 秒）。
      this.turning = Math.max(0, this.turning - dt / 0.5);
      // glow：滚轮发光强度，取「中键按下」与「刚滚动过」两者的较大值。
      const glow = Math.max(this.lit.other, this.turning);
      wheelMat.color.copy(WHEEL).lerp(MOUSE_HIT, glow);
      wheelMesh.scale.set(WHEEL_SIZE.x * (1 + glow * 0.5), WHEEL_SIZE.y * (1 - this.lit.other * 0.4), WHEEL_SIZE.z * (1 + glow * 0.2));
      buttonMat.opacity = Math.min(1, this.turning * 3);
      // 滚轮纹路沿弧面滚动：
      //   phase —— 每个球错开 1/3 圈，加上 turn 的滚动量
      //   offset —— 换算成沿 z 轴的位移，限制在 ±0.8 倍滚轮长度内
      //   factor —— 球面高度因子，让纹路贴着滚轮曲面走而不是穿模
      // 最后按 factor 压扁球的 y，视觉上就是贴在弧面上的一条线。
      wheelLines.forEach((m, i) => {
        const phase = ((i / 3 + this.turn * 0.25) % 1 + 1) % 1;
        const offset = (phase - 0.5) * 2 * wheelMesh.scale.z * 0.8;
        const factor = Math.sqrt(1 - (offset / wheelMesh.scale.z) ** 2);
        m.position.set(wheelMesh.position.x, wheelMesh.position.y + wheelMesh.scale.y * factor, wheelMesh.position.z + offset);
        m.scale.set(wheelMesh.scale.x * 1.05 * factor, 0.003, 0.005);
        m.visible = buttonMat.opacity > 0.01;
      });
      // 整体形变：按下时变矮变宽（体积守恒的观感），侧面材质随之提亮。
      shape.scale.set(1 + this.pressed * 0.06, 1 - this.pressed * 0.2, 1 + this.pressed * 0.03);
      // bodyMat.color：flat 模式用 BODY 单色，3d 模式用白色（让顶点色完全生效），
      // 再叠一点 LIT 高亮表示按下。
      bodyMat.color.copy(this.flat ? BODY : WHITE).lerp(LIT, this.pressed * 0.4);
      // 点击涟漪：rippleAge 从 0 涨到 1（0.45 秒），
      // 环半径按 1-(1-age)² 缓出放大，透明度线性淡出。
      // 只在鼠标可见时显示，避免隐藏状态下浪费绘制。
      this.rippleAge = Math.min(1, this.rippleAge + dt / 0.45);
      ripple.visible = this.rippleAge < 1 && mouse.visible;
      if (ripple.visible) {
        const age = this.rippleAge;
        ripple.scale.setScalar(K.mix(0.2, 0.4, 1 - (1 - age) ** 2));
        rippleMat.opacity = (1 - age) * 0.85;
      }
      // 先刷新鼠标的世界矩阵，下面要把局部点变换到世界坐标。
      mouse.updateMatrixWorld();
      // 重算线缆：起点在鼠标尾部（取 shape 的世界变换），
      // 终点在键盘左后方，中间控制点取两点中点再往右后偏移，
      // 得到一条「先向后甩再绕回」的自然弧线。
      CABLE_START.set(0, MOUSE_H * 0.25, MOUSE_L * 0.98).applyMatrix4(shape.matrixWorld);
      CABLE_MID.set((CABLE_START.x + CABLE_END.x) / 2 + 0.1, 0.02, (CABLE_START.z + CABLE_END.z) / 2 + 0.12);
      cable.update((t, out) => out.set((1 - t) ** 2 * CABLE_START.x + (1 - t) * 2 * t * CABLE_MID.x + t * t * CABLE_END.x, (1 - t) ** 2 * CABLE_START.y + (1 - t) * 2 * t * CABLE_MID.y + t * t * CABLE_END.y, (1 - t) ** 2 * CABLE_START.z + (1 - t) * 2 * t * CABLE_MID.z + t * t * CABLE_END.z), () => 0.011);
    },
      // cable：线缆开关（用户可在设置里关掉）。
    cable: true,
    // click(side)：鼠标点击。立刻置满按下状态并重置涟漪，
    // 后续衰减交给 update 里的指数趋近。
    click(side) {
      this.pressed = 1;
      this.lit[side] = 1;
      this.rippleAge = 0;
    },
    // roll(delta)：滚轮滚动 delta 格，并触发 0.5 秒的发光。
    roll(delta) {
      this.turn += delta;
      this.turning = 1;
    },
    // setVisible(v)：显示/隐藏鼠标。线缆跟随可见性（且要求 cable 开关为真）。
    setVisible(visible) {
      mouse.visible = visible;
      cable.mesh.visible = visible && this.cable;
    },
    // setCable(on)：单独控制线缆显隐。用户可以在设置里关掉线缆。
    setCable(on) {
      this.cable = on;
      cable.mesh.visible = on && mouse.visible;
    },
    // setColors(colors)：应用鼠标配色。
    // 未提供的字段回退到 MOUSE_COLORS 默认值；
    // button 未提供时从 hit 色派生（降饱和、降亮度），保证和整体协调。
    setColors(colors) {
      colors = colors || MOUSE_COLORS;
      WHITE.set(colors.white || colors.body);
      BODY.set(colors.body);
      LIT.set(colors.lit);
      WHEEL.set(colors.wheel);
      MOUSE_HIT.set(colors.hit);
      cable.mesh.material.color.set(colors.cable || MOUSE_COLORS.cable);
      const buttonColor = colors.button ? new THREE.Color(colors.button) : new THREE.Color(colors.hit).offsetHSL(0, -0.09, -0.08);
      for (const m of [sideButtons.left, sideButtons.right]) {
        m.material.color.copy(buttonColor);
      }
      rippleMat.color.set(colors.hit);
    },
      // size：鼠标三轴半径的对外快照。
    // decor：挂在鼠标上的装饰件容器（供 boardDecor 扩展用）。
    decor: decorGroup,
    size: {
      MW: MOUSE_W,
      MH: MOUSE_H,
      ML: MOUSE_L
    },
      // onTop：鼠标上盖高度采样函数，behavior.js 用它把猫爪贴到鼠标上。
    onTop,
    // setStyle(style)：'3d' 用顶点色做体积感；其它值（'flat'）用单色平涂。
    // 平涂模式更省，也更贴合整体扁平风格，是默认值。
    setStyle(style) {
      const flat = style !== '3d';
      this.flat = flat;
      bodyMat.vertexColors = !flat;
      bodyMat.color.copy(flat ? BODY : WHITE);
      bodyMat.needsUpdate = true;
    },
    // top(out)：鼠标顶面中心的世界坐标，供猫爪落点使用。
    top(out) {
      mouse.updateMatrixWorld();
      return out.copy(faceTop.set(0, MOUSE_H + 0.045, -MOUSE_L * 0.3)).applyMatrix4(shape.matrixWorld);
    }
  };
  // ===== 咖啡杯 ===== 桌面上的装饰道具，可以开关、可换配色，
  // 杯口会冒两缕程序化生成的蒸汽（用 TaperTube 拉出来）。
  const cup = new THREE.Group();
  // CUP_HOME：杯子的固定位置（键盘左侧、猫身侧）。
  const CUP_HOME = V(-1, 0.02, -0.28);
  const ORDER_OFFSET = -10;
  cup.position.copy(CUP_HOME);
  // steam：两缕蒸汽的状态数组，每项 { tube, x, phase }。
  const steam = [];
  {
    // fade(m)：恒等函数。历史遗留 —— 曾经用来做透明度衰减，现已无用，
    // 但保留调用点可以减少改动面（返回同一个材质对象）。
    const fade = m => m;
    // 杯子半径。杯高见 MUG_H。
    const R_CUP = 0.15;
    const MUG_H = 0.29;
    const mugMat = fade(K.flat('#9fcdea'));
    const lipMat = fade(K.flat('#f8f7ef'));
    const inkMat = fade(K.back('#1d1d1b'));
    const rimMat = fade(K.back('#f4f1e6'));
    const coffeeMat = fade(K.flat('#6f4a30'));
    const cremaMat = fade(K.flat('#a77a52'));
    const printMat = fade(K.flat('#f8f7ef'));
    // 杯身：圆柱，底部略收（0.9 倍），让杯子看起来是放在桌面上的。
    const mugGeo = new THREE.CylinderGeometry(R_CUP, R_CUP * 0.9, MUG_H, 36);
    mugGeo.translate(0, MUG_H / 2, 0);
    const mug = new THREE.Mesh(mugGeo, mugMat);
      // 三层同心放大：深色墨线 → 米白外圈，形成杯子的描边。
      // renderOrder 递减保证外圈画在内圈之前（被内圈盖住中间部分）。
    const ink = new THREE.Mesh(mugGeo, inkMat);
    ink.scale.set(1.1, 1.04, 1.1);
    ink.position.y = -0.005;
    ink.renderOrder = -1;
    const rim = new THREE.Mesh(mugGeo, rimMat);
    rim.scale.set(1.22, 1.09, 1.22);
    rim.position.y = -0.012;
    rim.renderOrder = -2;
      // 杯口：一圈细圆环，比杯身半径略小，做出陶瓷厚边。
    const lip = new THREE.Mesh(new THREE.TorusGeometry(R_CUP - 0.012, 0.014, 8, 36).rotateX(Math.PI / 2), lipMat);
    lip.position.y = MUG_H;
      // 咖啡液面 + 一圈奶泡（RingGeometry 做的环）。
      // 都旋转 -90° 放平，y 略高于杯口（+0.002/0.004）避免与杯身 z-fighting。
    const coffee = new THREE.Mesh(new THREE.CircleGeometry(R_CUP - 0.02, 32), coffeeMat);
    coffee.rotation.x = -Math.PI / 2;
    coffee.position.y = MUG_H + 0.002;
    const crema = new THREE.Mesh(new THREE.RingGeometry(R_CUP * 0.42, R_CUP * 0.62, 32), cremaMat);
    crema.rotation.x = -Math.PI / 2;
    crema.position.y = MUG_H + 0.004;
      // 把手：半圆环（thetaLength=π）绕 Z 轴转 90° 立起来，
      // 贴在杯子左侧。同样做三层（填充/墨线/外圈）保持描边风格。
    const handleArc = r => new THREE.TorusGeometry(0.078, r, 10, 24, Math.PI).rotateZ(Math.PI / 2);
    const handle = new THREE.Mesh(handleArc(0.019), mugMat);
    handle.position.set(-R_CUP + 0.012, MUG_H * 0.52, 0);
    const handleInk = new THREE.Mesh(handleArc(0.03), inkMat);
    handleInk.position.copy(handle.position);
    handleInk.renderOrder = -1;
    const handleRim = new THREE.Mesh(handleArc(0.042), rimMat);
    handleRim.position.copy(handle.position);
    handleRim.renderOrder = -2;
      // 杯身印花：一大三小四个圆点组成猫爪图案。
      // 用 CircleGeometry 缩放到椭圆，位置贴在杯壁正面。
    const print = new THREE.Group();
    const dot = (x, y, rx, ry) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(1, 20), printMat);
      m.position.set(x, y, 0);
      m.scale.set(rx, ry, 1);
      print.add(m);
    };
    dot(0, -0.012, 0.036, 0.03);
    dot(-0.038, 0.03, 0.014, 0.017);
    dot(0, 0.045, 0.014, 0.017);
    dot(0.038, 0.03, 0.014, 0.017);
    print.position.set(0.01, MUG_H * 0.47, R_CUP * 0.96 + 0.004);
    // PUDDING-FORK[F043] 杯身与把手的两层描边壳不写深度。
    // 原因是把手是独立的一段 TorusGeometry，和杯身不共享几何：两层壳各自往外扩，
    // 在交界处奶白壳（管径 0.042）会从缝里透出来。关掉 depthWrite 后它们不再互相
    // 抢深度，接缝由下面的深度预写网格兜住。
    // inkMat / rimMat 是这里新建的材质（K.back 每次都 new），不是全局共用，可以就地改。
    inkMat.depthWrite = false;
    rimMat.depthWrite = false;
    // 深度预写：用只写深度、不写颜色的背面材质，给「杯身奶白壳」和「把手奶白壳」
    // 各复制一份网格。它们先画一遍深度，后面的实心杯身就不会被描边壳的缝切出白边。
    const depthOnlyMat = new THREE.MeshBasicMaterial({
      side: THREE.BackSide,
      colorWrite: false
    });
    const depthShells = [rim, handleRim].map(src => {
      const shell = new THREE.Mesh(src.geometry, depthOnlyMat);
      shell.position.copy(src.position);
      shell.scale.copy(src.scale);
      shell.renderOrder = 1;
      return shell;
    });
    cup.add(handleRim, rim, handleInk, ink, mug, handle, lip, coffee, crema, print, ...depthShells);
      // 统一给杯子的所有网格加一个渲染顺序偏移（-10），
      // 让它整体排在场景其它物体之后画（在猫和键盘的下层）。
    // 深度预写网格也一起偏移，否则它们的 renderOrder = 1 会被打乱到实心杯身之后。
    cup.traverse(o => {
      if (o.isMesh) {
        o.renderOrder += ORDER_OFFSET;
      }
    });
      // 蒸汽：两缕细管，相位错开（右侧 phase=1.7）避免同步摆动。
      // 每帧沿 y 上升、沿 x 正弦摆动，半径在两端收细。
    const steamMat = new THREE.MeshBasicMaterial({
      color: '#fbfaf3',
      transparent: true,
      opacity: 0.85,
      depthWrite: false
    });
    for (const x of [-0.035, 0.04]) {
      const tube = new K.TaperTube(14, 5, steamMat.clone(), 3);
      cup.add(tube.mesh);
      steam.push({
        tube,
        x,
        phase: x > 0 ? 1.7 : 0
      });
    }
      // 记录所有需要参与透明度渐变的材质，供 setOpacity 统一处理。
      // 注意：蒸汽的材质是克隆出来的独立对象，不在这个列表里，
      // 它们在 update 里按自身动画单独设 opacity。
    cup.userData.mats = [mugMat, lipMat, inkMat, rimMat, coffeeMat, cremaMat, printMat];
    // PUDDING-FORK[F043] 深度预写网格单独登记：它不参与颜色渐变（colorWrite 为 false），
    // 但淡出时必须停写深度，否则半透明的杯子仍会把身后的猫和键盘挡掉。
    cup.userData.depthMat = depthOnlyMat;
    cup.userData.depthShells = depthShells;
      // userData.top：杯口高度，蒸汽从这里往上冒。
    cup.userData.top = MUG_H;
      // userData.paint：可换色的三个部件（杯身/咖啡/奶泡）与印花容器。
    cup.userData.paint = {
      mug: mugMat,
      coffee: coffeeMat,
      crema: cremaMat,
      print
    };
  }
    // cupDecor：杯子上的装饰容器，供 boardDecor 扩展。
  const cupDecor = new THREE.Group();
  cup.add(cupDecor);
    // 杯子默认配色（可被主题覆盖）。
  const CUP_COLORS = {
    mug: '#9fcdea',
    coffee: '#6f4a30',
    crema: '#a77a52'
  };
  K.scene.add(cup);
  // 杯子默认隐藏，由 behavior.js 按设置决定是否显示。
  cup.visible = false;
  // K.cup：咖啡杯对外接口。
  K.cup = {
    group: cup,
    home: CUP_HOME,
    radius: 0.15,
      // hitMeshes：拾取目标。children[4] 是杯身（mug），
      // 用下标而不是引用是因为 add 顺序在构造块里固定 —— 改动顺序时务必同步这里。
    hitMeshes: [cup.children[4]],
    opacity: 1,
    // setOpacity(v)：整体透明度。
    // 关键细节：transparent 开关只在跨过 1 时切换，并置 needsUpdate ——
    // 因为改变 transparent 会触发着色器重编译，频繁切换会卡顿。
    // 完全透明时直接 visible=false，省掉整棵子树的绘制。
    setOpacity(v) {
      this.opacity = v;
      const mats = [...cup.userData.mats];
      cupDecor.traverse(o => {
        if (o.material) {
          mats.push(o.material);
        }
      });
      for (const m of mats) {
        if (m.transparent !== v < 1) {
          m.transparent = v < 1;
          m.needsUpdate = true;
        }
        m.opacity = v;
      }
        // PUDDING-FORK[F043] 杯子淡出时深度预写也要让路：opacity 掉到 1 以下就关掉
        // depthWrite，完全透明时连同网格一起隐藏。否则这只「看不见的杯子」会继续
        // 往深度缓冲里写，把身后的猫和键盘裁掉。
      const depthMat = cup.userData.depthMat;
      if (depthMat) {
        const faded = v < 1;
        if (depthMat.depthWrite === faded) {
          depthMat.depthWrite = !faded;
          depthMat.needsUpdate = true;
        }
      }
      for (const shell of cup.userData.depthShells || []) {
        shell.visible = v > 0.01;
      }
      cup.visible = v > 0.01;
    },
    // setColors(colors)：应用杯子配色。
    // print 为 false 时隐藏猫爪印花（纯色杯）。
    setColors(colors) {
      colors = colors || CUP_COLORS;
      const paint = cup.userData.paint;
      paint.mug.color.set(colors.mug);
      paint.coffee.color.set(colors.coffee);
      paint.crema.color.set(colors.crema);
      paint.print.visible = colors.print !== false;
    },
    decor: cupDecor,
      // order：杯子的渲染顺序偏移（负值 = 更靠后画）。
    order: ORDER_OFFSET,
    size: {
      R: 0.15,
      H: 0.29
    },
    // update(t, strength)：推进蒸汽动画。
    //   t        —— 累计时间（秒）
    //   strength —— 外部强度系数（例如猫睡着时减弱）
    // 每缕蒸汽：phase 在 0..1 循环，opacity 用 sin 包络（两端为 0，中间最浓），
    // 中心线上升 0.2 并做正弦摆动，半径两端收细到 0.012。
    update(t, strength = 1) {
      for (const s of steam) {
        const phase = (t * 0.45 + s.phase) % 1;
        s.tube.mesh.material.opacity = Math.sin(phase * Math.PI) * 0.8 * strength * this.opacity;
        s.tube.mesh.visible = s.tube.mesh.material.opacity > 0.02;
        if (!s.tube.mesh.visible) {
          continue;
        }
        const lift = 0.06 + phase * 0.08;
        // 中心线：x 随高度正弦摆动（摆幅随高度增大，像真的热气扩散），
        // y 匀速上升，z 固定在杯心。半径用 sin(π·t) 包络 → 两头尖中间粗。
        s.tube.update(
          (u, out) => out.set(
            s.x + Math.sin(u * 5 + t * 2 + s.phase) * 0.025 * u,
            cup.userData.top + lift + u * 0.2,
            0
          ),
          w => Math.sin(Math.PI * Math.min(1, w * 1.1 + 0.05)) * 0.012
        );
      }
    }
  };
})();
