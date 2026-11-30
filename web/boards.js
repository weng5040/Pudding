// ============================================================================
// 桌搭装饰（boards）—— 内置配色主题 + 四个位置的装饰件
// ============================================================================
//
// 【模块职责】两件事，都在 IIFE 里执行，只向 K 命名空间挂两个东西：
//   1. K.boardThemes —— 四套内置键盘/鼠标/杯子配色（paw 爪印 / strawberry 草莓 /
//      fish 鱼 / matcha 抹茶）。keyboard.js 的 setTheme 会从这里取色。
//   2. K.boardDecor(name) —— 按主题名切换装饰件，装饰件挂在四个位置：
//        · Esc 键帽上（键帽顶面）
//        · 键盘面空位上（键帽之间）
//        · 咖啡杯上（杯身 + 液面）
//        · 鼠标上盖上（贴面）
//
// 【设计约定】
// · 所有装饰件都是「实体 + 描边」双层：外层用 K.back() 反面渲染并放大一点点，
//   形成手绘感的深色轮廓线，和场景里其它物体的画法一致。
// · 几何体尽量复用（BLOB_GEO / DISC_GEO 各建一次），只有需要变形的才单独建。
// · 装饰件全部在首次调用 K.boardDecor 时构建，之后只切 visible ——
//   主题切换是高频操作（设置页里点一下就换），不能每次都重建几何体。
// · 依赖加载顺序：boards.js 在 keyboard.js 之后加载，所以能读 K.keyboard.size、
//   K.cup.size、K.mouseProp.size 这些尺寸常量。
// ============================================================================
'use strict';

