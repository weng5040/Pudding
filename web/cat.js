// ============================================================================
// web/cat.js —— 小猫本体（几何、骨骼变形、表情、尾巴、手臂 IK、配色应用）
// ----------------------------------------------------------------------------
// 这个文件是整个前端的核心：它把一堆程序化生成的 three.js 几何拼成一只可以
// 坐着、躺下、伸爪、摇尾、眨眼、打哈欠、舔毛的猫，并对外暴露 K.cat 供
// behavior.js 驱动。理解它只需抓住四条主线：
//
//   1) 身体是「车削体 + 骨骼变形」
//      先用一条二维轮廓线（outline）车削（LatheGeometry）出身体，再把顶点的
//      静止坐标（rest 属性）记录一份；之后每帧按脊柱（spine）的局部坐标系把
//      顶点重新摆放一次（frameAt）。所以身体不是刚性模型，而是可以弯、可以压。
//
//   2) 脊柱是一条参数化曲线
//      沿身体高度方向取 41 个采样点（runIn + 1），每个点带位置 p、三个正交轴
//      S/T/F、横向缩放 kS/kF、躺卧权重 w、朝向四元数 q。躺下时把一条外部曲线
//      （lying.path，由 behavior.js 按桌面/手臂位置算出来）当作脊柱，猫就顺着它
//      趴下去。所有「贴在身体表面的东西」（项圈、后腿、尾巴根、肩膀）都通过
//      placeCollar() 在这个脊柱坐标系里定位，因此身体一弯它们自动跟随。
//
//   3) 头是独立分组，脸上的东西全是贴片
//      头（head）挂在 headPivot 上，可以单独旋转。眼睛、鼻子、嘴、胡须、腮红、
//      打哈欠的嘴、舔毛的舌头都是 depthTest:false 的贴片（overlay 材质），靠
//      renderOrder 决定叠放顺序，因此永远画在毛皮之上，不会被毛发遮住。
//
//   4) 手臂用三次贝塞尔 + 碰撞回退
//      手臂不是 IK 解算，而是「起点 → 控制点1 → 控制点2 → 爪心」的四点贝塞尔，
//      控制点由肩到爪的距离估算；再用 findHang() 检查手臂会不会穿进身体或桌面，
//      必要时把爪心沿指向方向回退一小段。
//
// 坐标约定：+x 向右、+y 向上、+z 朝向观众。猫坐在原点附近（HOME），身体高度
// BODY_H = 1.32，头在身体顶部再往上 0.42。
// ============================================================================

'use strict';

// 整个文件包在 IIFE 里：只通过 K.cat 对外暴露，内部变量不污染全局。
(() => {
// 从 core.js 的 K 命名空间里取出三个最常用的数学工具：
// V(x,y,z) 建 Vector3，mix(a,b,t) 线性插值，smooth(a,b,x) 平滑阶跃。
  // 解构后局部名字更短，且这三者在下面出现频率极高。
  const {
    V,
    mix,
    smooth
  } = K;
// 毛皮材质：每个部位一份，因为顶点着色器要用不同的 define（HEAD/BODY/EAR/
// TAIL/ARM）来决定斑纹怎么长。左右耳、左右臂各拿一份，是为了让斑纹能按侧别
  // 镜像（fur.js 里用 side 参数区分）。
  const fur = {
    head: K.furMaterial('HEAD'),
    body: K.furMaterial('BODY'),
    tail: K.furMaterial('TAIL'),
    ears: [K.furMaterial('EAR', -1), K.furMaterial('EAR', 1)],
    arms: [K.furMaterial('ARM', -1), K.furMaterial('ARM', 1)]
  };
// 白边（描边）材质。K.back() 生成 BackSide 材质 + 略微放大的副本网格，
// 从背面画一圈轮廓，形成手绘白边的效果。
  // depthWrite=false：描边不写深度，避免把身后的毛发挡住。
  const rimMat = K.back('#f6f3e8');
  rimMat.depthWrite = false;
// 手臂专用的描边材质。withArmRootPush 会在顶点着色器里把手臂根部沿视线方向
  // 推远一点（core.js 的 ARM_ROOT_PUSH），让手臂插进身体的地方不出现硬边接缝。
  const armRimMat = K.withArmRootPush(K.back('#8a8984'));
  // 爪垫（手掌正面）与爪垫描边。爪子是独立的小球压扁而成，见 setJoints()。
  const pawMat = K.flat('#f7f6f0');
  const pawRimMat = K.back('#8f8f8a');
  pawRimMat.depthWrite = false;
// 脸部贴片通用材质工厂：depthTest:false 让贴片永远画在最前面，
// 再配合 renderOrder 决定彼此的前后关系。
  // 注意：这些贴片不参与深度测试，所以不能用来做「被遮挡」的效果。
  const overlay = color => new THREE.MeshBasicMaterial({
    color,
    depthTest: false
  });
  const toeMat = overlay('#b9b7ae');
// 肉垫（掌心粉色垫）：用 polygonOffset 往镜头方向偏一点，
  // 避免和爪面共面时产生 z-fighting 闪烁。
  const padMat = new THREE.MeshBasicMaterial({
    color: '#f19aa6',
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4
  });
// 眼睛高光、虹膜、眼皮、瞳孔、胡须、鼻子、嘴、腮红：全部是贴片材质，
  // 下面按用途逐个建，颜色默认值会被 setLook() 按配色方案覆盖。
  const shineMat = overlay('#ffffff');
  const eyeMats = [overlay('#dcb64a'), overlay('#dcb64a')];
  const lidMat = overlay('#dcb64a');
  const pupilMat = overlay('#141414');
  const whiskerMat = overlay('#dedcd4');
  const noseMat = overlay('#2a2a2a');
  const mouthMat = overlay('#2a2a2a');
  const blushMat = new THREE.MeshBasicMaterial({
    color: '#f08a8a',
    transparent: true,
    opacity: 0,
    depthTest: false
  });
// body 是整只猫（不含键盘）的根分组，位置由 HOME 决定。
// 尾巴、手臂、后腿都直接挂在 K.scene 上而不是 body 下，
  // 因为它们的位置每帧按世界坐标算，挂在 body 下会被重复变换。
  const body = new THREE.Group();
  // PUDDING-FORK[F020] 猫白边总系数：0 = 完全关闭，1 = 原版外观，2 = 200%。
  let S1 = 1;
  // PUDDING-FORK[F021] 手臂灰边单独控制，不再跟随猫白边。
  let qLie = 1;
  // PUDDING-FORK[F022] 小猫整体固定在画布水平中轴；尾巴不参与居中计算。
  const HOME = V(0.0, 0, 0.05);
  body.position.copy(HOME);
  K.scene.add(body);
// 体型系数表：五项都由「自定义配色」的体型滑杆驱动，1 = 原始大小。
  // setShape() 会把这份表覆盖成实际值，所以这里的 1 只是初值。
  const tS = {
    head: 1,
    girth: 1,
    ears: 1,
    eyes: 1,
    tail: 1
  };
  // PUDDING-FORK[F015] Opacity is updated per frame so hover fades instead of jumping.
// 悬停淡出状态机（不是几何数据，但和渲染强相关，所以放在这里）。
// 语义：鼠标悬停在猫身上时，整个 canvas 的不透明度渐变到 base*hoverOpacity；
  // Alt 接管（点击穿透）期间强制回到 base，避免和悬停叠加导致看不见猫。
  const lieCurve = {
    base: 1,
    shown: 1,
    target: 1,
    hovering: false,
    enabled: false,
    hoverOpacity: 0.55,
    fadeMs: 300,
    // PUDDING-FORK[F017] Alt 接管期间强制显示基础不透明度，避免与悬停淡出叠加。
    altActive: false
  };
// 配置悬停淡出参数。opacity 夹在 [0.3,1]：低于 0.3 就基本看不见了，没有意义；
// fadeMs 夹在 [100,2000]：太快会闪、太慢会拖沓。
// 关键分支：如果当前没在悬停，或者刚进入 Alt 接管，就立刻把 shown 拉回 base，
  // 也就是「不淡出、直接显示」——避免从半透明状态慢慢爬回来。
  function buildSpine(opts) {
    const opacity = Number(opts.opacity);
    const hoverOpacity = Number(opts.hoverOpacity);
    const fadeMs = Number(opts.fadeMs);
    lieCurve.base = K.clamp(Number.isFinite(opacity) ? opacity : 1, 0.3, 1);
    lieCurve.hoverOpacity = K.clamp(Number.isFinite(hoverOpacity) ? hoverOpacity : 0.55, 0, 1);
    lieCurve.fadeMs = K.clamp(Number.isFinite(fadeMs) ? fadeMs : 300, 100, 2000);
    lieCurve.enabled = !!opts.hoverFade;
    const wasAlt = lieCurve.altActive;
    lieCurve.altActive = !!opts.altActive;
    lieCurve.target = lieCurve.hovering && lieCurve.enabled && !lieCurve.altActive ? lieCurve.base * lieCurve.hoverOpacity : lieCurve.base;
    if (!lieCurve.hovering || (lieCurve.altActive && !wasAlt)) {
      lieCurve.shown = lieCurve.base;
    }
    K.renderer.domElement.style.opacity = lieCurve.shown.toFixed(4);
  }
// 每帧推进悬停淡出。k 是「本帧应该走完剩余距离的比例」，由 dt 与 fadeMs 决定，
// 所以帧率变化时淡出速度保持一致。差值小于 0.001 时直接吸附到目标值，
  // 避免无限逼近导致 opacity 一直在写 DOM。
  function place(hovering, dt) {
    lieCurve.hovering = !!hovering;
    lieCurve.target = lieCurve.hovering && lieCurve.enabled && !lieCurve.altActive ? lieCurve.base * lieCurve.hoverOpacity : lieCurve.base;
    const k = Math.min(1, Math.max(0, dt / (lieCurve.fadeMs / 1000)));
    lieCurve.shown += (lieCurve.target - lieCurve.shown) * k;
    if (Math.abs(lieCurve.target - lieCurve.shown) < 0.001) {
      lieCurve.shown = lieCurve.target;
    }
    K.renderer.domElement.style.opacity = lieCurve.shown.toFixed(4);
  }
// 体型系数的运行时副本（tS 是默认值表）。setShape() 会 Object.assign 覆盖它，
  // 之后所有几何计算都读 sampleAt，而不是读死值。
  const sampleAt = {
    ...tS
  };
  // 身体高度。所有纵向比例（脊柱采样、躺卧插值、头部位置）都以它为基准。
  const BODY_H = 1.32;
// 身体侧视轮廓线：[半径, 高度] 的 11 个控制点，从底部 (0,0) 一路收到顶部 (0,BODY_H)。
// 形状是「梨形」：底部 0.44 起，腰部 0.63 最宽，肩部收窄到 0.34，头顶归零。
  // centripetal 参数化能避免控制点密集处出现尖角。
  const outline = new THREE.CatmullRomCurve3([[0, 0], [0.44, 0.005], [0.58, 0.08], [0.63, 0.26], [0.615, 0.48], [0.565, 0.7], [0.5, 0.9], [0.43, 1.06], [0.34, 1.2], [0.2, 1.29], [0, BODY_H]].map(([r, y]) => V(r, y, 0)), false, 'centripetal');
// 沿轮廓等距采样 48 点，转成 LatheGeometry 需要的 Vector2(半径, 高度)。
  // 首尾半径强制为 0，保证车削体的两极闭合（否则顶部/底部会留洞）。
  const profile = outline.getSpacedPoints(48).map(q => new THREE.Vector2(Math.max(0, q.x), q.y));
  profile[0].x = 0;
  profile[profile.length - 1].x = 0;
// 车削体：把 profile 绕 y 轴旋 72 段，得到身体网格。
// 关键一步是把静止顶点位置另存一份到 rest 属性——frameAt() 每帧都要从
  // rest 重新算位置，否则会累积变形。
  const bodyGeo = new THREE.LatheGeometry(profile, 72);
  bodyGeo.setAttribute('rest', bodyGeo.attributes.position.clone());
// bodyMesh 用 BODY 毛皮材质；userData.size 记录「体型缩放」，
  // 0.82 的 z 缩放让身体前后略扁，看起来更圆润而不是圆柱。
  const bodyMesh = new THREE.Mesh(bodyGeo, fur.body);
  bodyMesh.userData.size = V(1, 1, 0.82);
// 白边副本：几何直接克隆，尺寸靠 userData.size 略微放大（1.045/1.018/0.86），
  // renderOrder=-1 让它先画，形成外圈轮廓。
  const rimGeo = bodyGeo.clone();
  const bodyRim = new THREE.Mesh(rimGeo, rimMat);
  bodyRim.userData.size = V(1.045, 1.018, 0.86);
  bodyRim.renderOrder = -1;
  body.add(bodyRim, bodyMesh);
// 身体弯曲参数：x/z 是横向偏移量（左右摆、前后俯），squash 是纵向压缩量。
  // 由 behavior.js 按呼吸、走路、躺卧状态写入。
  const bend = {
    x: 0,
    z: 0,
    squash: 0
  };
// 两个纵向权重函数，决定「身体弯曲影响哪里」：
//   spineWeight：从 0.15 到 BODY_H 平滑上升，再取 1.6 次幂 → 越靠上越敏感，
//                所以弯腰主要影响上半身，屁股基本不动。
  //   sink：从 0.2 到 BODY_H 线性平滑上升 → 越靠上压缩越明显。
  const spineWeight = y => smooth(0.15, BODY_H, y) ** 1.6;
  const sink = y => smooth(0.2, BODY_H, y);
// 躺卧状态。这是整个文件里最复杂的一块：
//   amount  0→1 的躺卧进度；
//   path    外部传入的躺卧脊柱曲线（CatmullRomCurve3），null 表示坐着；
//   side[2] 两端（头端/尾端）的侧向参考轴，用来定脊柱的「左右」；
//   kS/kF   两端的横向/前后缩放，让身体被压扁（趴着时更宽更扁）；
//   lead    头部先行比例，让「头先趴下、身体跟上」；
//   floor   地面高度查询函数 (x,z)=>y，用于让身体贴住桌面/手臂；
//   tail    躺卧时尾巴的目标点位；
  //   hind    躺卧时后腿的目标点位。
  const lying = {
    amount: 0,
    path: null,
    side: [V(0, 0, 1), V(0, 0, 1)],
    kS: [1, 1],
    kF: [1, 1],
    lead: 0.5,
    floor: null,
    tail: null,
    hind: null
  };
// 脊柱采样的参数化区间：从 collarTilt（项圈位置，负值 = 略低于身体原点）
// 到 hindLegs（后腿位置），共 runIn+1 = 41 个采样点，步长 legQ。
  // 用「项圈高度」而不是 0 作为起点，是因为项圈以下的部分要留给后腿折叠。
  const collarTilt = -0.45;
  const hindLegs = 1.5;
  const runIn = 40;
  const legQ = (hindLegs - collarTilt) / runIn;
// 脊柱采样点数组。每项：
//   p   世界（其实是 body 局部）坐标；
//   S/T/F 三个正交轴（右/上/前），由 q 旋转单位轴得到；
//   kS/kF 该点处的横向/前后缩放；
//   w   该点的躺卧权重（0 = 完全站立，1 = 完全躺下）；
  //   q   该点的朝向四元数。
  const spine = Array.from({
    length: runIn + 1
  }, () => ({
    p: V(0, 0, 0),
    S: V(1, 0, 0),
    T: V(0, 1, 0),
    F: V(0, 0, 1),
    kS: 1,
    kF: 1,
    w: 0,
    q: new THREE.Quaternion()
  }));
// 一组复用的临时对象。这个文件大量使用「预分配 + 复用」来避免每帧产生垃圾，
// 因为这些函数每秒要跑 60 次以上。命名上：Joint 结尾是四元数，
  // At/Mat 结尾是矩阵，其余是 Vector3。
  const hipJoint = new THREE.Quaternion();
  const pawBasisM = new THREE.Quaternion();
  const radiusAt = new THREE.Matrix4();
  const band = V(0, 0, 0);
  const chinMat = V(0, 0, 0);
  const EAR_AT = V(0, 0, 0);
  const earTilt = V(0, 0, 0);
  const headInEar = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, 1, 0)], false, 'centripetal');
  const smax = V(0, 0, 0);