(() => {
// 从 keyboard.js 取外壳尺寸：W 宽 / D 深 / H 厚 / CAP_H 键帽高。
  // 装饰件的位置几乎全部由这几个值推出来，改键盘尺寸时装饰会自动跟着走。
  const {
    W: boardW,
    D: boardD,
    H: boardH,
    CAP_H: capH
  } = K.keyboard.size;
// DARK_INK：装饰件上「点睛」用的近黑色（鱼眼睛、草莓籽的描边等）。
  // 不用纯黑 #000，留一点点暖调，和整体奶油色调更协调。
  const DARK_INK = '#1d1d1b';
// darken(hex, amount)：把颜色往纯黑插值 amount（0~1），返回 #rrggbb。
// 用 THREE.Color 的 lerp 而不是自己算 RGB —— 它工作在 sRGB 线性空间，
  // 混合结果比朴素按通道插值更自然。getHexString() 不带 #，所以手动拼。
  const darken = (hex, amount) => '#' + new THREE.Color(hex).lerp(new THREE.Color('#000000'), amount).getHexString();
// shadeSides(tops)：由键帽顶面色数组算出侧面色数组（一一对应）。
// 压暗量 = 0.08 + (1 - 亮度) * 0.1：
//   浅色键帽只压 8%，保持干净；深色键帽压得更多（最多约 18%），
//   这样深色键帽的侧面仍能看出立体感，不会糊成一片。
  // getHSL({}) 传一个空对象是为了复用同一个临时对象、避免每帧分配。
  const shadeSides = tops => tops.map(top => darken(top, 0.08 + (1 - new THREE.Color(top).getHSL({}).l) * 0.1));
// makeTheme(spec)：把「用户/内置只愿意填的 7 个颜色」展开成完整主题对象。
// 输入（都是必需项）：
//   tops    三档键帽顶面色（字母键 / 功能键 / 强调键）
//   case    键盘底座色
//   plate   定位板（键帽缝隙里露出的底板）色
//   hit     按下时的亮色（键帽、鼠标左键、桌面波纹共用）
//   mouse   鼠标本体色
//   wheel   滚轮色
//   cup     杯子配色对象 { mug, coffee, crema, print? }
// 输出比输入多两样：sides（由 tops 派生）和 mouse.lit（由 mouse+hit 派生）。
// 这样四套内置主题和 custom.js 的 BOARD_DERIVE 输出结构完全一致，
  // keyboard.js 不需要区分「内置主题」和「自定义主题」。
  const makeTheme = ({
    tops: topColors,
    case: caseColor,
    plate: plateColor,
    hit: hitColor,
    mouse: mouseColor,
    wheel: wheelColor,
    cup: cupSpec
  }) => ({
    tops: topColors,
    sides: shadeSides(topColors),
    case: caseColor,
    plate: plateColor,
    hit: hitColor,
    mouse: {
      body: mouseColor,
// mouse.lit：鼠标按下左键时的高亮色 = 本体色向 hit 混 55%。
      // 直接调 THREE.Color.lerp 并取 hex，避免为了一个颜色引入额外的工具函数。
      lit: '#' + new THREE.Color(mouseColor).lerp(new THREE.Color(hitColor), 0.55).getHexString(),
      wheel: wheelColor,
      hit: hitColor
    },
    cup: cupSpec
  });
// K.boardThemes：四套内置配色主题。keyboard.js 的 setTheme 按名字取用；
// 名字同时是 K.boardDecor 的装饰件 key —— 换主题时配色和装饰一起换。
// 四套的取向：
//   paw        奶油棕 + 粉，最温和的默认款
//   strawberry 粉白，强调色用草莓红
//   fish       蓝白，冷色系
//   matcha     米绿，抹茶色系
// 每套的 cup.print: false 表示「杯子不画默认印花」——
  // 因为该主题会在杯身上贴自己的装饰件，默认印花会打架。
  K.boardThemes = {
    paw: makeTheme({
      tops: ['#fbf7ef', '#efdccb', '#f8cfd7'],
      case: '#b98b6e',
      plate: '#c39a7f',
      hit: '#f49ab0',
      mouse: '#fbf7ef',
      wheel: '#f49ab0',
      cup: {
        mug: '#f8cfd7',
        coffee: '#b98b6e',
        crema: '#e8d3bd'
      }
    }),
    strawberry: makeTheme({
      tops: ['#fffaf5', '#f9d3dc', '#fbe3e8'],
      case: '#f19bb0',
      plate: '#f4adbe',
      hit: '#ff7f95',
      mouse: '#fffaf5',
      wheel: '#e5484d',
      cup: {
        mug: '#f9d3dc',
        coffee: '#f6b3c2',
        crema: '#fde3ea',
        print: false
      }
    }),
    fish: makeTheme({
      tops: ['#f7fbfd', '#cfe6f3', '#5aa9d6'],
      case: '#2f5d8a',
      plate: '#386796',
      hit: '#7fd3f0',
      mouse: '#f7fbfd',
      wheel: '#5aa9d6',
      cup: {
        mug: '#5aa9d6',
        coffee: '#c8a27a',
        crema: '#f5efe6',
        print: false
      }
    }),
    matcha: makeTheme({
      tops: ['#f7f3e6', '#b9d39a', '#f4b6c2'],
      case: '#4f6b3a',
      plate: '#587643',
      hit: '#a9d66f',
      mouse: '#f7f3e6',
      wheel: '#8fb56a',
      cup: {
        mug: '#4f6b3a',
        coffee: '#a9c47f',
        crema: '#e6efd3',
        print: false
      }
    })
  };
// BLOB_GEO：所有「球状装饰」共用的单位球。
  // 20×14 段是个折中：肉眼看上去够圆，顶点数又不会太多（装饰件数量不少）。
  const BLOB_GEO = new THREE.SphereGeometry(1, 20, 14);
// addBlob(parent, color, [x,y,z], [sx,sy,sz], outline, geo)
// 往 parent 里加一个「椭球 + 描边」装饰，返回 [描边, 实体]。
//   outline  描边比实体大多少（绝对量，默认 0.004）。各向同性放大 ——
//            对扁球来说这会让描边在薄的方向偏厚，但视觉上反而更像手绘描边。
//   geo      可传入变形过的几何体（例如草莓的锥形球）。
// 注意先 add 描边再 add 实体：同 renderOrder 下后加的在上层，
  // 这样实体不会被描边盖住。
  function addBlob(parent, color, [x, y, z], [sx, sy, sz], outline = 0.004, geo = BLOB_GEO) {
    const blob = new THREE.Mesh(geo, K.flat(color));
    const blobOutline = new THREE.Mesh(geo, K.back(darken(color, 0.45)));
    blob.position.set(x, y, z);
    blobOutline.position.set(x, y, z);
    blob.scale.set(sx, sy, sz);
    blobOutline.scale.set(sx + outline, sy + outline, sz + outline);
    parent.add(blobOutline, blob);
    return [blobOutline, blob];
  }
// DISC_GEO：所有「圆片装饰」共用的单位圆（20 段）。
  // 圆片是平的，用来做脚印、草莓籽、杯身上的贴花等。
  const DISC_GEO = new THREE.CircleGeometry(1, 20);
// addDisc(parent, color, x, y, z, sx, sy)：加一个椭圆片（无描边）。
// scale.set(sx, sy, 1) —— 第三个分量固定 1，因为圆片躺在 XY 平面上，
// 只沿两个方向拉伸才有意义。
  // 返回 mesh，调用方常紧接着设 renderOrder 来压住下面的东西。
  function addDisc(parent, color, x, y, z, sx, sy = sx) {
    const disc = new THREE.Mesh(DISC_GEO, K.flat(color));
    disc.position.set(x, y, z);
    disc.scale.set(sx, sy, 1);
    parent.add(disc);
    return disc;
  }
// 三个常用的定位常量，避免在几十处重复算同样的表达式：
//   boardFrontZ  键盘前缘再往外 0.002 —— 贴面装饰要略微浮在表面之外，
//                否则和键盘外壳共面会 z-fighting。
//   boardMidY    键盘厚度的一半 = 键盘面的高度（桌面 y=0）。
  //   capTopY      键帽顶面高度（键帽底面在键盘面上，高 CAP_H）。
  const boardFrontZ = boardD / 2 + 0.002;
  const boardMidY = boardH * 0.5;
  const capTopY = capH;
// ESC_DECOR：挂在 Esc 键帽上的装饰。key 与主题名一致。
// 每个函数接收一个空 Group，往里面塞网格；Group 会被挂到 Esc 键帽的
  // holder 上，所以坐标系原点 = 键帽中心、y = 键帽顶面。
  const ESC_DECOR = {
// paw：肉垫。一个大的掌心 + 三个小的趾垫，粉色。
    // 掌心 z 偏 +0.012（靠近键帽前沿），三个趾垫在上方呈扇形排开。
    paw(parent) {
      addBlob(parent, '#ee8aa5', [0, capTopY + 0.008, 0.012], [0.03, 0.016, 0.024]);
      for (const [dx, dz] of [[-0.031, -0.016], [0, -0.031], [0.031, -0.016]]) {
        addBlob(parent, '#ee8aa5', [dx, capTopY + 0.008, dz], [0.013, 0.013, 0.013], 0.003);
      }
    },
// strawberry：草莓。先把球体改形成「上圆下尖」的草莓轮廓，再贴籽和叶子。
// 变形规则：y < 0 的下半球横向收窄（1 + y*0.55）并纵向拉长 1.25 倍 ——
// 于是下半球变成一个尖，正好是草莓的锥形底部。
    // 单独建几何体而不复用 BLOB_GEO，因为顶点被改过，共用会污染其它装饰。
    strawberry(parent) {
      const berryGeo = new THREE.SphereGeometry(1, 20, 14);
      const berryPos = berryGeo.attributes.position;
      for (let i = 0; i < berryPos.count; i++) {
        const y = berryPos.getY(i);
        const taper = y < 0 ? 1 + y * 0.55 : 1;
        berryPos.setXYZ(i, berryPos.getX(i) * taper, y * (y < 0 ? 1.25 : 1), berryPos.getZ(i) * taper);
      }
      const R = 0.042;
      const halfH = 0.036;
      const centerY = capTopY + 0.034;
      addBlob(parent, '#e5484d', [0, centerY, 0], [R, halfH, R], 0.005, berryGeo);
// 六颗籽：按经纬度（lon/lat）分布，用与球体同样的收窄公式算出表面位置，
// 再乘 1.02 略微浮出表面，避免和草莓本体 z-fighting。
      // renderOrder = 1 确保籽画在草莓之上。
      for (const [lon, lat] of [[-0.6, 0.35], [0, 0.4], [0.6, 0.35], [-0.35, -0.15], [0.35, -0.15], [0, -0.5]]) {
        const taper = lat < 0 ? 1 + Math.sin(lat) * 0.55 : 1;
        const yOff = halfH * Math.sin(lat) * (lat < 0 ? 1.25 : 1);
        const seed = addDisc(parent, '#ffe08a', R * taper * Math.sin(lon) * Math.cos(lat) * 1.02, centerY + yOff, R * taper * Math.cos(lon) * Math.cos(lat) * 1.02, 0.0045, 0.006);
        seed.renderOrder = 1;
      }
// 五片叶子：绕一圈均分角度，每片是压扁的椭球，并绕 y 轴转到朝向圆心外侧。
      // 最后再补一个深绿的小蒂在正上方。
      for (let i = 0; i < 5; i++) {
        const angle = i / 5 * Math.PI * 2;
        for (const mesh of addBlob(parent, '#5fae4e', [Math.cos(angle) * 0.017, capTopY + 0.07, Math.sin(angle) * 0.017], [0.016, 0.006, 0.009])) {
          mesh.rotation.y = -angle;
        }
      }
      addBlob(parent, '#4c8f3e', [0, capTopY + 0.078, 0], [0.005, 0.01, 0.005], 0.003);
    },
// fish：小鱼。身体是一个横向压扁的椭球，尾巴是自定义的三角 Shape，
    // 眼睛用两个圆片（黑底 + 白高光）。
    fish(parent) {
      addBlob(parent, '#f0a050', [0.008, capTopY + 0.026, 0], [0.042, 0.022, 0.012], 0.005);
// 尾巴轮廓：从原点出发向左画一个「<」形，中间用二次曲线做出内凹，
      // 形成鱼尾的分叉感。
      const tailShape = new THREE.Shape();
      tailShape.moveTo(0, 0);
      tailShape.lineTo(-0.032, 0.022);
      tailShape.quadraticCurveTo(-0.024, 0, -0.032, -0.022);
      tailShape.lineTo(0, 0);
      const tailGeo = new THREE.ShapeGeometry(tailShape);
      const tail = new THREE.Mesh(tailGeo, new THREE.MeshBasicMaterial({
        color: '#f0a050',
        side: THREE.DoubleSide
      }));
      const tailOutline = new THREE.Mesh(tailGeo, new THREE.MeshBasicMaterial({
        color: darken('#f0a050', 0.45),
        side: THREE.DoubleSide
      }));
// 尾巴用 scale.x = -1 镜像 —— 因为轮廓是朝左画的，镜像后朝右，
      // 正好接在身体右侧。描边层再额外放大并往后挪 0.002，避免和尾面共面。
      tail.position.set(0.046, capTopY + 0.026, 0);
      tail.scale.set(-1, 1, 1);
      tailOutline.position.set(0.044, capTopY + 0.026, -0.002);
      tailOutline.scale.set(-1.2, 1.25, 1);
      parent.add(tailOutline, tail);
      // 眼睛：黑色圆片 + 更小的白色高光，renderOrder 分别 1 / 2 保证层次。
      const eye = addDisc(parent, DARK_INK, -0.026, capTopY + 0.03, 0.0125, 0.0055);
      eye.renderOrder = 1;
      const eyeHighlight = addDisc(parent, '#ffffff', -0.027, capTopY + 0.032, 0.0128, 0.002);
      eyeHighlight.renderOrder = 2;
    },
// matcha：抹茶团子。一根横放的竹签串着三颗三色团子（绿 / 白 / 粉）。
    // 竹签是细圆柱绕 Z 轴转 90° 变成横向；团子等距排在签上。
    matcha(parent) {
      const skewer = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.15, 6).rotateZ(Math.PI / 2), K.flat('#d9b77a'));
      skewer.position.set(0, capTopY + 0.022, 0);
      parent.add(skewer);
      ['#9cc97a', '#fbf8ee', '#f4a7b9'].forEach((color, i) => addBlob(parent, color, [(i - 1) * 0.04, capTopY + 0.022, 0], [0.021, 0.02, 0.021], 0.006));
    }
  };
// BOARD_DECOR：铺在键盘面（键帽之间/下方）的装饰。
// 坐标原点 = 键盘中心，y = 键盘面高度 boardMidY，z = boardFrontZ。
  // 这些装饰都贴在键盘面上，所以全部是扁的（圆片或细管）。
  const BOARD_DECOR = {
    paw(parent) {
// paw：八组小脚印，沿键盘宽度均匀排开。
// 每组 = 一个掌心圆片 + 三个趾垫圆片（上方扇形），浅米色。
      // 位置公式 -W/2+0.17 + i*(W-0.34)/7 表示两端各留 0.17 的内边距。
      for (let i = 0; i < 8; i++) {
        const x = -boardW / 2 + 0.17 + i * (boardW - 0.34) / 7;
        const color = '#f8f1e4';
        addDisc(parent, color, x, boardMidY - 0.012, boardFrontZ, 0.017, 0.014);
        for (const [dx, dy] of [[-0.018, 0.012], [0, 0.02], [0.018, 0.012]]) {
          addDisc(parent, color, x + dx, boardMidY - 0.012 + dy, boardFrontZ, 0.007, 0.008);
        }
      }
    },
    // strawberry：18 个圆点，奇偶交替上下错开 0.022，像撒在键盘上的糖粒。
    strawberry(parent) {
      for (let i = 0; i < 18; i++) {
        addDisc(parent, '#fffaf5', -boardW / 2 + 0.1 + i * (boardW - 0.2) / 17, i % 2 ? boardMidY + 0.022 : boardMidY - 0.022, boardFrontZ, 0.012);
      }
    },
// fish：一条正弦波纹。用 K.TaperTube（变半径管）沿 x 轴走，
// y 上叠 sin(t*π*14)*0.016 形成 7 个完整波峰；半径恒为 0.008。
    // 80 段是保证波峰处足够平滑（每段约 1/11 个周期）。
    fish(parent) {
      const wave = new K.TaperTube(80, 4, K.flat('#f2f8fc'), 0);
      wave.update((t, pos) => pos.set(K.mix(-boardW / 2 + 0.08, boardW / 2 - 0.08, t), boardMidY + Math.sin(t * Math.PI * 14) * 0.016, boardFrontZ), () => 0.008);
      parent.add(wave.mesh);
    },
// matcha：7 组三色小圆点，每组三个（绿/白/粉）沿 x 方向并排。
    // 两组之间留的间距比组内大，视觉上像一排排抹茶团子。
    matcha(parent) {
      for (let i = 0; i < 7; i++) {
        const x = -boardW / 2 + 0.22 + i * (boardW - 0.44) / 6;
        ['#9cc97a', '#fbf8ee', '#f4a7b9'].forEach((color, k) => addDisc(parent, color, x + (k - 1) * 0.032, boardMidY, boardFrontZ, 0.013));
      }
    }
  };