// 给定高度 s，返回该处的躺卧权重 0→1。
// 公式把 amount 放大 (1+lead) 倍再减掉 lead，等价于「头部先到、尾部后到」；
// s 从 0（项圈）到 BODY_H（头顶）归一化后作为延迟量。
  // 没有 path 时恒为 0，也就是坐姿。
  const lieAt = s => lying.path ? smooth(0, 1, lying.amount * (1 + lying.lead) - lying.lead * (1 - K.clamp(s / BODY_H, 0, 1))) : 0;
// 重建整条脊柱。每帧 frameAt() 都会先调它。
// 步骤：
//   1) 若在躺卧，把外部曲线装进 headInEar（复用为曲线容器），并算出长度缩放；
//   2) 逐点算躺卧权重 w，w>0 时用曲线切线 + 侧向参考轴构造该点的朝向四元数；
//   3) 从臀部（hipIndex）向两个方向按段长累加位置，保证脊柱不被拉长；
  //   4) 最后叠加 bend 的横向弯曲与纵向压缩（只作用于 w=0 的自由部分）。
  function bendBody() {
    const fl = lying;
    const hipIndex = Math.round(-collarTilt / legQ);
    const onLying = fl.path && fl.amount > 0;
    let lenScale = 1;
    if (onLying) {
      headInEar.points = fl.path;
      headInEar.updateArcLengths();
      lenScale = headInEar.getLength() / (hindLegs - collarTilt);
      headInEar.getPointAt(-collarTilt / (hindLegs - collarTilt), smax);
    } else {
      smax.set(0, 0, 0);
    }
    for (let i = 0; i <= runIn; i++) {
      const node = spine[i];
      const s = collarTilt + i * legQ;
      const u = K.clamp(s / BODY_H, 0, 1);
      const w = onLying ? lieAt(s) : 0;
      node.w = w;
      if (w > 0) {
        headInEar.getTangentAt(i / runIn, chinMat);
        band.lerpVectors(fl.side[0], fl.side[1], u);
        EAR_AT.crossVectors(band, chinMat).normalize();
        band.crossVectors(chinMat, EAR_AT);
        radiusAt.makeBasis(band, chinMat, EAR_AT);
        hipJoint.setFromRotationMatrix(radiusAt);
        node.q.copy(pawBasisM).slerp(hipJoint, w);
      } else {
        node.q.identity();
      }
      node.S.set(1, 0, 0).applyQuaternion(node.q);
      node.T.set(0, 1, 0).applyQuaternion(node.q);
      node.F.set(0, 0, 1).applyQuaternion(node.q);
      node.kS = mix(1, mix(fl.kS[0], fl.kS[1], u), w);
      node.kF = mix(1, mix(fl.kF[0], fl.kF[1], u), w);
    }
    spine[hipIndex].p.copy(smax).multiplyScalar(spine[hipIndex].w);
    for (let i = hipIndex + 1; i <= runIn; i++) {
      spine[i].p.copy(spine[i - 1].p).addScaledVector(spine[i - 1].T, legQ * mix(1, lenScale, spine[i - 1].w));
    }
    for (let i = hipIndex - 1; i >= 0; i--) {
      spine[i].p.copy(spine[i + 1].p).addScaledVector(spine[i + 1].T, -legQ * mix(1, lenScale, spine[i + 1].w));
    }
    for (let i = 0; i <= runIn; i++) {
      const s = collarTilt + i * legQ;
      const free = 1 - spine[i].w;
      const up = Math.max(0, s);
      const sw = spineWeight(up);
      spine[i].p.x += bend.x * sw * free;
      spine[i].p.y -= up * bend.squash * sink(up) * free;
      spine[i].p.z += bend.z * sw * free;
    }
  }
// 按高度 k 在脊柱上取一个插值点，返回 [前一点, 后一点, 插值比例]。
// 名字里的 ear 是历史遗留（最初只给耳朵用），实际是通用的「脊柱采样器」，
  // placeCollar / makePaw / outlineOutside 都靠它把局部坐标映射到弯曲的身体上。
  const earProfile = k => {
    const big = (k - collarTilt) / legQ;
    const n = K.clamp(Math.floor(big), 0, runIn - 1);
    return [spine[n], spine[n + 1], big - n];
  };
// placeCollar 的两个输出旁路：placedAt 记录插值后的脊柱位置，
  // placedW 记录该处的躺卧权重（调用方用来判断「贴地抬升」要不要生效）。
  const placedAt = V(0, 0, 0);
  let placedW = 0;
// 把「以身体中轴为基准的局部坐标」映射到「弯曲后的脊柱坐标系」。
// x 沿 S 轴（左右）缩放 kS，z 沿 F 轴（前后）缩放 kF，y 不参与（高度由脊柱段决定）。
// at 参数允许调用方指定「用哪个高度采样」，默认等于 y。
  // 这是整个文件最核心的映射函数：项圈、后腿、尾巴根、肩膀、耳朵根部全靠它贴附。
  function placeCollar(x, y, z, out, at = y) {
    const [a, b, f] = earProfile(at);
    const kMix = mix(a.kS, b.kS, f);
    const s = mix(a.kF, b.kF, f);
    placedAt.lerpVectors(a.p, b.p, f);
    placedW = mix(a.w, b.w, f);
    return out.copy(placedAt).addScaledVector(band.lerpVectors(a.S, b.S, f), x * kMix).addScaledVector(EAR_AT.lerpVectors(a.F, b.F, f), z * s);
  }
  // 身体网格的静止顶点快照（两份：本体 + 白边）。frameAt 每帧从这里重新起算。
  const restPos = [bodyGeo, rimGeo].map(g => Float32Array.from(g.attributes.position.array));
  const spread = V(0, 0, 0);
// 每帧把身体顶点从「静止坐标」重新摆到「弯曲后的坐标」。
// 对每个顶点：
//   1) 读 rest 坐标并乘体型缩放，得到身体表面上的位置；
//   2) 算出该点的半径比 r，用 r 与高度修正采样高度 sAt（腰部以下向内收，
//      模拟「屁股被压扁时下缘向内塌」）；
//   3) placeCollar 把该点搬到脊柱坐标系；
//   4) 若在躺卧且有地面，把低于地面的点抬起来（lift），并沿水平方向外推一点，
//      让身体像被桌面托住而不是穿进去。
  // 白边副本额外下沉 0.014，避免与本体重合闪烁。
  function frameAt() {
    bendBody();
    const floorAt = lying.amount > 0.001 && lying.floor;
    const origin = body.position;
    [[bodyGeo, bodyMesh], [rimGeo, bodyRim]].forEach(([geo, mesh], isRim) => {
      const rest = restPos[isRim];
      const arr = geo.attributes.position.array;
      const size = mesh.userData.size;
      const p = earTilt;
      for (let i = 0; i < arr.length; i += 3) {
        const x = rest[i] * size.x;
        const y = rest[i + 1] * size.y;
        const z = rest[i + 2] * size.z;
        const r = Math.hypot(x, z / 0.82) / sampleAt.girth;
        const hipW = spine[Math.round(-collarTilt / legQ)].w;
        const sAt = y - hipW * 0.26 * Math.sqrt(Math.max(0, 1 - (r / 0.66) ** 2)) * (1 - smooth(0.05, 0.4, y));
        placeCollar(x, y, z, p, sAt);
        if (floorAt && placedW > 0) {
          const fy = floorAt(p.x + origin.x, p.z + origin.z) - origin.y - (isRim ? 0.014 : 0);
          const lift = (mixH(p.y, fy, 0.07) - p.y) * placedW;
          if (lift > 0) {
            spread.set(p.x - placedAt.x, 0, p.z - placedAt.z);
            const len = spread.length();
            if (len > 0.0001) {
              p.addScaledVector(spread, lift * 0.5 / len);
            }
            p.y += lift;
          }
        }
        arr[i] = p.x;
        arr[i + 1] = p.y;
        arr[i + 2] = p.z;
      }
      geo.attributes.position.needsUpdate = true;
      if (lying.amount > 0.001) {
        geo.computeVertexNormals();
      }
      geo.computeBoundingSphere();
    });
  }
  // 项圈姿态用的临时四元数/欧拉角（makePaw 里按身体弯曲算倾角）。
  const earLathe = new THREE.Quaternion();
  const earGeo = new THREE.Euler();
// 每帧更新项圈的位置、缩放、朝向与铃铛摆动。
// 位置：跟着头部的俯仰角往下滑（低头时项圈前移），并乘 (1-lying.amount)
//       保证躺下时不再滑动。
// 缩放：按该高度处的身体半径 armE(paw)/collarR 与横向缩放 kS/kF 混合，
//       身体变粗时项圈跟着变大。
// 朝向：取相邻两个脊柱点的四元数 slerp，再叠一层「身体侧弯 → 项圈倾斜」的
  //       小角度（限制在 ±0.18 弧度，约 ±10 度）。
  function makePaw() {
    if (!collar.visible) {
      return;
    }
    const paw = COLLAR_Y - K.clamp(headPivot.rotation.x + 0.1, 0, 0.6) * 0.3 * (1 - lying.amount);
    const [a, b, f] = earProfile(paw);
    const k = armE(paw) / collarR;
    collar.scale.set(k * mix(a.kS, b.kS, f), 1, k * mix(a.kF, b.kF, f) / 1);
    placeCollar(0, paw, 0, collar.position);
    const unusedW = spineWeight(paw);
    const dw = (spineWeight(paw + 0.01) - spineWeight(paw - 0.01)) / 0.02;
    const free = 1 - a.w;
    const tiltZ = K.clamp(Math.atan(bend.z * dw) * 0.5, -0.18, 0.18) * free;
    const tiltX = K.clamp(-Math.atan(bend.x * dw) * 0.5, -0.18, 0.18) * free;
    collar.quaternion.copy(a.q).slerp(b.q, f).multiply(earLathe.setFromEuler(earGeo.set(tiltZ, 0, tiltX)));
    bell.rotation.set(-tiltZ, 0, -tiltX);
  }