// addFlat(parent, geo, color, x, y, z, sx, sy, outline, order, rot)
// 通用的「扁片装饰」：外层描边 + 内层实体，两者都按 (sx,sy) 缩放，
// 描边再各向外扩 outline。
//   geo    通常是 ShapeGeometry（自定义轮廓）或 DISC_GEO（圆）
//   order  内层 renderOrder；描边自动取 order，实体取 order+1
//   rot    绕 z 轴旋转（弧度），两层同角度
// 描边 z 固定为 -0.0005（略微在实体之后），避免共面闪烁。
  // 返回内层实体，调用方可以再改 position / renderOrder。
  function addFlat(parent, geo, color, x, y, sx, sy = sx, outline = 0.006, order = 1, rot = 0) {
    const flatOutline = new THREE.Mesh(geo, K.flat(darken(color, 0.45)));
    const face = new THREE.Mesh(geo, K.flat(color));
    flatOutline.position.set(x, y, -0.0005);
    face.position.set(x, y, 0);
    flatOutline.scale.set(sx + outline, sy + outline, 1);
    face.scale.set(sx, sy, 1);
    flatOutline.rotation.z = face.rotation.z = rot;
    flatOutline.renderOrder = order;
    face.renderOrder = order + 1;
    parent.add(flatOutline, face);
    return face;
  }
// shapeGeo(draw)：把「往 THREE.Shape 里画路径」的回调包成 ShapeGeometry。
// 12 是曲线分段数 —— 这些轮廓都很小，12 段足够平滑。
  // 下面三个常量就是三份 2D 轮廓，后面被 addFlat 反复复用。
  const shapeGeo = draw => {
    const shape = new THREE.Shape();
    draw(shape);
    return new THREE.ShapeGeometry(shape, 12);
  };
// STRAWBERRY_GEO：草莓轮廓。单位化（大致落在 [-1,1]），
// 底部尖（0,-1），两侧鼓出，顶部两段曲线收成一个微凹的肩 ——
  // 这样缩放后仍保持草莓的比例，不需要每次重算。
  const STRAWBERRY_GEO = shapeGeo(s => {
    s.moveTo(0, -1);
    s.quadraticCurveTo(0.95, -0.35, 0.8, 0.45);
    s.quadraticCurveTo(0.6, 0.85, 0, 0.7);
    s.quadraticCurveTo(-0.6, 0.85, -0.8, 0.45);
    s.quadraticCurveTo(-0.95, -0.35, 0, -1);
  });
// HEART_GEO：心形/猫耳轮廓。底部一条横边，两侧斜上到肩，
  // 中间用二次曲线做出圆润的顶。用于猫耳、草莓叶等。
  const HEART_GEO = shapeGeo(s => {
    s.moveTo(-1, 0);
    s.lineTo(-0.18, 0.92);
    s.quadraticCurveTo(0, 1.1, 0.18, 0.92);
    s.lineTo(1, 0);
    s.lineTo(-1, 0);
  });