// 把身体局部坐标点换算到世界坐标（供 behavior.js 定位拖拽点、判定命中）。
  // 必须先 updateMatrixWorld，否则 matrixWorld 是上一帧的。
  function attach(local, out) {
    body.updateMatrixWorld();
    return placeCollar(local.x, local.y, local.z, out).applyMatrix4(body.matrixWorld);
  }
// 同上，但除了位置还返回该点的三个轴向 S/T/F 与躺卧权重 w。
  // 用于需要「贴着身体表面但保持朝向」的东西（例如手臂根部的挂点）。
  function outlineOutside(limb, out = {
    p: V(0, 0, 0),
    S: V(0, 0, 0),
    T: V(0, 0, 0),
    F: V(0, 0, 0)
  }) {
    body.updateMatrixWorld();
    const [a, b, f] = earProfile(limb);
    out.p.lerpVectors(a.p, b.p, f).applyMatrix4(body.matrixWorld);
    for (const m of ['S', 'T', 'F']) {
      out[m].lerpVectors(a[m], b[m], f).transformDirection(body.matrixWorld);
    }
    out.w = mix(a.w, b.w, f);
    return out;
  }
// 爪子的基础几何：一个球，把下半部压扁（y<0 时乘 0.45），
// 再让 z 越大越向两侧收（乘 1+z*0.12），得到「圆润的手掌」形状。
  // 后面所有爪垫、脚趾、白边都是在这个球上贴/放。
  const pawGeo = new THREE.SphereGeometry(1, 32, 20);
  {
    const q = pawGeo.attributes.position;
    for (let i = 0; i < q.count; i++) {
      const x = q.getX(i);
      const y = q.getY(i);
      const z = q.getZ(i);
      q.setXYZ(i, x * (1 + z * 0.12), y < 0 ? y * 0.45 : y, z);
    }
  }
// 脚趾（细长条）与肉垫（圆片）的基础几何，都先转成水平朝下。
// PADS 是掌心五个垫子的布局：[x, z, 宽, 长]，一个大的掌垫 + 四个小的趾垫。
  // 位置 y 由球面方程反解（sqrt(1-x²-z²)*-0.45-0.012），保证贴在压扁后的球面上。
  const toeGeo = new THREE.PlaneGeometry(0.03, 0.34);
  toeGeo.rotateX(-Math.PI / 2);
  const padGeo = new THREE.CircleGeometry(1, 20);
  padGeo.rotateX(Math.PI / 2);
  const PADS = [[0, -0.18, 0.4, 0.32], [-0.6, 0.3, 0.17, 0.2], [-0.22, 0.56, 0.17, 0.2], [0.22, 0.56, 0.17, 0.2], [0.6, 0.3, 0.17, 0.2]];
// 组装一只爪子：本体 + 白边 + 两个脚趾 + 五个肉垫，全部挂在 leg 分组下。
// renderOrder 以 radii 为基准做偏移（本体 +2、白边 -2、脚趾/肉垫 +3），
// 保证贴片永远画在本体之上、白边永远画在最后面。
  // 返回 {paw, rim} 供调用方单独控制位置/缩放。
  function setJoints(leg, radii) {
    const P = new THREE.Mesh(pawGeo, pawMat);
    P.renderOrder = radii + 2;
    const n = new THREE.Mesh(pawGeo, pawRimMat);
    n.renderOrder = radii - 2;
    for (const x of [-0.3, 0.3]) {
      const toe = new THREE.Mesh(toeGeo, toeMat);
      toe.position.set(x, 0.66, 0.72);
      toe.renderOrder = radii + 3;
      P.add(toe);
    }
    for (const [px, pz, sx, sz] of PADS) {
      const pad = new THREE.Mesh(padGeo, padMat);
      pad.position.set(px * (1 + pz * 0.12), Math.sqrt(Math.max(0, 1 - px * px - pz * pz)) * -0.45 - 0.012, pz);
      pad.scale.set(sx, 1, sz);
      pad.renderOrder = radii + 3;
      P.add(pad);
    }
    leg.add(n, P);
    return {
      paw: P,
      rim: n
    };
  }
// 两只后腿。它们挂在 body 下（跟随身体弯曲），位置在身体后下方 ±0.44。
// 白边比本体大 0.016 左右，形成描边；userData.home 记录初始位置，
  // setLick() 每帧基于 home 计算躺卧时的偏移。
  const hind = [-1, 1].map(s => {
    const {
      paw,
      rim
    } = setJoints(body, 0);
    paw.scale.set(0.17, 0.1, 0.15);
    paw.position.set(s * 0.44, 0.06, 0.4);
    paw.rotation.y = s * 0.25;
    rim.scale.set(0.186, 0.114, 0.166);
    rim.position.copy(paw.position);
    rim.rotation.copy(paw.rotation);
    paw.userData.rim = rim;
    paw.userData.home = paw.position.clone();
    return paw;
  });
// 切换某条肢体描边的「外侧/内侧」模式。
// outer=true 时描边材质换成全身白边、renderOrder 提到最前，用于肢体在身体外侧
// 时画出完整轮廓；outer=false 时用传入的材质，避免内侧也画一圈导致脏边。
  // 状态没变化时直接返回，避免每帧重复赋值材质（会触发着色器重编译）。
  function jointAt(leg, t, out, order) {
    if (leg.line.outer === t) {
      return;
    }
    leg.line.outer = t;
    for (const rim of leg.rims) {
      rim.material = t ? rimMat : out;
      rim.renderOrder = t ? -1 : order;
    }
  }
// 躺卧时折叠的后腿（也用于「舔后腿」动作）。挂在 body 下，跟随身体变形。
// 每条腿维护 4 个关节点 + 5 段路径（直线段与折弯段交替），由 pawBasis() 填充。
  // 默认全部隐藏，只有躺下时才显示。
  const earRest = [-1, 1].map(s => {
    const start = body.children.length;
    const line = {
      outer: false
    };
    const arm = K.limb(body, {
      segments: 30,
      radial: 12,
      fill: fur.arms[s < 0 ? 0 : 1],
      outline: armRimMat,
      order: 1,
      edge: t => (line.outer ? 0.022 : mix(-0.03, 0.012, smooth(0.06, 0.2, t))) * qLie
    });
    arm.line = line;
    arm.all = body.children.slice(start);
    for (const m of arm.all) {
      m.visible = false;
    }
    arm.joints = [V(0, 0, 0), V(0, 0, 0), V(0, 0, 0), V(0, 0, 0)];
    arm.runs = Array.from({
      length: 5
    }, () => ({
      a: V(0, 0, 0),
      b: V(0, 0, 0),
      c: V(0, 0, 0),
      bent: false,
      len: 0
    }));
    return arm;
  });
  // pawBasis 用的临时向量（复用避免 GC）。
  const placeEar = V(0, 0, 0);
  const tmpDir = V(0, 0, 0);
// 把 4 个关节点转成 5 段可采样的路径。
// 每两个关节之间拆成「直线段 + 折弯段」：折弯段用二次贝塞尔，控制点沿两侧切线
// 各退 r 距离，r 取「关节半径、前后段长的 45%」中的最小值，保证不会自交。
  // 输出写回 armOff：n 段数、total 总长、at 每段中点的归一化弧长。
  function pawBasis(armOff, out) {
    const joints = armOff.joints;
    const runs = armOff.runs;
    let ri = 0;
    let total = 0;
    let prev = joints[0];
    armOff.at = [];
    for (let i = 1; i < joints.length - 1; i++) {
      const d0 = placeEar.subVectors(joints[i], joints[i - 1]).length();
      const d1 = tmpDir.subVectors(joints[i + 1], joints[i]).length();
      placeEar.divideScalar(d0 || 1);
      tmpDir.divideScalar(d1 || 1);
      const r = Math.min(out[i - 1], d0 * 0.45, d1 * 0.45);
      const run0 = runs[ri++];
      const run1 = runs[ri++];
      run0.bent = false;
      run0.a.copy(prev);
      run0.b.copy(joints[i]).addScaledVector(placeEar, -r);
      run0.len = run0.a.distanceTo(run0.b);
      run1.bent = true;
      run1.a.copy(run0.b);
      run1.c.copy(joints[i]);
      run1.b.copy(joints[i]).addScaledVector(tmpDir, r);
      run1.len = r * (1 + placeEar.dot(tmpDir) * 0.5 + 0.5);
      total += run0.len;
      armOff.at.push(total + run1.len / 2);
      total += run1.len;
      prev = run1.b;
    }
    const runLast = runs[ri++];
    runLast.bent = false;
    runLast.a.copy(prev);
    runLast.b.copy(joints[joints.length - 1]);
    runLast.len = runLast.a.distanceTo(runLast.b);
    total += runLast.len;
    armOff.n = ri;
    armOff.total = total;
    armOff.at = armOff.at.map(d => d / total);
  }
// 按归一化弧长 u 在 pawBasis 生成的路径上取点。
  // 直线段直接 lerp，折弯段用二次贝塞尔公式展开（ik=1-k 是补数）。
  function kickHind(offsets, u, out) {
    let w = u * offsets.total;
    for (let i = 0; i < offsets.n; i++) {
      const run = offsets.runs[i];
      if (w <= run.len || i === offsets.n - 1) {
        const k = run.len > 0 ? Math.min(1, w / run.len) : 0;
        const ik = 1 - k;
        if (!run.bent) {
          return out.lerpVectors(run.a, run.b, k);
        }
        return out.set(ik * ik * run.a.x + ik * 2 * k * run.c.x + k * k * run.b.x, ik * ik * run.a.y + ik * 2 * k * run.c.y + k * k * run.b.y, ik * ik * run.a.z + ik * 2 * k * run.c.z + k * k * run.b.z);
      }
      w -= run.len;
    }
    return out;
  }
// 手臂/躺卧姿态共用的一批临时量。
// setLid 用它们构造「把爪子朝向对齐到某个方向」的四元数；
  // setLick 用它们算后腿曲线；basisQ 专用于爪子朝向。
  const basisQ = new THREE.Quaternion();
  const dirA = V(0, 0, 0);
  const swingEnd = V(0, 0, 0);
  const TAIL_N = V(0, 1, 0);
  const chain = V(0, 0, 0);
  const linkA = V(0, 0, 0);
  const homeV = V(0, 0, 0);
  const attached = V(0, 0, 0);
  const basisV = V(0, 0, 0);
  const armTmp = V(0, 0, 0);
  const armRadius = V(0, 1, 0.6);
  const UPPER = new THREE.Matrix4();
// 构造一个四元数：让物体的 +z 轴指向 eye 方向，+y 轴尽量靠近 hint 方向。
// 做法是把 hint 投影到垂直于 eye 的平面上（去掉 eye 分量）得到 up，
// 再用 makeBasis(right, up, forward) 直接读出旋转矩阵。
  // 用途：让爪垫正面朝向某个目标（例如躺卧时朝向脚趾方向）。
  function setLid(eye, k, hint = armRadius) {
    armTmp.copy(eye).normalize();
    attached.copy(hint).addScaledVector(armTmp, -armTmp.dot(hint));
    if (attached.lengthSq() < 0.0001) {
      attached.set(0, 1, 0);
    }
    attached.normalize();
    basisV.crossVectors(attached, armTmp);
    return k.setFromRotationMatrix(UPPER.makeBasis(basisV, attached, armTmp));
  }