// FISH_GEO：鱼尾轮廓。原点出发向右张开成「>」形，中间内凹。
  // 与 Esc 装饰里的尾巴轮廓方向相反（那边朝左），所以这里不用镜像。
  const FISH_GEO = shapeGeo(s => {
    s.moveTo(0, 0);
    s.lineTo(1, 0.8);
    s.quadraticCurveTo(0.7, 0, 1, -0.8);
    s.lineTo(0, 0);
  });
  // CUP_DECOR：贴在咖啡杯身上的装饰（坐标系 = 杯身局部，y 向上，z 朝前）。
  const CUP_DECOR = {
// paw：两只猫耳，左右各一，贴在杯身靠后上方。
// 外层粉白 + 内层粉（缩小并前移 0.001），形成耳朵的厚度感。
    // rotation.z 让耳朵向外倾斜，比竖直更有生气。
    paw(parent, size, order) {
      addFlat(parent, DISC_GEO, '#ee8aa5', 0, size * -0.4, size * 0.9, size * 0.75, size * 0.15, order);
      for (const [dx, dy] of [[-0.95, 0.6], [0, 1], [0.95, 0.6]]) {
        addFlat(parent, DISC_GEO, '#ee8aa5', dx * size, dy * size, size * 0.36, size * 0.42, size * 0.15, order);
      }
    },
// strawberry：一颗草莓 + 六颗籽 + 四片叶子，整体是一组。
    // 复用 CUP 版的三段式：先画本体（带描边），再叠籽，最后叠叶。
    strawberry(parent, size, order) {
      addFlat(parent, STRAWBERRY_GEO, '#e5484d', 0, size * -0.1, size, size, size * 0.14, order);
      for (const [dx, dy] of [[-0.4, 0.15], [0.05, 0.3], [0.45, 0.12], [-0.2, -0.3], [0.25, -0.35], [0, -0.7]]) {
        const seed = addDisc(parent, '#ffe08a', dx * size, dy * size - size * 0.1, 0.0002, size * 0.07, size * 0.1);
        seed.renderOrder = order + 2;
      }
      for (const angle of [-0.9, -0.3, 0.3, 0.9]) {
        addFlat(parent, DISC_GEO, '#5fae4e', Math.sin(angle) * 0.38 * size, size * 0.62, size * 0.28, size * 0.12, size * 0.1, order + 3, angle * 0.8);
      }
    },
// fish：鱼尾 + 鱼身 + 眼睛。尾巴先画（order 低），身体盖上去，
    // 眼睛再盖在最上面（order+4 / +5）。
    fish(parent, size, order) {
      addFlat(parent, FISH_GEO, '#f0a050', size * 0.75, 0, size * 0.6, size * 0.6, size * 0.14, order);
      addFlat(parent, DISC_GEO, '#f0a050', 0, 0, size, size * 0.58, size * 0.14, order + 2);
      addDisc(parent, DARK_INK, size * -0.55, size * 0.1, 0.0002, size * 0.13).renderOrder = order + 4;
      addDisc(parent, '#ffffff', size * -0.58, size * 0.14, 0.0004, size * 0.05).renderOrder = order + 5;
    },
// matcha：杯身上的抹茶枝 —— 一根斜放的细长条（竹签）+ 三颗团子。
    // 竹签用 PlaneGeometry 拉成细条，rotation.z = 0.7 斜插。
    matcha(parent, size, order) {
      const stick = new THREE.Mesh(new THREE.PlaneGeometry(size * 2.9, size * 0.12), K.flat('#c9a466'));
      stick.rotation.z = 0.7;
      stick.position.z = -0.001;
      stick.renderOrder = order;
      parent.add(stick);
      ['#9cc97a', '#fbf8ee', '#f4a7b9'].forEach((color, k) => addFlat(parent, DISC_GEO, color, (k - 1) * 0.72 * size, (k - 1) * 0.6 * size, size * 0.48, size * 0.48, size * 0.12, order + 1 + k * 2));
    }
  };