// 躺卧时摆好后腿，并在腿伸出时画出「折叠的后腿曲线」。
// 对每条后腿：
//   1) 基于 userData.home 加偏移算出爪位；
//   2) 用 lieAt(0.1) 判断是否已经躺下，躺下时向 lying.hind 的目标点插值；
//   3) 让爪子的朝向朝向「脚趾方向」，并把白边同步；
//   4) 若躺得够深（lie>0.15），显示折叠腿并沿 4 个关节点画曲线，
  //      粗细从 0.15 收到 0.09（越靠脚尖越细）。
  function setLick(out) {
    const lie = lieAt(0.1);
    hind.forEach((paw, side) => {
      homeV.copy(paw.userData.home).add(out[side]);
      placeCollar(homeV.x, homeV.y, homeV.z, paw.position);
      placeCollar((side ? 1 : -1) * 0.3 * sampleAt.girth, 0.34, 0.08, chain);
      paw.quaternion.setFromAxisAngle(V(0, 1, 0), (side ? 1 : -1) * 0.25);
      const h = lying.hind && lying.hind[side];
      const [, knee, ankle] = earRest[side].joints;
      knee.lerpVectors(chain, paw.position, 0.5);
      if (h && lie > 0) {
        paw.position.lerp(linkA.copy(h.paw).add(out[side]), lie);
        knee.lerp(h.knee, lie);
        dirA.subVectors(paw.position, knee).normalize();
        swingEnd.set(dirA.x, 0, Math.max(dirA.z, 0) + 0.6);
        paw.quaternion.slerp(setLid(h.toes || swingEnd, basisQ, h.top || TAIL_N), lie);
      }
      ankle.lerpVectors(knee, paw.position, 0.5);
      paw.scale.set(0.17, 0.1, 0.15);
      paw.userData.rim.scale.copy(paw.scale).addScalar(0.016 * qLie);
      paw.userData.rim.visible = qLie > 0.001;
      paw.userData.rim.position.copy(paw.position);
      paw.userData.rim.quaternion.copy(paw.quaternion);
      const arm = earRest[side];
      const show = lie > 0.15;
      for (const m of arm.all) {
        m.visible = show;
      }
      if (!show) {
        return;
      }
      jointAt(arm, true, armRimMat, 0);
      const joints = arm.joints;
      joints[0].copy(chain);
      joints[3].copy(paw.position).addScaledVector(dirA.set(0, 1, 0).applyQuaternion(paw.quaternion), 0.07).addScaledVector(dirA.set(0, 0, 1).applyQuaternion(paw.quaternion), -0.08);
      pawBasis(arm, [0.3, 0.3]);
      arm.update((t, out) => kickHind(arm, t, out), u => mix(0.15, 0.09, smooth(0, 1, u)));
    });
  }
// 头部挂点：位置在身体顶部稍下方（BODY_H-0.12），z 略向前。
  // 头部单独挂在这里而不是直接挂 body，是为了让头能独立俯仰/点头。
  const headPivot = new THREE.Group();
  headPivot.position.set(0, BODY_H - 0.12, 0.06);
  body.add(headPivot);
// 项圈高度与半径。armE(y) 会在轮廓线上找「高度最接近 y」的点取半径，
// 所以项圈半径永远贴合当前身体轮廓（体型变化时自动跟随）。
// COLLAR_LIFT=0.07 是 towardEye 的偏移量：把项圈整体往镜头方向推一点，
  // 避免和毛发共面产生穿插。
  const COLLAR_Y = 1.13;
  const outlinePts = outline.getSpacedPoints(400);
  const armE = y => outlinePts.reduce((best, q) => Math.abs(q.y - y) < Math.abs(best.y - y) ? q : best).x * sampleAt.girth;
  const collarR = armE(COLLAR_Y);
  const COLLAR_LIFT = 0.07;
  const [collarMat, collarRimMat, bellMat, bellRimMat] = [K.flat('#d9483b'), K.back('#1d1d1b'), K.flat('#e8b93a'), K.back('#1d1d1b')].map(m => K.towardEye(m, COLLAR_LIFT));
// 项圈本体：一段绕身体一圈的管（用 K.limb 沿圆弧采样）。
// 角度从 -1.3 到 1.3 弧度（约 ±75°），留下前方缺口——因为正面被头挡住，
  // 画整圈是浪费顶点。半径在两端收细（0.25→1.0 倍），看起来像织带边缘。
  const collar = new THREE.Group();
  const capQ = K.limb(collar, {
    segments: 40,
    radial: 8,
    fill: collarMat,
    outline: collarRimMat,
    order: 1,
    edge: along => smooth(0, 0.22, Math.min(along, 1 - along)) * 0.01
  });
  capQ.update((t, out) => {
    const a = mix(-1.3, 1.3, t);
    return out.set(Math.sin(a) * (collarR + 0.004), (1 - Math.cos(a)) * 0.012, Math.cos(a) * (collarR + 0.004) * 0.82);
  }, t => (0.25 + smooth(0, 0.22, Math.min(t, 1 - t)) * 0.75) * 0.032);
// 铃铛：球体 + 白边球壳 + 一条缝 + 一个高光点 + 一个挂环。
// 全部放在 hang 分组里，整体下移到项圈下方，随项圈一起摆动（makePaw 里设旋转）。
  // 缝与高光用 polygonOffset 往前推，避免和球面共面闪烁。
  const bell = new THREE.Group();
  {
    const R_BELL = 0.064;
    const ball = new THREE.Mesh(new THREE.SphereGeometry(R_BELL, 24, 16), bellMat);
    const ballRim = new THREE.Mesh(new THREE.SphereGeometry(R_BELL + 0.012, 24, 16), bellRimMat);
    const decal = color => {
      const m = K.towardEye(K.flat(color), COLLAR_LIFT);
      m.polygonOffset = true;
      m.polygonOffsetFactor = -2;
      m.polygonOffsetUnits = -2;
      return m;
    };
    const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.07, 0.013), decal('#1d1d1b'));
    slit.position.set(0, -0.022, Math.sqrt(R_BELL ** 2 - 0.00048399999999999995) + 0.002);
    slit.rotation.x = -0.33;
    const glint = new THREE.Mesh(new THREE.CircleGeometry(0.015, 12), decal('#fff6d8'));
    glint.position.set(-0.022, 0.024, Math.sqrt(R_BELL ** 2 - 0.00048399999999999995 - 0.000576) + 0.002);
    glint.rotation.set(-0.35, -0.35, 0);
    const loop = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.007, 8, 16), K.towardEye(K.flat('#1d1d1b'), COLLAR_LIFT));
    loop.position.y = R_BELL + 0.01;
    const hang = new THREE.Group();
    hang.position.y = -(R_BELL + 0.018);
    hang.add(ballRim, ball, slit, glint, loop);
    bell.add(hang);
    bell.position.set(0, -0.012, (collarR + 0.04) * 0.82);
  }
  collar.add(bell);
  collar.visible = false;
  body.add(collar);
  const collarParts = [...collar.children];
// 头部：独立分组，位置在 headPivot 上再往上 0.42。
// R 是头的椭球半径（x 最宽 0.56，y/z 0.47），后面所有脸部贴片的位置都靠
  // faceZ() 反解到椭球表面。
  const head = new THREE.Group();
  head.position.set(0, 0.42, 0.04);
  headPivot.add(head);
  const R = V(0.56, 0.47, 0.47);
// 头的几何：球体做两处形变——
//   1) 脸颊处（y≈-0.38）用一个高斯凸起 +0.08，做出「肉脸」；
//   2) 整体乘一个随 y 变化的线性收缩，让下巴略窄；
//      y>0 时再轻微收顶（1-y*0.06），y<0 时压扁 4%（y*0.96）。
  // 这样头不是一个正球，而是有脸颊弧度的猫头。
  const headGeo = new THREE.SphereGeometry(1, 64, 44);
  const p = headGeo.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const cheek = 1 + Math.exp(-(((y + 0.38) / 0.4) ** 2)) * 0.08 - (y + 0.2) * 0.08;
    p.setXYZ(i, p.getX(i) * cheek, y > 0 ? y * (1 - y * 0.06) : y * 0.96, p.getZ(i));
  }
  headGeo.computeVertexNormals();
  // 头本体 + 白边。白边的缩放比本体各方向大 0.024/0.02，形成外轮廓。
  const headMesh = new THREE.Mesh(headGeo, fur.head);
  headMesh.scale.copy(R);
  headMesh.renderOrder = 0.6;
  const headRim = new THREE.Mesh(headGeo, rimMat);
  headRim.scale.set(R.x + 0.024, R.y + 0.024, R.z + 0.02);
  headRim.renderOrder = -1;
// 下巴描边（只在 2D 风格下显示）。
// 这是一个 BackSide 的 ShaderMaterial：顶点沿法线向外扩张 uWidth，
// 扩张量随高度衰减（smoothstep(-0.55, 0.05, y)），所以只在头下半部形成
// 一条「下巴线」，越往上越细直到消失。
  // 用着色器而不是几何副本，是因为头本身有脸颊形变，几何副本会露馅。
  const capZ = new THREE.ShaderMaterial({
    uniforms: {
      uColor: {
        value: new THREE.Color('#151515')
      },
      uWidth: {
        value: 0.05
      }
    },
    side: THREE.BackSide,
    vertexShader: `
      uniform float uWidth;
      void main() {
        float w = uWidth * (1.0 - smoothstep(-0.55, 0.05, position.y));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normal * w, 1.0);
      }`,
    fragmentShader: 'uniform vec3 uColor; void main() { gl_FragColor = vec4(uColor, 1.0); }'
  });
// chinLine 用同一个头几何 + 上面的着色器，缩放与本体一致。
  // 添加顺序 headRim → chinLine → headMesh 决定了默认绘制顺序。
  const chinLine = new THREE.Mesh(headGeo, capZ);
  chinLine.scale.copy(R);
  head.add(headRim, chinLine, headMesh);
// 耳朵的基准点（相对头中心）与纵向拉伸系数。
  // EAR_SCALE 让耳朵看起来比头「高」一点，符合卡通比例。
  const earLook = V(0.26, 0.21, -0.06);
  const EAR_SCALE = 1.12;
// 耳朵宽度随体型系数 k 变化：k=1 时 0.2 弧度，越大越外翻（0.5/单位）。
  // earTop 是耳朵侧视轮廓的 6 个控制点（[半宽, 高度]），从耳根到耳尖。
  const earW = k => 0.2 + (k - 1) * 0.5;
  const earTop = [[0.225, 0.1], [0.185, 0.19], [0.135, 0.27], [0.08, 0.33], [0.035, 0.36], [0, 0.37]];
// 生成「头部在该高度处的半宽」查询函数，用于让耳根严丝合缝贴住头。
// 做法：把头部椭球按耳朵张角旋转坐标系，采样 200 个点得到轮廓，
// 返回一个 y → x 的线性插值器。pad 用于把轮廓外扩（画白边时用）。
// 注意里面的 bump/线性项必须与 headGeo 的形变公式保持一致，
  // 否则耳朵会和头之间出现缝或穿插。
  const silhouette = (k, pad) => {
    const a = earW(k);
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const pts = [];
    for (let i = 0; i <= 200; i++) {
      const t = -0.6 + i * 1.6 / 200;
      const bump = 1 + Math.exp(-(((t + 0.38) / 0.4) ** 2)) * 0.08 - (t + 0.2) * 0.08;
      const rx = (R.x + pad) * bump * Math.sqrt(Math.max(0, 1 - t * t)) - earLook.x;
      const ry = (R.y + pad) * (t > 0 ? t * (1 - t * 0.06) : t * 0.96) - earLook.y;
      pts.push([ca * rx - sa * ry, (sa * rx + ca * ry) / EAR_SCALE]);
    }
    return y => {
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1];
        const [x1, y1] = pts[i];
        if ((y0 - y) * (y1 - y) <= 0 && y0 !== y1) {
          return x0 + (x1 - x0) * (y - y0) / (y1 - y0);
        }
      }
      return 0;
    };
  };
// 软过渡混合：把 a 与 b 在 h 宽度内平滑衔接，并加一个 h*t*(1-t) 的拱高。
  // 用于让「耳根贴着头的部分」和「耳朵本身」之间不出现硬折线。
  const mixH = (a, b, h) => {
    const t = K.clamp(0.5 + (a - b) * 0.5 / h, 0, 1);
    return mix(b, a, t) + h * t * (1 - t);
  };
// 生成耳朵的旋转轮廓线（pts）与两个关键高度（meet/join）。
// 步骤：
//   1) 按体型系数把 earTop 放大/拉高（grow）；
//   2) 从耳根往下找 meetY：轮廓第一次「低于」头部表面的高度，
//      也就是耳朵与头的交界线；
//   3) 交界以上用耳朵自己的轮廓，交界以下逐渐过渡到头部轮廓（profileX）；
  //   4) 前面补两个点把底部封口，返回 {pts, meet, join}。
  const earPts = (k, pad) => {
    const grow = ([x, y]) => [x * (1 + (k - 1) * smooth(-0.06, 0.2, y)), -0.06 + (y + 0.06) * (1 + (k - 1) * 0.6)];
    const last = earTop.length - 1;
    const grown = earTop.map(grow).map(([x, y], i) => [x && x + pad, y + pad * (i / last) ** 2]);
    const sil = silhouette(k, pad && 0.024 * S1);
    const [[x0, y0], [x1, y1]] = grown;
    const atY = y => x0 + (x1 - x0) * (y - y0) / (y1 - y0);
    let meetY = y0;
    while (meetY > -0.2 && atY(meetY) > sil(meetY)) {
      meetY -= 0.002;
    }
    const raw = x => mixH(atY(x), sil(x) - 0.006, 0.03);
    const profileX = y => y > meetY ? raw(y) : mix(raw(y), sil(y) - 0.09, smooth(meetY, meetY - 0.12, y));
    const pts = [[0, -0.25], [0.2, -0.24]];
    for (let i = 0; i < 16; i++) {
      const y = -0.2 + (y0 + 0.2) * i / 16;
      pts.push([profileX(y), y]);
    }
    return {
      pts: pts.concat(grown),
      meet: [profileX(meetY - 0.03), meetY - 0.03],
      join: meetY
    };
  };
// 把耳朵轮廓线车削成几何体。
// 关键：沿高度方向把 z 逐渐收薄（mix(1,0.3,...)），
// 因为耳朵是个「扁片」，不收薄就会变成圆柱。
  // 用 SplineCurve 采样 48 点再车削 40 段，保证曲面光滑。
  const earGeoOf = ({
    pts,
    join
  }) => {
    const geo = new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(([x, y]) => new THREE.Vector2(x, y))).getPoints(48), 40);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      pos.setZ(i, pos.getZ(i) * mix(1, 0.3, smooth(join, join - 0.1, pos.getY(i))));
    }
    return geo;
  };
// 耳朵几何缓存。key 里带上 S1（白边系数），因为白边大小会改变轮廓外扩量，
// 缓存必须随白边设置一起失效。每种体型系数算两份：本体（pad=0）与白边（pad>0）。
  // 同时把「体型系数为 1 时的几何」存成 rest 属性，供毛发着色器做斑纹对齐。
  const earCache = {};
  const earGeos = k => earCache[k + ':' + S1.toFixed(4)] ||= (() => {
    const geos = [0, 0.026 * S1].map(pad => {
      const geo = earGeoOf(earPts(k, pad));
      geo.setAttribute('rest', earGeoOf(earPts(1, pad)).attributes.position);
      geo.computeVertexNormals();
      return geo;
    });
    return {
      geos,
      meet: earPts(k, 0).meet
    };
  })();
  // turnEar 用的临时欧拉角与向量。
  const euler = new THREE.Euler();
  const meet = V();
  const tilt = V();
// 摆放一只耳朵：设置旋转，并让耳根「贴住头面」。
// meet 是耳朵底部的接触点，先按耳朵倾角缩放，再反向旋转回去，
// 最后用「基准点 + 倾角位移 - meet」算出分组位置，
  // 这样无论耳朵怎么转，根部始终压在头的表面上，不会飘起来。
  const turnEar = (ear, z, x) => {
    ear.group.rotation.set(x, 0, z);
    meet.copy(ear.meet).multiplyScalar(smooth(0, 0.1, ear.tilt + ear.s * z)).multiply(ear.group.scale);
    tilt.copy(meet).applyEuler(euler.set(-0.12, 0, -ear.s * ear.tilt));
    ear.group.position.set(ear.s * earLook.x, earLook.y, earLook.z).add(tilt).sub(meet.applyEuler(ear.group.rotation));
  };
// 应用某个体型系数对应的耳朵几何：换 geometry、更新白边可见性、
  // 记录倾角与接触点，再调 turnEar 重新摆位。
  const applyEarGeo = (ear, k) => {
    const {
      geos: [meshGeo, rimGeoEar],
      meet: MEET
    } = earGeos(k);
    ear.mesh.geometry = meshGeo;
    ear.rim.geometry = rimGeoEar;
    ear.rim.visible = S1 > 0.001;
    ear.tilt = earW(k);
    ear.meet = V(ear.s * MEET[0], MEET[1], 0);
    turnEar(ear, -ear.s * ear.tilt, -0.12);
  };
// 两只耳朵。每只 = 分组（含纵向拉伸）+ 本体网格 + 白边网格。
  // 本体 z 缩放 0.5、白边 0.56（略厚），保证白边从正面能看到一圈。
  const ears = [-1, 1].map(s => {
    const group = new THREE.Group();
    group.scale.set(1, EAR_SCALE, 1);
    const mesh = new THREE.Mesh(undefined, fur.ears[s < 0 ? 0 : 1]);
    mesh.scale.set(1, 1, 0.5);
    const rim = new THREE.Mesh(undefined, rimMat);
    rim.scale.set(1, 1, 0.56);
    rim.renderOrder = 0.5;
    mesh.renderOrder = 0.6;
    group.add(rim, mesh);
    head.add(group);
    const ear = {
      group,
      mesh,
      rim,
      s,
      tilt: 0.2,
      meet: V()
    };
    applyEarGeo(ear, 1);
    return ear;
  });
  // 眼睛用同一个圆片几何（半径 1，36 段），靠缩放做椭圆。
  const disc = new THREE.CircleGeometry(1, 36);
// 两只眼睛。位置按椭球方程解出 z（贴在头面上），朝向用椭球法线
// (x/Rx², y/Ry², z/Rz²) 归一化后对齐 +z 轴，所以眼睛会顺着头的弧度微微外翻。
// 每只眼包含：虹膜、瞳孔、高光组（最多 3 个点）、眼皮（TaperTube 弧线）、腮红。
  // renderOrder 10/11/12 依次叠放；眼皮初始隐藏。
  const eyes = [-1, 1].map(s => {
    const ex = s * 0.235;
    const ey = 0.04;
    const ez = R.z * Math.sqrt(Math.max(0, 1 - (ex / R.x) ** 2 - (ey / R.y) ** 2));
    const group = new THREE.Group();
    group.position.set(ex, ey, ez + 0.005);
    const n = V(ex / (R.x * R.x), ey / (R.y * R.y), ez / (R.z * R.z)).normalize();
    group.quaternion.setFromUnitVectors(V(0, 0, 1), n);
    const mat = eyeMats[s < 0 ? 0 : 1];
    const iris = new THREE.Mesh(disc, mat);
    iris.scale.set(0.155, 0.14, 1);
    iris.renderOrder = 10;
    const pupil = new THREE.Mesh(disc, pupilMat);
    pupil.scale.set(0.05, 0.11, 1);
    pupil.position.z = 0.002;
    pupil.renderOrder = 11;
    const shine = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const dot = new THREE.Mesh(disc, shineMat);
      dot.renderOrder = 12;
      shine.add(dot);
    }
    const lid = new K.TaperTube(16, 6, lidMat, 11);
    lid.mesh.visible = false;
    group.add(iris, pupil, shine, lid.mesh);
    const blush = new THREE.Mesh(disc, blushMat);
    blush.scale.set(0.085, 0.048, 1);
    blush.position.set(s * 0.06, -0.15, 0.001);
    blush.renderOrder = 10;
    group.add(blush);
    head.add(group);
    const eye = {
      s,
      group,
      iris,
      pupil,
      shine,
      arc: lid.mesh,
      lid,
      lidK: 0
    };
    setYawn(eye, 1);
    return eye;
  });
// 眨眼/闭眼：把眼皮弧线从「完全睁开」插值到「完全闭上」。
// open=1 表示睁开（弧线贴在眼睛下缘），open=0 表示闭上（弧线横过眼睛中央）。
// 变化小于 0.02 时直接跳过——避免每帧重算曲线。
  // 弧线本身是一条上下起伏的曲线（sin 包络），闭眼时中间略低，像真的眼皮。
  function setYawn(eyeObj, open) {
    if (Math.abs(eyeObj.lidK - open) < 0.02) {
      return;
    }
    eyeObj.lidK = open;
    const k = smooth(0.2, -1, open);
    eyeObj.lid.update((t, out) => out.set(mix(-0.12, 0.12, t), open * -0.045 * Math.sin(t * Math.PI) + (open - 1) * 0.0125, 0.004), u => 0.011 + k * 0.004 + (0.006 + k * 0.004) * Math.sin(u * Math.PI));
  }
// 胡须：每侧 3 根，用 TaperTube 沿二次贝塞尔画。
  // 三根从下往上排（y 递增），长度与弧度也递增，末端收细到 50%。
  const whiskers = [];
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const whisker = new K.TaperTube(10, 4, whiskerMat, 12);
      const y = -0.17 - i * 0.04;
      const p0 = V(s * 0.31, y, 0.4);
      const p1 = V(s * 0.54, y + 0.012 - i * 0.014, 0.29);
      const p2 = V(s * 0.74, y - 0.015 - i * 0.055, 0.13);
      whisker.update((t, out) => out.set((1 - t) ** 2 * p0.x + (1 - t) * 2 * t * p1.x + t * t * p2.x, (1 - t) ** 2 * p0.y + (1 - t) * 2 * t * p1.y + t * t * p2.y, (1 - t) ** 2 * p0.z + (1 - t) * 2 * t * p1.z + t * t * p2.z), u => (1 - u * 0.5) * 0.006);
      head.add(whisker.mesh);
      whiskers.push(whisker.mesh);
    }
  }
  // 把 (x,y) 反解到头部椭球表面的 z 值。所有脸部贴片都用它贴到脸上。
  const faceZ = (x, y) => R.z * Math.sqrt(Math.max(0, 1 - (x / R.x) ** 2 - (y / R.y) ** 2));
// 鼻子与嘴。
// 鼻子是一个四段二次贝塞尔围成的「倒心形」Shape，缩放到 1.2 倍；
// 嘴是一条 TaperTube 曲线，y 随 |x| 上升再下降，形成微笑弧。
  // 两者都沿椭球法线贴到脸上，renderOrder=12 与眼睛高光同层。
  const face = new THREE.Group();
  {
    const NY = -0.15;
    const noseShape = new THREE.Shape();
    noseShape.moveTo(-0.045, 0.012);
    noseShape.quadraticCurveTo(0, 0.026, 0.045, 0.012);
    noseShape.quadraticCurveTo(0.05, 0.004, 0.012, -0.024);
    noseShape.quadraticCurveTo(0, -0.032, -0.012, -0.024);
    noseShape.quadraticCurveTo(-0.05, 0.004, -0.045, 0.012);
    const noseMesh = new THREE.Mesh(new THREE.ShapeGeometry(noseShape, 10), noseMat);
    noseMesh.position.set(0, NY, faceZ(0, NY) + 0.006);
    noseMesh.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, NY / (R.y * R.y), faceZ(0, NY) / (R.z * R.z)).normalize());
    noseMesh.scale.setScalar(1.2);
    noseMesh.renderOrder = 12;
    const mouth = new K.TaperTube(24, 4, mouthMat, 12);
    mouth.update((t, out) => {
      const x = mix(-0.07, 0.07, t);
      const y = NY - 0.035 - Math.sin(Math.abs(x) / 0.07 * Math.PI) * 0.022;
      return out.set(x, y, faceZ(x, y) + 0.006);
    }, () => 0.0055);
    face.add(noseMesh, mouth.mesh);
  }
  head.add(face);
// 打哈欠的嘴：四层贴片叠出来（黑边 → 暗红口腔 → 粉舌 → 两颗尖牙）。
// 初始 y 方向压到 0.001 且隐藏，由 K.cat.setYawn(open) 控制张开程度：
  // 缩放变大 + 位置下移，看起来像嘴越张越大。
  const yawn = new THREE.Group();
  {
    const YY = -0.25;
    const inside = new THREE.Mesh(disc, overlay('#5b2128'));
    inside.scale.set(0.105, 0.1, 1);
    const edge = new THREE.Mesh(disc, overlay('#1d1d1b'));
    edge.scale.set(0.122, 0.117, 1);
    const tongue = new THREE.Mesh(disc, overlay('#ee8f98'));
    tongue.scale.set(0.07, 0.042, 1);
    tongue.position.y = -0.052;
    const fangs = [-1, 1].map(s => {
      const f = new THREE.Mesh(new THREE.CircleGeometry(1, 3), overlay('#fbfaf3'));
      f.scale.set(0.02, 0.03, 1);
      f.rotation.z = -Math.PI / 2;
      f.position.set(s * 0.055, 0.075, 0);
      return f;
    });
    edge.renderOrder = 13;
    inside.renderOrder = 14;
    tongue.renderOrder = 15;
    for (const f of fangs) {
      f.renderOrder = 15;
    }
    yawn.add(edge, inside, tongue, ...fangs);
    yawn.position.set(0, YY, faceZ(0, YY) + 0.008);
    yawn.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, YY / (R.y * R.y), faceZ(0, YY) / (R.z * R.z)).normalize());
    yawn.scale.set(1, 0.001, 1);
    yawn.visible = false;
    yawn.userData.y = YY;
  }
  head.add(yawn);
// 舔毛的舌头：两条贴片（深粉边 + 浅粉尖），初始藏在下巴下方，
  // 由 K.cat.setLick(k) 控制伸出长度（y 缩放）。
  const lick = new THREE.Group();
  {
    const LY = -0.21;
    const tip = new THREE.Mesh(disc, overlay('#ee8f98'));
    const line = new THREE.Mesh(disc, overlay('#c9606e'));
    tip.scale.set(0.03, 1, 1);
    tip.position.y = -0.6;
    line.scale.set(0.038, 1.12, 1);
    line.position.y = -0.6;
    line.renderOrder = 13;
    tip.renderOrder = 14;
    lick.add(line, tip);
    lick.position.set(0, LY, faceZ(0, LY) + 0.01);
    lick.quaternion.setFromUnitVectors(V(0, 0, 1), V(0, LY / (R.y * R.y), faceZ(0, LY) / (R.z * R.z)).normalize());
    lick.visible = false;
  }
  head.add(lick);