// 从 cup 取尺寸：R 杯口半径、H 杯高。
// 三个派生量：
//   cupFrontZ  杯身前方表面的 z（略小于 R，因为杯壁有厚度）
//   cupFillY   液面高度（杯高的 47%，约在杯子中部）
  // 这两个量在「液面上的装饰」里反复用到。
  const {
    R: cupR,
    H: cupH
  } = K.cup.size;
  const cupFrontZ = cupR * 0.96 + 0.005;
  const cupFillY = cupH * 0.47;
  // CUP_SURFACE_DECOR：浮在杯口/液面上的装饰（坐标系同杯身，但位置在液面高度）。
  const CUP_SURFACE_DECOR = {
    // paw：两只猫耳从液面探出来（左右对称），位置略靠后。
    paw(parent) {
      for (const side of [-1, 1]) {
        const earGroup = new THREE.Group();
        earGroup.position.set(side * 0.085, cupH - 0.012, -0.085);
        earGroup.rotation.z = -side * 0.28;
        addFlat(earGroup, HEART_GEO, '#f8cfd7', 0, 0, 0.05, 0.07, 0.012);
        addFlat(earGroup, HEART_GEO, '#ee8aa5', 0, 0.004, 0.026, 0.042, 0, 3).position.z = 0.001;
        parent.add(earGroup);
      }
    },
    // strawberry：一颗草莓漂在液面上（只用杯身版的一半尺寸）。
    strawberry(parent) {
      const group = new THREE.Group();
      group.position.set(0.01, cupFillY, cupFrontZ);
      CUP_DECOR.strawberry(group, 0.058, 1);
      parent.add(group);
    },
// fish：一圈水波（TaperTube 绕成圆环，y 上做 7 次正弦起伏）
// + 一条小鱼探出水面。
    // 圆环参数 t 从 -1.1 到 1.1（略超过一圈，首尾重叠一点点避免接缝）。
    fish(parent) {
      const ring = new K.TaperTube(40, 4, K.flat('#f2f8fc'), 1);
      ring.update((t, pos) => {
        const angle = K.mix(-1.1, 1.1, t);
        const radius = cupR * 0.95 + 0.006;
        return pos.set(Math.sin(angle) * radius, cupH * 0.3 + Math.sin(t * Math.PI * 7) * 0.014, Math.cos(angle) * radius);
      }, () => 0.011);
      parent.add(ring.mesh);
      const fishGroup = new THREE.Group();
      fishGroup.position.set(-0.03, cupH + 0.045, 0.03);
      fishGroup.rotation.z = -0.75;
      CUP_DECOR.fish(fishGroup, 0.062, 1);
      parent.add(fishGroup);
    },
// matcha：液面上撒抹茶粉（三色团子一组）+ 插一根竹签串三颗团子。
    // 竹签部分单独成组并 rotation.z = 0.32，做出斜插进杯里的角度。
    matcha(parent) {
      const matchaGroup = new THREE.Group();
      matchaGroup.position.set(0.01, cupFillY, cupFrontZ);
      CUP_DECOR.matcha(matchaGroup, 0.05, 1);
      parent.add(matchaGroup);
      const stickGroup = new THREE.Group();
      stickGroup.position.set(-0.02, cupH, -0.03);
      stickGroup.rotation.z = 0.32;
      const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.3, 6), K.flat('#d9b77a'));
      stick.position.y = 0.05;
      stickGroup.add(stick);
      ['#9cc97a', '#fbf8ee', '#f4a7b9'].forEach((color, k) => addBlob(stickGroup, color, [0, 0.08 + k * 0.05, 0], [0.028, 0.026, 0.028], 0.007));
      parent.add(stickGroup);
    }
  };
  // 从 mouseProp 取鼠标三轴半径：MW 宽 / MH 高 / ML 长。
  const {
    MW: mouseW,
    MH: mouseH,
    ML: mouseL
  } = K.mouseProp.size;