// 控制舌头伸出程度。arm>0.02 才显示；缩放按 arm*0.06 拉伸，
  // 保证从 0 开始平滑出现，不会突然蹦出来。
  function lyingElbow(arm) {
    lick.visible = arm > 0.02;
    lick.scale.set(1, Math.max(0.02, arm) * 0.06, 1);
  }
// 控制打哈欠的嘴张开程度。宽度随 paw 增大（0.7→1.4 倍），
  // 高度按 paw*1.8 拉伸，同时整体下移 paw*0.08，模拟下巴掉下来。
  function capOutside(paw) {
    yawn.visible = paw > 0.02;
    yawn.scale.set(0.7 + paw * 0.7, Math.max(0.001, paw * 1.8), 1);
    yawn.position.y = yawn.userData.y - paw * 0.08;
  }
// 服装系统：hats 里放三顶帽子（圣诞/万圣/生日），outfit.kind 记录当前穿戴。
  // 帽子都挂在 head 下，切换时只改 visible。
  const outfit = {
    kind: null
  };
  const hats = {};
  {
// 帽子零件工厂。统一约定：每个零件都带一层「墨线壳」（BackSide 放大的深色副本），
// 所以看起来有手绘描边。renderOrder 15~19 保证帽子画在头之后、
    // 但不会被脸部贴片（10~12）遮住。
    const shellOf = (geo, color, grow, order) => {
      const m = new THREE.Mesh(geo, K.back(color));
      m.scale.setScalar(1 + grow);
      m.renderOrder = order;
      return m;
    };
    const cone = (r, h, color) => {
      const g = new THREE.ConeGeometry(r, h, 32);
      g.translate(0, h / 2, 0);
      const fill = new THREE.Mesh(g, K.flat(color));
      fill.renderOrder = 16;
      return [shellOf(g, '#1d1d1b', 0.07, 15), fill];
    };
    const ball = (r, color, y) => {
      const g = new THREE.SphereGeometry(r, 16, 12);
      const m = new THREE.Mesh(g, K.flat(color));
      m.position.y = y;
      m.renderOrder = 18;
      const ink = shellOf(g, '#1d1d1b', 0.22, 17);
      ink.position.y = y;
      return [ink, m];
    };
    const ring = (r, tube, color, order = 18) => {
      const g = new THREE.TorusGeometry(r, tube, 10, 32);
      g.rotateX(Math.PI / 2);
      const m = new THREE.Mesh(g, K.flat(color));
      m.renderOrder = order;
      const ink = new THREE.Mesh(new THREE.TorusGeometry(r, tube + 0.012, 10, 32).rotateX(Math.PI / 2), K.back('#1d1d1b'));
      ink.renderOrder = order - 1;
      return [ink, m];
    };
    const make = (parts, x, y, hatTilt) => {
      const g = new THREE.Group();
      g.add(...parts);
      g.position.set(x, y, 0.02);
      g.rotation.set(-0.15, 0, hatTilt);
      g.visible = false;
      head.add(g);
      return g;
    };
// 三顶帽子：
//   xmas      圣诞帽 —— 红色圆锥 + 白色帽檐环 + 白色绒球，向后倾；
//   halloween 万圣帽 —— 深紫帽檐 + 圆锥 + 紫色环带；
//   birthday  生日帽 —— 用 canvas 画六道彩条当贴图，锥顶一个黄球。
    // 位置都略偏右、向后（z 为负），符合猫头的朝向。
    hats.xmas = make([...cone(0.28, 0.56, '#d9483b'), ...ring(0.28, 0.065, '#fbf9f3'), ...ball(0.085, '#fbf9f3', 0.56)], 0.06, 0.3, -0.38);
    const brimGeo = new THREE.CylinderGeometry(0.45, 0.45, 0.025, 40);
    const brim = new THREE.Mesh(brimGeo, K.flat('#2b2440'));
    brim.renderOrder = 16;
    hats.halloween = make([shellOf(brimGeo, '#f6f3e8', 0.06, 14), brim, ...cone(0.22, 0.6, '#2b2440'), ...ring(0.21, 0.035, '#9a6bd1', 19)], 0.04, 0.38, -0.25);
    const stripes = document.createElement('canvas');
    stripes.width = 64;
    stripes.height = 128;
    const sg = stripes.getContext('2d');
    ['#6eb2e6', '#fbf9f3', '#ee8fb4', '#fbf9f3', '#93c255', '#fbf9f3'].forEach((c, i) => {
      sg.fillStyle = c;
      sg.fillRect(0, i * 22, 64, 22);
    });
    const party = cone(0.21, 0.54, '#ffffff');
    party[1].material = new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(stripes)
    });
    hats.birthday = make([...party, ...ball(0.075, '#f2c94c', 0.54)], 0.05, 0.32, -0.3);
  }
// 围巾（春节装扮）。两条 K.limb：绕颈一圈的主体 + 一条下垂的尾端。
// 尾端由 swingScarf(reach) 控制摆动幅度，behavior.js 按走路速度传参。
  // 围巾挂在 collar 分组下，因此跟随项圈的位移与缩放。
  const scarf = new THREE.Group();
  const scarfMat = K.towardEye(K.flat('#d9363e'), 0.07);
  const scarfRimMat = K.towardEye(K.back('#1d1d1b'), 0.07);
  const scarfBand = K.limb(scarf, {
    segments: 40,
    radial: 10,
    fill: scarfMat,
    outline: scarfRimMat,
    order: 2,
    edge: 0.012
  });
  const scarfEnd = K.limb(scarf, {
    segments: 12,
    radial: 10,
    fill: scarfMat,
    outline: scarfRimMat,
    order: 3,
    edge: 0.012
  });
  const scarfR = () => collarR + 0.03;
  scarfBand.update((t, out) => {
    const a = mix(-1.45, 1.45, t);
    return out.set(Math.sin(a) * scarfR(), (1 - Math.cos(a)) * 0.02, Math.cos(a) * scarfR() * 0.86);
  }, t => (0.35 + smooth(0, 0.2, Math.min(t, 1 - t)) * 0.65) * 0.06);
  const swingScarf = reach => scarfEnd.update((t, out) => out.set(0.16 + t * 0.05 + reach * t * t, t * -0.36, scarfR() * 0.86 + 0.06 + t * 0.05), u => 0.05 - u * 0.008);
  swingScarf(0);
  scarf.visible = false;
  collar.add(scarf);
// 尾巴的三套目标形状（各 6 个控制点）：
//   tailPts   坐姿，向上翘起再回勾；
//   tailSleep 睡觉，贴桌面平铺向前；
//   tailThump 不耐烦，水平前伸准备捶桌。
  // 运行时按状态在两两之间插值，再按弧长重采样成 13 个点。
  const tailPts = [V(0.42, 0.42, -0.25), V(0.72, 0.24, -0.3), V(0.98, 0.3, -0.32), V(1.12, 0.52, -0.3), V(1.13, 0.76, -0.28), V(1.02, 0.9, -0.26)];
  const tailSleep = [V(0.42, 0.12, -0.25), V(0.85, 0.1, -0.15), V(1.05, 0.1, 0.1), V(1, 0.1, 0.35), V(0.82, 0.1, 0.5), V(0.6, 0.1, 0.55)];
  const tailThump = [V(0.42, 0.36, -0.25), V(0.7, 0.16, -0.24), V(0.94, 0.07, -0.14), V(1.12, 0.05, -0.02), V(1.28, 0.05, 0.06), V(1.42, 0.06, 0.1)];
// 尾巴的固定参数：
//   TAIL_ROOT_LIE 躺卧时尾巴根的偏移；
//   TAIL_SEG=12 段（13 个点），TAIL_LEN=1.25 总长，segLen 是每段长度；
//   tailWant 是「想要到达的形状」曲线，tailCurve 是「实际形状」曲线；
//   tailNow/tailPrev/tailGoal 三组点用于阻尼跟随（现在/上一帧/目标）；
  //   tailSnap 为真时下一帧直接对齐（用于传送、切换状态等突变）。
  const TAIL_ROOT_LIE = V(0.04, -0.16, -0.16);
  const TAIL_SEG = 12;
  const TAIL_LEN = 1.25;
  const segLen = TAIL_LEN / TAIL_SEG;
  const tailWant = new THREE.CatmullRomCurve3(tailPts.map(q => q.clone()), false, 'catmullrom', 0.5);
  const tailCurve = new THREE.CatmullRomCurve3(Array.from({
    length: TAIL_SEG + 1
  }, () => V()), false, 'catmullrom', 0.5);
  const tailNow = tailCurve.points.map(() => V());
  const tailPrev = tailNow.map(() => V());
  const tailGoal = tailNow.map(() => V());
  let tailSnap = true;
  const tmpA = V();
  const tmpB = V();
  const dir = V();
  const side = V();
  const twist = new THREE.Quaternion();
  const turn = new THREE.Quaternion();
// 尾巴网格：28 段 14 边，挂在 K.scene 上（世界坐标驱动）。
// capStart=false 表示根部不封口——它插在身体里，封口也看不见。
  // 白边粗细随 S1 变化。
  const tail = K.limb(K.scene, {
    segments: 28,
    radial: 14,
    fill: fur.tail,
    outline: rimMat,
    edge: () => 0.022 * S1,
    capStart: false
  });
  const root = V(0, 0, 0);
  const world = V(0, 0, 0);
  const target = V(0, 0, 0);
  const TAIL_EDGE = 0.034;
// 两只前臂。每只包含：
//   limb  手臂管体（K.limb）+ 一层 halo（额外的白边壳，画在身体外面）；
//   paw   爪垫网格；rim 爪垫白边；halo 爪垫的白边壳；
//   shoulderLocal 肩膀在身体局部坐标里的位置（随体型缩放）；
//   shoulder/c1/c2/hand 四个世界坐标点（贝塞尔控制点）。
  // 手臂挂在 K.scene 上，位置每帧由 applyLook() 用世界坐标算。
  const arms = [-1, 1].map(s => {
    const line = {
      outer: false
    };
    const limb = K.limb(K.scene, {
      segments: 24,
      radial: 18,
      fill: fur.arms[s < 0 ? 0 : 1],
      outline: armRimMat,
      order: 20,
      edge: t => (line.outer ? 0.022 : mix(-0.03, 0.012, smooth(0.14, 0.42, t))) * qLie,
      halo: {
        material: rimMat,
        edge: () => TAIL_EDGE * S1,
        order: -1
      }
    });
    limb.line = line;
    const {
      paw,
      rim
    } = setJoints(K.scene, 20);
    const halo = new THREE.Mesh(pawGeo, rimMat);
    halo.renderOrder = -1;
    K.scene.add(halo);
    return {
      s,
      limb,
      paw,
      rim,
      halo,
      shoulderLocal: V(s * 0.27, 0.94, 0.22),
      shoulder: V(0, 0, 0),
      c1: V(0, 0, 0),
      c2: V(0, 0, 0),
      hand: V(0, 0, 0)
    };
  });
// 手臂计算用的临时量：dirB 是爪子的指向，aimQ 是爪子朝向四元数，
  // edgeOut 是碰撞回退后的触点，其余是 IK 中间结果。
  const dirB = V(0, 0, 0);
  const tmp = V(0, 0, 0);
  const aimQ = new THREE.Quaternion();
// 手臂形状参数：
//   armW(t)   沿手臂长度的粗细（肩部 0.135 → 腕部 0.092，末端再加 0.014 做掌根）；
//   ARM_R     上臂等效长度，chainFresh 前臂等效长度，两者用于余弦定理；
//   PAW_H     爪心到身体表面的最大允许推入深度；
  //   PAW_H_SCALE 爪子的纵向厚度。
  const PAW_H_SCALE = 0.085;
  const armW = t => mix(0.135, 0.092, smooth(0, 0.72, t)) + smooth(0.8, 1, t) * 0.014;
  const ARM_R = 0.44;
  const chainFresh = 0.5;
  const PAW_H = 0.36;
  const edgeOut = V(0, 0, 0);
  const dirAB = V(0, 0, 0);
  const liftDir = V(0, 0, 0);
  const mid = V(0, 0, 0);
// 躺卧时让手臂「贴住地面」的修正。
// 思路：肩与爪之间的距离若超过两段长度之和的 96%，就把爪子往肩的方向推回来；
// 然后用余弦定理解出肘部相对 AB 的偏移量 off，得到触点。
// 若触点低于地面（floor+0.08），把抬升方向改成「朝上且垂直于 AB」，
  // 保证手臂压在桌面上而不是穿进去。
  function endInPaw(arm, b, d, r, edge) {
    const best = ARM_R + chainFresh;
    let dist = b.distanceTo(d);
    dirAB.subVectors(d, b).normalize();
    if (dist > best * 0.96) {
      b.addScaledVector(dirAB, Math.min(PAW_H, dist - best * 0.96) * r);
      dist = b.distanceTo(d);
    }
    dist = Math.min(dist, best * 0.999);
    const along = (ARM_R * ARM_R - chainFresh * chainFresh + dist * dist) / (dist * 2);
    const off = Math.sqrt(Math.max(0, ARM_R * ARM_R - along * along));
    mid.copy(b).addScaledVector(dirAB, along);
    liftDir.set(arm.s * 0.55, -1, -0.3);
    liftDir.addScaledVector(dirAB, -liftDir.dot(dirAB)).normalize();
    edge.copy(mid).addScaledVector(liftDir, off);
    const floorY = (lying.floor ? lying.floor(edge.x, edge.z) : 0) + 0.08;
    if (edge.y < floorY) {
      liftDir.subVectors(edge, mid);
      liftDir.y += floorY - edge.y;
      liftDir.addScaledVector(dirAB, -liftDir.dot(dirAB));
      if (liftDir.lengthSq() > 1e-8) {
        edge.copy(mid).addScaledVector(liftDir.normalize(), off);
      }
    }
    return edge;
  }
// 24 个半球采样方向（黄金角螺旋，分布均匀），用于判断爪心是否落在身体椭球外。
  // 只取上半球（z>0），因为手臂只会从上方/侧面靠近身体。
  const capDirs = [];
  for (let i = 0; i < 24; i++) {
    const z = (i + 0.5) / 24;
    const r = Math.sqrt(1 - z * z);
    const a = i * 2.39996;
    capDirs.push(V(r * Math.cos(a), r * Math.sin(a), z));
  }
// 碰撞检测的临时量：basis 把「指向」转到爪子的局部坐标系，invQ 是爪子四元数的逆。
  // HANG_MAX=0.14 是爪子沿指向方向最多能「吊」多远（用于把手臂撑离身体）。
  const basis = new THREE.Quaternion();
  const invQ = new THREE.Quaternion();
  const local = V(0, 0, 0);
  const AXIS_Z = V(0, 0, 1);
  const HANG_MAX = 0.14;
// 检测爪心（含半径 aim~aim+aimLen 的两层球）有多少个采样点落在身体椭球内部。
// 返回越界点数：0 表示完全没穿模，数字越大穿得越深。
  // 注意 y<0 时按 (ny/0.45)² 计算——因为爪子下半部被压扁了，判定也要跟着压。
  function updateArm(arm, pawPos, hang, elbow, aim, aimLen) {
    let a = 0;
    for (const [len, pad] of [[aim, 0], [aim + aimLen, 0.013]]) {
      for (const d of capDirs) {
        local.copy(d).applyQuaternion(basis).multiplyScalar(len).addScaledVector(hang, -elbow).add(pawPos).sub(arm.position).applyQuaternion(invQ);
        const nz = local.z / (arm.scale.z + pad);
        const ny = local.y / (arm.scale.y + pad);
        const nx = local.x / (arm.scale.x + pad) / (1 + nz * 0.12);
        if (nx * nx + nz * nz + (ny < 0 ? (ny / 0.45) ** 2 : 0) > 1) {
          a++;
        }
      }
    }
    return a;
  }
// 找出「不穿模的最小吊起量」：
// 从 0 到 HANG_MAX 以 0.02 为步长试，遇到第一个不穿模的值就用二分法细化 6 次；
// 全都穿模时退而求其次，取穿模最少的那个值。
  // 结果用于把爪心沿指向方向回退，让手臂看起来是「撑」在身体外的。
  function findHang(time, sway, sleep, aim, aimLen) {
    basis.setFromUnitVectors(AXIS_Z, sleep);
    invQ.copy(time.paw.quaternion).invert();
    let want = 0;
    let g = Infinity;
    for (let i = 0; i <= HANG_MAX + 0.000001; i += 0.02) {
      const w = updateArm(time.paw, sway, sleep, i, aim, aimLen);
      if (w === 0) {
        let lo = Math.max(0, i - 0.02);
        let hi = i;
        if (i > 0) {
          for (let i = 0; i < 6; i++) {
            const midHang = (lo + hi) / 2;
            if (updateArm(time.paw, sway, sleep, midHang, aim, aimLen) === 0) {
              hi = midHang;
            } else {
              lo = midHang;
            }
          }
        }
        return hi;
      }
      if (w < g) {
        g = w;
        want = i;
      }
    }
    return want;
  }
// 摆放一条手臂（每帧调用两次，左右各一次）。
// 输入：手的世界坐标 hand、吊起量 hang、可选的注视目标 aim、躺卧信息 lie。
// 流程：
//   1) 由肩到爪的距离算「手套感」（越近越弯）与「注视感」（越远越直）；
//   2) 估算两个贝塞尔控制点 c1/c2，让手臂呈自然的 S 形；
//   3) 躺卧时用 endInPaw 把肘/腕拉向贴地点；
//   4) 设置爪子的位置/缩放/朝向（躺卧时朝向脚趾方向）；
//   5) 同步白边与 halo 的变换与可见性；
  //   6) findHang 求吊起量，把腕点回退，再用三次贝塞尔驱动管体。
  function applyLook(o, hand, hang = 0, aim = null, lie = null) {
    attach(o.shoulderLocal, o.shoulder);
    o.hand.copy(hand);
    const c = o.shoulder;
    const striped = o.hand;
    const solid = c.distanceTo(striped);
    const glove = K.clamp(1.4 - solid / 0.9, 0.25, 1);
    const eye = K.smooth(0.7, 1.3, solid);
    o.c1.set(c.x + o.s * 0.1 * glove + (striped.x - c.x) * mix(0.15, 0.4, eye), c.y - solid * mix(0.32, 0.2, eye), c.z + 0.06 + (striped.z - c.z) * 0.25);
    o.c2.set(striped.x - (striped.x - c.x) * 0.12, striped.y + solid * 0.3, striped.z - (striped.z - c.z) * 0.18);
    const {
      c1,
      c2
    } = o;
    const lieK = lieAt(o.shoulderLocal.y);
    jointAt(o.limb, lieK > 0.5, armRimMat, 19);
    if (lieK > 0) {
      const end = endInPaw(o, c, striped, lieK, edgeOut);
      if (aim && aim.k > 0) {
        end.lerp(aim.at, aim.k);
      }
      c1.lerp(tmp.subVectors(end, c).multiplyScalar(4 / 3).add(c), lieK);
      c2.lerp(tmp.subVectors(end, striped).multiplyScalar(4 / 3).add(striped), lieK);
    }
    const lieAimK = lie ? lie.k * (1 - lieK) : 0;
    if (lieAimK > 0) {
      c1.z += lieAimK * 0.14;
      c2.lerp(tmp.copy(lie.toes).normalize().multiplyScalar(solid * -0.32).add(striped), lieAimK);
    }
    const yaw = Math.atan2(striped.x - c2.x, striped.z - c2.z);
    o.paw.position.copy(striped);
    o.paw.scale.set(0.135, PAW_H_SCALE, 0.13);
    o.paw.rotation.set(0, yaw, 0);
    if (lieAimK > 0) {
      o.paw.quaternion.slerp(setLid(lie.toes, aimQ, lie.top), lieAimK);
    }
    if (lieK > 0) {
      dirB.subVectors(striped, c2).normalize();
      if (aim) {
        dirB.multiplyScalar(0.5).add(tmp.set(0, -1, 0.6).multiplyScalar(hang));
      } else {
        dirB.z += hang * 0.9;
      }
      o.paw.quaternion.slerp(setLid(dirB, aimQ), lieK);
      dirB.normalize();
      let lift = 0.08;
      if (lie && lie.k > 0) {
        o.paw.quaternion.slerp(setLid(lie.toes, aimQ, lie.top), lie.k * lieK);
        dirB.lerp(lie.toes, lie.k).normalize();
        lift = mix(0.08, 0.12, lie.k);
        o.paw.position.addScaledVector(tmp.subVectors(K.camera.position, striped).normalize(), lie.k * 0.05 * lieK);
      }
      o.paw.position.addScaledVector(dirB, lift * lieK);
    }
    o.rim.position.copy(o.paw.position);
    o.rim.quaternion.copy(o.paw.quaternion);
    o.rim.scale.copy(o.paw.scale).addScalar(0.013 * qLie);
    o.rim.visible = qLie > 0.001;
    o.halo.position.copy(o.paw.position);
    o.halo.quaternion.copy(o.paw.quaternion);
    o.halo.scale.copy(o.paw.scale).addScalar(TAIL_EDGE * S1 + 0.001);
    for (const e of [o.halo, ...o.limb.halo]) {
      e.visible = !o.limb.line.outer && S1 > 0.001;
    }
    for (const e of o.limb.rims) {
      e.visible = qLie > 0.001;
    }
    const armW2 = lieK > 0 && hang > 0 ? t => armW(t) * (1 - hang * 0.18 * lieK * smooth(0.2, 0.6, t)) : armW;
    const dirC = dirB.subVectors(striped, c2).normalize();
    const hangLen = findHang(o, striped, dirC, armW2(1), o.limb.line.outer ? 0.022 : 0.012);
    const tip = edgeOut.copy(striped).addScaledVector(dirC, -hangLen);
    c2.addScaledVector(dirC, -hangLen);
    o.limb.update((t, out) => {
      const ik = 1 - t;
      return out.set(ik * ik * ik * c.x + ik * 3 * ik * t * c1.x + ik * 3 * t * t * c2.x + t * t * t * tip.x, ik * ik * ik * c.y + ik * 3 * ik * t * c1.y + ik * 3 * t * t * c2.y + t * t * t * tip.y, ik * ik * ik * c.z + ik * 3 * ik * t * c1.z + ik * 3 * t * t * c2.z + t * t * t * tip.z);
    }, armW2);
  }
  // 尾巴伸向某点（例如去够鼠标）时的 5 点引导路径，从尾巴根绕到目标上方。
  const reachPath = [V(), V(), V(), V(), V()];
// 填充这条引导路径。参数 tailRoot 是尾巴根当前位置，tip 是要够到的点。
  // 路径刻意从「右侧上方」绕过去，避免尾巴直接穿过身体。
  function reachTail(tailRoot, tip) {
    reachPath[0].set(tailRoot.x + 0.36, 0.3, tailRoot.z + 0.14);
    reachPath[1].set(tip.x + 0.34, 0.31, mix(tailRoot.z, tip.z, 0.55));
    reachPath[2].set(tip.x + 0.24, 0.33, tip.z - 0.06);
    reachPath[3].set(tip.x + 0.11, mix(0.33, tip.y + 0.02, 0.5), tip.z + 0.02);
    reachPath[4].copy(tip);
  }