// addMouseDecal(parent, name)：把某个主题的装饰贴到鼠标上盖。
// 难点是「贴在曲面上」：
//   1. 选一个贴附点（x = -W*0.4，z = L*0.5，即上盖左前侧）；
//   2. 用 K.mouseProp.onTop(x, z) 求该点的高度 y；
//   3. 求曲面法线方向 —— 椭球面 f = (x/W)²+(y/H)²+(z/L)² 的梯度
//      正比于 (x/W², y/H², z/L²)，归一化后即法线；
//   4. 用 setFromUnitVectors 把 +Z 转到该法线，装饰就顺着曲面立起来。
// 最后把整组材质的 depthTest 关掉 —— 装饰略微浮在曲面上，
  // 开启深度测试时某些角度会被鼠标自身遮掉一半，关掉最稳。
  function addMouseDecal(parent, name) {
    const x = -mouseW * 0.4;
    const z = mouseL * 0.5;
    const y = K.mouseProp.onTop(x, z);
    const group = new THREE.Group();
    group.position.set(x, y + 0.002, z);
    group.quaternion.setFromUnitVectors(K.V(0, 0, 1), K.V(x / mouseW ** 2, y / mouseH ** 2, z / mouseL ** 2).normalize());
    CUP_DECOR[name](group, 0.026, 6);
    group.traverse(child => {
      if (child.material) {
        child.material.depthTest = false;
      }
    });
    parent.add(group);
  }
// decorCache：主题名 → 该主题的四个装饰组。
  // 只在第一次请求某个主题时构建，之后复用。
  const decorCache = {};
// K.boardDecor(name)：切换装饰件主题。
// 流程：若该主题还没建过就建四个 Group 并分别挂到四个宿主上，
// 然后统一按「名字是否等于当前主题」设置 visible。
// 注意最后那个循环遍历的是整个 cache 而不是只处理当前主题 ——
  // 这样切回去时旧的会自动隐藏，不需要记「上一个主题是谁」。
  K.boardDecor = name => {
// 只有内置四套主题有装饰件；自定义配色（name 不在表里）直接跳过建组，
    // 但仍然会执行下面的 visible 循环把所有装饰隐藏掉。
    if (!decorCache[name] && ESC_DECOR[name]) {
      const escGroup = new THREE.Group();
      const boardGroup = new THREE.Group();
      const cupGroup = new THREE.Group();
      const mouseGroup = new THREE.Group();
      // 四个装饰组分别对应四个位置，各自独立构建。
      ESC_DECOR[name](escGroup);
      BOARD_DECOR[name](boardGroup);
      CUP_SURFACE_DECOR[name](cupGroup);
// 杯身装饰要额外叠加杯子的 renderOrder 偏移 ——
// 杯子整体被排到很后面画（ORDER_OFFSET 是负值），装饰必须跟随，
      // 否则会被杯子本体盖住。
      cupGroup.traverse(child => {
        if (child.isMesh) {
          child.renderOrder += K.cup.order;
        }
      });
      // 挂载点：Esc 键帽（会随按键一起下沉）、键盘组、杯子装饰容器、鼠标装饰容器。
      addMouseDecal(mouseGroup, name);
      K.keyboard.capHolder('Escape').add(escGroup);
      K.keyboard.group.add(boardGroup);
      K.cup.decor.add(cupGroup);
      K.mouseProp.decor.add(mouseGroup);
      decorCache[name] = [escGroup, boardGroup, cupGroup, mouseGroup];
    }
    for (const [key, groups] of Object.entries(decorCache)) {
      for (const group of groups) {
        group.visible = key === name;
      }
    }
  };
})();