// 每帧更新尾巴。参数：
//   kind     时间相位（behavior.js 传累计时间，用于摇摆的周期性）；
//   time     摇摆强度；sleep 睡觉程度；thump 捶桌程度；lift/lash 捶桌的抬升与甩动；
//   reach/reachTip 伸向某点；lie 躺卧程度；wrap 盘起来程度；dt 帧间隔。
// 流程：
//   1) 在坐/睡/捶三套目标形状之间插值，叠加躺卧与伸出的修正；
//   2) 把每个点从身体局部坐标搬到世界坐标（attach + 平滑过渡）；
//   3) 沿曲线按弧长重采样 13 个点，逐段施加扭转（swing 绕自身、lash 绕侧向）；
//   4) 用阻尼跟随逼近目标（每段刚度不同，越靠根部越硬），并强制段长与最低高度；
  //   5) 写回 tailCurve 并驱动管体，半径沿长度收细。
  function updateTail(kind, time, sleep, thump = 0, lift = 0, lash = 0, reach = 0, reachTip = null, lie = 0, wrap = 0, dt = 1 / 60) {
    body.updateMatrixWorld();
    const wearsScarf = tailWant.points;
    for (let i = 0; i < tailPts.length; i++) {
      const u = i / (tailPts.length - 1);
      const p = wearsScarf[i].lerpVectors(tailPts[i], tailSleep[i], Math.max(sleep, wrap));
      if (lie > 0 && i === 0) {
        p.lerp(TAIL_ROOT_LIE, lie);
      }
      if (thump > 0) {
        target.copy(tailThump[i]);
        target.y += lift * 1.05 * u ** 1.4;
        target.x -= lift * 0.22 * u ** 2;
        target.z += lash * 0.35 * u ** 1.5;
        p.lerp(target, thump);
      }
      attach(p, root);
      world.copy(p).add(HOME).addScaledVector(body.position, 0.3).addScaledVector(HOME, -0.3);
      p.lerpVectors(root, world, K.smooth(0.1, 0.7, u) * (1 - lie));
      if (lie > 0 && i > 0 && lying.tail) {
        target.copy(lying.tail[i - 1]).add(body.position);
        p.lerp(target, lie * (i === 1 ? 0.6 : 1));
      }
    }
    if (reach > 0 && reachTip) {
      reachTail(wearsScarf[0], reachTip);
      for (let i = 1; i < wearsScarf.length; i++) {
        wearsScarf[i].lerp(reachPath[i - 1], reach * (i === 1 ? 0.6 : 1));
      }
    }
    tailWant.updateArcLengths();
    const goal = tailGoal;
    const swing = time * (1 - lie * 0.45);
    const lashK = swing + lie * 0.6 * (1 - sleep);
    tailWant.getPointAt(0, goal[0]);
    twist.identity();
    for (let i = 1; i <= TAIL_SEG; i++) {
      const u = i / TAIL_SEG;
      tailWant.getPointAt((i - 1) / TAIL_SEG, tmpA);
      tailWant.getPointAt(u, tmpB);
      dir.subVectors(tmpB, tmpA).normalize();
      twist.premultiply(turn.setFromAxisAngle(TAIL_N, swing * 0.05 * (1 - lie * 0.6) * Math.sin(kind * 1.6 - i * 0.45)));
      side.crossVectors(dir, TAIL_N);
      if (side.lengthSq() < 0.0001) {
        side.set(0, 0, 1);
      }
      twist.premultiply(turn.setFromAxisAngle(side.normalize(), lashK * 0.06 * u * u * Math.sin(kind * 1.3 - i * 0.6)));
      goal[i].copy(goal[i - 1]).addScaledVector(dir.applyQuaternion(twist), segLen);
    }
    if (tailSnap || dt > 0.25 || tailNow[0].distanceToSquared(goal[0]) > 0.04) {
      tailNow.forEach((p, i) => {
        p.copy(goal[i]);
        tailPrev[i].copy(goal[i]);
      });
      tailSnap = false;
    } else {
      const steps = Math.min(dt * 60, 3);
      const decay = Math.pow(0.86, steps);
      tailNow[0].copy(goal[0]);
      for (let i = 1; i <= TAIL_SEG; i++) {
        const p = tailNow[i];
        tmpA.subVectors(p, tailPrev[i]).multiplyScalar(decay);
        tailPrev[i].copy(p);
        p.add(tmpA).lerp(goal[i], 1 - Math.pow(1 - mix(0.5, 0.17, i / TAIL_SEG), steps));
        p.sub(tailNow[i - 1]).setLength(segLen).add(tailNow[i - 1]);
        if (p.y < 0.05) {
          p.y = 0.05;
        }
      }
    }
    const pts = tailCurve.points;
    for (let i = 0; i <= TAIL_SEG; i++) {
      pts[i].copy(tailNow[i]);
      if (reach > 0) {
        pts[i].lerp(tailWant.getPointAt(i / TAIL_SEG, tmpA), reach);
      }
    }
    tail.update((t, out) => tailCurve.getPoint(t, out), u => (mix(0.085, 0.068, u) + K.smooth(0.8, 1, u) * 0.014) * sampleAt.tail);
    for (const rim of tail.rims) {
      rim.visible = S1 > 0.001;
    }
  }
// 眼睛高光的三种样式：none 无、classic 两点、sparkle 三点。
  // 每个点 [x, y, 半径]，x 会乘左右侧的符号做镜像。
  const SHINES = {
    none: [],
    classic: [[0.04, 0.05, 0.03], [-0.035, -0.045, 0.014]],
    sparkle: [[0.035, 0.045, 0.042], [-0.04, -0.045, 0.02], [0.06, -0.03, 0.011]]
  };
  // 可选项圈颜色表。键名同时用于设置界面与 setLook 校验。
  const COLLARS = {
    red: '#d9483b',
    blue: '#4f8fd8',
    pink: '#ee8fb4',
    green: '#5fae6a'
  };
  // 当前毛色的运行时缓存（目前只缓存脸颊颜色，供其它模块读取）。
  const coat = {
    cheek: 0
  };
// 外观配置的默认值。这些键与 custom.html / settings.html 的表单一一对应，
// 由 behavior.js 读设置后通过 K.cat.setLook() 覆盖。
  // 注意：改这里等于改默认外观，新增键要同步 custom.js 的 SCHEMA。
  const look = {
    style: '2d',
    coat: 'black',
    outline: 1,
    armOutline: 1,
    pattern: 'auto',
    eye: 'auto',
    shine: 'classic',
    blush: false,
    whiskers: true,
    collar: 'none',
    softPoints: true,
    cable: true,
    board: 'cream',
    opacity: 1,
    gloves: 'auto',
    custom: null,
    boardCustom: null
  };
  // 手套（爪垫）配色。auto 表示跟随毛色（setLook 里 GLOVES[look.gloves] || c）。
  const GLOVES = {
    white: {
      paw: '#f7f6f0',
      toe: '#b9b7ae'
    },
    black: {
      paw: '#1d1d1c',
      toe: '#4a4a46'
    },
    pink: {
      paw: '#f7c9d3',
      toe: '#d998a7'
    }
  };
  // 记录头部初始高度，setShape 里按头围变化重新计算位置时要用它做基准。
  const HEAD_Y = head.position.y;
// 应用体型：把 sampleAt 覆盖成新值，然后同步所有与尺寸相关的量——
// 头的缩放与高度、身体的横向/纵深缩放、白边的放大补偿、下巴描边宽度、
// 肩膀位置、后腿位置、耳朵几何（按 0.05 量化以复用缓存），
  // 最后重建顶点与头部位置。
  function setShape(shape) {
    Object.assign(sampleAt, tS, shape);
    const girth = sampleAt.girth;
    head.scale.setScalar(sampleAt.head);
    head.position.y = HEAD_Y + R.y * 0.8 * (sampleAt.head - 1);
    bodyMesh.userData.size.set(girth, 1, girth * 0.82);
    bodyRim.userData.size.set(girth + 0.045 * S1, 1 + 0.018 * S1, girth * 0.82 + 0.04 * S1);
    bodyRim.visible = S1 > 0.001;
    headRim.scale.set(R.x + 0.024 * S1, R.y + 0.024 * S1, R.z + 0.02 * S1);
    headRim.visible = S1 > 0.001;
    capZ.uniforms.uWidth.value = 0.05 * S1;
    chinLine.visible = look.style !== '3d' && S1 > 0.001;
    for (const arm of arms) {
      arm.shoulderLocal.x = arm.s * 0.27 * girth;
    }
    hind.forEach((paw, pawIdx) => {
      paw.userData.home.x = (pawIdx ? 1 : -1) * 0.44 * girth;
    });
    for (const ear of ears) {
      applyEarGeo(ear, Math.round(sampleAt.ears * 20) / 20);
    }
    frameAt();
    placeHead();
  }
// 应用整套外观。这是外部最常调用的入口（设置页每次改动都会调）。
// 顺序很重要：先定配色与条纹 → 再设体型 → 再设键盘/鼠标主题 →
// 再刷各部位颜色 → 最后刷帽子与项圈。
// 几个细节：
//   outline/armOutline 用 K.clamp 夹到 [0,2]，NaN 时回退 1（滑杆可能传空）；
//   eye==='odd' 时左右眼分别取 blue 与 gold，做出异色瞳；
  //   自定义配色时虹膜颜色来自 custom.eyeL/eyeR。
  function setLook(next) {
    Object.assign(look, next);
    const custom = look.coat === 'custom' ? CUSTOM_DERIVE(CUSTOM_SANITIZE(look.custom)) : null;
    const c = custom || COATS[look.coat] || COATS.black;
    const striped = c.tabby && (look.pattern === 'tabby' || look.pattern === 'auto' && c.striped);
    const is3d = look.style === '3d';
    S1 = K.clamp(Number(look.outline), 0, 2);
    if (!Number.isFinite(S1)) S1 = 1;
    qLie = K.clamp(Number(look.armOutline), 0, 2);
    if (!Number.isFinite(qLie)) qLie = 1;
    coat.cheek = c.cheek || 0;
    K.setFur({
      ...c,
      dark: c.tabby || c.fur,
      stripes: striped ? 1 : 0,
      softPoints: look.softPoints ? 1 : 0,
      shade: is3d ? c.shade : 0
    });
    setShape(custom ? custom.shape : {
      ears: c.ears || 1
    });
    const boardCustom = look.board === 'custom' ? BOARD_DERIVE(BOARD_SANITIZE(look.boardCustom)) : null;
    K.keyboard.setTheme(look.board, boardCustom);
    K.mouseProp.setStyle(look.style);
    K.mouseProp.setCable(look.cable !== false);
    buildSpine(look);
    chinLine.visible = !is3d && S1 > 0.001;
    capZ.uniforms.uWidth.value = 0.05 * S1;
    capZ.uniforms.uColor.value.set(c.ink || c.arm);
    rimMat.color.set(c.rim);
    armRimMat.color.set(c.arm);
    const gloves = GLOVES[look.gloves] || c;
    pawMat.color.set(gloves.paw);
    padMat.color.set(c.pad || '#f19aa6');
    toeMat.color.set(gloves.toe);
    whiskerMat.color.set(c.whisker);
    noseMat.color.set(c.nose || c.fur);
    mouthMat.color.set(c.mouth || c.fur);
    face.visible = !!c.nose;
    const eye = look.eye === 'auto' ? c.eye : look.eye;
    const customEye = custom && look.eye === 'auto';
    eyeMats[0].color.set(customEye ? custom.eyeL : EYES[eye === 'odd' ? 'blue' : eye] || EYES.gold);
    eyeMats[1].color.set(customEye ? custom.eyeR : EYES[eye === 'odd' ? 'gold' : eye] || EYES.gold);
    lidMat.color.set(c.lid || eyeMats[0].color);
    for (const e of eyes) {
      const dots = SHINES[look.shine] || SHINES.classic;
      e.shine.children.forEach((d, i) => {
        d.visible = i < dots.length;
        if (d.visible) {
          d.position.set(e.s * dots[i][0], dots[i][1], 0.004);
          d.scale.set(dots[i][2], dots[i][2], 1);
        }
      });
    }
    for (const w of whiskers) {
      w.visible = look.whiskers;
    }
    if (look.collar in COLLARS) {
      collarMat.color.set(COLLARS[look.collar]);
    }
    setOutfit(outfit.kind);
  }
// 切换装扮（圣诞/万圣/生日/春节）。
// 春节穿围巾时自动隐藏项圈（两者会打架）；
  // 帽子按名字匹配 visible；最后调 makePaw() 让项圈重新贴合身体。
  function setOutfit(kind) {
    outfit.kind = kind;
    for (const [k, hat] of Object.entries(hats)) {
      hat.visible = k === kind;
    }
    const wearsScarf = kind === 'cny';
    const wearsCollar = look.collar in COLLARS && !wearsScarf;
    scarf.visible = wearsScarf;
    for (const part of collarParts) {
      part.visible = wearsCollar;
    }
    collar.visible = wearsScarf || wearsCollar;
    makePaw();
  }
  // 脖子在身体局部坐标里的位置（headPivot 的初始位置），placeHead 用它定位头部挂点。
  const NECK = headPivot.position.clone();
// 每帧把头挂点贴到弯曲后的身体上，并按躺卧状态调整白边的绘制顺序：
  // 躺着时头在身体前方，白边必须画在身体之后（0.5），否则会被身体盖住。
  function placeHead() {
    placeCollar(NECK.x, NECK.y, NECK.z, headPivot.position);
    headRim.renderOrder = lying.amount > 0.5 ? 0.5 : -1;
  }
// 对外接口。注意导出名与内部函数名存在错位（例如内部 setYawn 是眼皮弧，
// 导出成 setLid；内部 capOutside 是打哈欠，导出成 setYawn），
// 这是历史命名，调用方（behavior.js）依赖导出名，不要随意对调。
// 各键用途：
//   bendBody/frameAt/attach/placeHead  几何与坐标查询；
//   lying/lieAt                        躺卧状态与权重；
//   updateArm/updateTail/turnEar       姿态更新；
//   setLook/setHoverOptions/setHover   外观与悬停淡出；
//   setYawn/setLick/kickHind/setLid    表情与后腿；
//   setOutfit/outfit/swingScarf        装扮；
  //   petMeshes/dragMeshes               鼠标命中与拖拽用的网格列表。
  K.cat = {
    body,
    home: HOME,
    headPivot,
    head,
    ears,
    eyes,
    whiskers,
    hind,
    arms,
    blushMat,
    bend,
    bendBody: frameAt,
    attach,
    placeHead,
    placeCollar: makePaw,
    lying,
    frameAt: outlineOutside,
    lieAt,
    NECK_S: NECK.y,
    tailTip: out => tailCurve.getPoint(1, out),
    tailPoints: tailCurve.points,
    petMeshes: [headMesh, ...ears.map(e => e.mesh)],
    dragMeshes: [bodyMesh, tail.body, ...arms.flatMap(a => [a.limb.body, a.paw]), ...hind],
    updateArm: applyLook,
    updateTail,
    turnEar,
    setLook,
    setHoverOptions: buildSpine,
    setHover: place,
    look,
    coat,
    shape: sampleAt,
    setYawn: capOutside,
    setLick: lyingElbow,
    kickHind: setLick,
    setOutfit,
    outfit,
    setLid: setYawn,
    swingScarf,
    radiusAt: armE
  };
  // 用空对象跑一次，把默认外观应用到所有材质与几何上（相当于初始化）。
  setLook({});
})();