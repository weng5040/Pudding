// ============================================================================
// 核心（core）—— 场景、相机、材质与几何体工具，其它所有模块都往 K 上挂东西
// ============================================================================
//
// 【模块职责】
// 这是整个前端的基础设施层，按加载顺序第一个执行（除 tuning 之外）。它做四件事：
//   1. 建立全局命名空间 K —— 所有模块通过往 K 上挂属性来互相通信，不用 import；
//   2. 创建 WebGL 渲染器、场景、相机，并按「539×458 参考画框」建立取景系统；
//   3. 提供数学小工具（V/clamp/mix/smooth/approach）与阻尼弹簧 Spring；
//   4. 提供画布纹理生成器（键帽、特效贴纸、对话气泡、徽章）与管状几何体
//      （TaperTube，尾巴/腿/胡须都是它拉出来的）。
//
// 【坐标系与取景（理解其它模块的前提）】
// 场景是在一个固定的 539×458 画框里构图的（对应参考网页的 canvas 尺寸，CSS px）。
//   ANCHOR —— 键盘中心在场景中的世界坐标，也是相机注视点；
//   AIM    —— 该点要落在画框上的哪个像素位置；
//   ELEV   —— 相机从水平面之上多少度俯视；
//   FOV/DIST —— 透视相机的视场角与到注视点的距离（窄镜头，减少透视畸变）。
// 相机位置由 ANCHOR + ELEV + DIST 三角算出，见下面 camera.position.set 一行。
//
// 应用窗口通常只显示画框的一部分（CROP），由 camera.setViewOffset 实现 ——
// 这不是缩放，而是「从大画布里取一块」，所以透视关系保持不变。
// 调试参数（都从 URL 查询串读取，只在开发时用）：
//   ?dev        打开调试指针
//   ?nopointer  打开 dev 但不显示指针
//   ?bg=RRGGBB  给页面背景上色（否则透明，露出桌面）
//   ?crop=x,y,w,h  取画框的任意区域，用于特写检查
//   ?full       显示整个画框
//   ?cam=FOV,ELEV,DIST  自定义相机
// ============================================================================

'use strict';

// 全局命名空间。所有模块共享它：core 定义 K，后续文件往 K 上挂自己的东西。
const K = {};

(() => {
  // -------------------------------------------------------------------------
  // 数学小工具
  // -------------------------------------------------------------------------
  // V：构造 THREE.Vector3 的简写，全文高频使用。
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  // clamp：把 v 夹在 [a, b] 之间。注意参数顺序是 (值, 下界, 上界)。
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // mix：线性插值，t=0 得 a、t=1 得 b。
  const mix = (a, b, t) => a + (b - a) * t;
  // smooth：平滑阶跃（smoothstep）。a→b 之间用 3t²-2t³ 过渡，两端导数为 0，
  // 所以动画经过区间边界时不会有突兀的折角。x<=a 返回 0，x>=b 返回 1。
  const smooth = (a, b, x) => {
    const t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - t * 2);
  };
  // approach：指数趋近系数。给定速率 rate 与时间步长 dt，返回本帧应当
  // 「走完剩余距离的百分之几」。用于与帧率无关的平滑跟随：
  //   value += (target - value) * approach(rate, dt)
  const approach = (rate, dt) => 1 - Math.exp(-rate * dt);
  Object.assign(K, {
    V,
    clamp,
    mix,
    smooth,
    approach
  });

  // -------------------------------------------------------------------------
  // 阻尼弹簧 Spring
  // -------------------------------------------------------------------------
  // 姿态动画的主力工具。相比线性插值，弹簧有惯性，会「过冲一点点再回弹」，
  // 视觉上就是「有重量感」。所有身体部位的位置/旋转都用它跟随目标值。
  //
  // 参数：
  //   x       初始值。传数字 → 标量模式；传 Vector3 → 三维向量模式（会克隆）
  //   hz      固有频率（Hz）。越大跟随越快、越硬
  //   damping 阻尼比。<1 会过冲振荡（0.7 是常用值），=1 临界阻尼不过冲，
  //           >1 过阻尼拖沓
  //
  // 物理模型是标准弹簧振子：
  //   加速度 = w² × (目标 - 当前位置) - 2×damping×w × 速度
  // 其中 w = 2π×hz 是角频率。第一项把物体拉向目标，第二项是阻尼（消耗速度）。
  class Spring {
    constructor(x = 0, hz = 2, damping = 0.7) {
      // 用 typeof 判断模式：数字 vs 对象。vector 标记贯穿整个类。
      this.vector = typeof x === 'object';
      this.x = this.vector ? x.clone() : x;               // 当前位置
      this.v = this.vector ? V(0, 0, 0) : 0;              // 当前速度
      this.hz = hz;
      this.damping = damping;
    }

    /**
     * 推进一步，返回新位置。
     *
     * @param {number|THREE.Vector3} target 目标值
     * @param {number} dt 距上一帧的秒数
     * @returns {number|THREE.Vector3} 推进后的位置（this.x 原地更新）
     *
     * 关键点：这里做子步进（sub-stepping）。显式欧拉积分在大 dt 下会发散，
     * 所以按 240Hz 把一帧切成 n 个子步，每个子步用 h = dt/n。
     * 这样即使掉帧到 20fps，弹簧也不会炸掉 —— 只是精度略降。
     */
    step(target, dt) {
      const w = Math.PI * 2 * this.hz;
      const n = Math.max(1, Math.ceil(dt * 240));   // 子步数，至少 1
      const h = dt / n;                             // 子步时长
      for (let i = 0; i < n; i++) {
        if (this.vector) {
          // 三个分量各自独立积分
          for (const c of ['x', 'y', 'z']) {
            this.v[c] += (w * w * (target[c] - this.x[c]) - this.damping * 2 * w * this.v[c]) * h;
            this.x[c] += this.v[c] * h;
          }
        } else {
          this.v += (w * w * (target - this.x) - this.damping * 2 * w * this.v) * h;
          this.x += this.v * h;
        }
      }
      return this.x;
    }

    /**
     * 给弹簧一个瞬时速度冲击，用于「被撞了一下」的弹跳。
     * 例如猫被点击时头部后仰，就是给头部弹簧一个 kick。
     *
     * @param {number|THREE.Vector3} v 速度增量
     */
    kick(v) {
      if (this.vector) {
        this.v.add(v);
      } else {
        this.v += v;
      }
    }

    /**
     * 硬设当前位置并把速度清零 —— 用于瞬移（如重新布局、切换姿态时避免弹簧拖尾）。
     *
     * @param {number|THREE.Vector3} x 新的位置
     */
    set(x) {
      if (this.vector) {
        this.x.copy(x);
        this.v.set(0, 0, 0);
      } else {
        this.x = x;
        this.v = 0;
      }
    }
  }
  K.Spring = Spring;

  // -------------------------------------------------------------------------
  // 调试参数
  // -------------------------------------------------------------------------
  const params = new URLSearchParams(location.search);
  K.dev = params.has('dev');                                   // 显示调试信息与指针
  K.devPointer = K.dev && !params.has('nopointer');            // dev 下是否画指针

  // -------------------------------------------------------------------------
  // 渲染器
  // -------------------------------------------------------------------------
  // 参数说明：
  //   antialias          开抗锯齿。猫是矢量风格的平涂图形，边缘必须干净
  //   alpha              画布透明，露出桌面壁纸
  //   premultipliedAlpha 预乘 alpha，与窗口合成器配合更自然，避免边缘发黑
  //   （stencil 与 powerPreference 是 F026 加的性能优化，本构建已回退，见下方 BASELINE 注释）
  // PUDDING-FORK[F026] 宿主通过初始化脚本下发 window.__PUDDING_RENDERER：
  //   lowPower —— 用 stencil:false + powerPreference:'low-power'（常驻桌面小挂件不该唤醒独显）
  //   dprCap   —— 像素比上限（0 表示不设上限）
  // 默认两项都开。设环境变量 PUDDING_RENDERER=plain 可退回上游默认渲染器做 A/B 对比。
  const renderCfg = window.__PUDDING_RENDERER || {};
  const useF026 = renderCfg.lowPower !== false;
  const dprCap = typeof renderCfg.dprCap === 'number' ? renderCfg.dprCap : 1.5;
  const renderer = new THREE.WebGLRenderer(useF026 ? {
    antialias: true,
    alpha: true,
    premultipliedAlpha: true,
    stencil: false,
    powerPreference: 'low-power'
  } : {
    antialias: true,
    alpha: true,
    premultipliedAlpha: true
  });
  const dpr = window.devicePixelRatio || 1;
  renderer.setPixelRatio(dprCap > 0 ? Math.min(dprCap, dpr) : dpr);
  renderer.setClearColor(0, 0);   // 透明清屏（不填黑）
  document.body.appendChild(renderer.domElement);

  // -------------------------------------------------------------------------
  // 渲染后端信息（诊断用）
  // -------------------------------------------------------------------------
  // PUDDING-FORK[F035] 记录 WebGL 实际选中的适配器，用来判断 Chromium 有没有在
  // 运行中途把 GPU 加速降级成软件光栅。
  //
  // 背景：日志里出现过渲染进程 CPU 从 ~25% 阶跃到 250–350% 的现象，而 GPU 进程
  // 同期 CPU 归零、drawcall 与三角形数量完全不变。这正是「GPU 进程不干活了，
  // 光栅改由渲染进程的 raster 线程用 CPU 做」的特征。但要坐实这一点，必须直接
  // 读到适配器名字，光看 CPU 分布只能算旁证。
  //
  // UNMASKED_RENDERER_WEBGL 在 Chromium 里不需要用户授权即可读取。正常应当出现
  // 显卡型号，例如 "ANGLE (NVIDIA, NVIDIA GeForce RTX 4070 Ti ...)"；一旦降级
  // 会变成 "ANGLE (Microsoft, Microsoft Basic Render Driver ...)" 或 SwiftShader。
  //
  // 适配器名在降级后可能变化，所以这里不缓存结果，每次上报都重新读一遍。
  const gpu = (() => {
    const gl = renderer.getContext();
    const dbg = gl.getExtension('WEBGL_debug_renderer_info');
    // 上下文丢失后 getParameter 会返回 null 并刷警告，全部兜住。
    const param = (p) => {
      try {
        return gl.getParameter(p);
      } catch (_) {
        return null;
      }
    };
    const unmasked = (key) => (dbg ? param(dbg[key]) : null);
    // 上下文丢失次数：>0 说明驱动重置过，通常紧接着就是降级。
    let lostCount = 0;
    renderer.domElement.addEventListener('webglcontextlost', () => {
      lostCount += 1;
    });
    const now = () => {
      const attrs = (() => {
        try {
          return gl.getContextAttributes() || {};
        } catch (_) {
          return {};
        }
      })();
      return {
        vendor: unmasked('UNMASKED_VENDOR_WEBGL') || param(gl.VENDOR),
        renderer: unmasked('UNMASKED_RENDERER_WEBGL') || param(gl.RENDERER),
        version: param(gl.VERSION),
        lostCount,
        contextLost: (() => {
          try {
            return gl.isContextLost();
          } catch (_) {
            return null;
          }
        })(),
        antialias: !!attrs.antialias,
        powerPreference: attrs.powerPreference || null,
        depth: !!attrs.depth,
        stencil: !!attrs.stencil
      };
    };
    return {
      now,
      initial: now()
    };
  })();
  // ?bg= 给页面背景上色。默认透明，让猫直接浮在桌面上。
  if (params.get('bg')) {
    document.body.style.background = '#' + params.get('bg');
  }

  // -------------------------------------------------------------------------
  // 画框、取景与相机
  // -------------------------------------------------------------------------
  // 参考画框尺寸（CSS px）。所有构图数值都以它为基准，改它等于重做整套构图。
  const FRAME = {
    w: 539,
    h: 458
  };

  // 取景区域 CROP。三种来源，优先级从高到低：
  //   1) ?crop=x,y,w,h 手动指定
  //   2) ?full 显示整幅画框
  //   3) 默认值 { 95, 34, 360, 368 } —— 应用窗口实际显示的那一块
  const crop = params.get('crop') && params.get('crop').split(',').map(Number);
  const CROP = crop ? {
    x: crop[0],
    y: crop[1],
    w: crop[2],
    h: crop[3]
  } : params.has('full') ? {
    x: 0,
    y: 0,
    w: FRAME.w,
    h: FRAME.h
  } : {
    x: 95,
    y: 34,
    w: 360,
    h: 368
  };

  // 相机三参数：视场角（度）、仰角（度）、到注视点的距离。
  const [FOV, ELEV, DIST] = (params.get('cam') || '16,28,15.65').split(',').map(Number);

  // PUDDING-FORK[F022] 镜头对准小猫身体中轴，尾巴不参与画面居中。
  // 原版是 V(0.28, 0.1, 1.0)，右移了 0.1 —— 因为尾巴摆动幅度大，
  // 若按含尾巴的包围盒居中，身体会偏左显得不稳。
  const ANCHOR = V(0.18, 0.1, 1);

  // 构图锚点：ANCHOR 要落在画框上的像素位置 (294, 355)。
  // 也就是「键盘中心应当出现在屏幕的哪个点」。下面 K.resize 里内联使用。
  const scene = new THREE.Scene();
  // 近裁剪面 0.1、远裁剪面 100 —— 场景尺度只有几个单位，这个范围足够且精度好。
  const camera = new THREE.PerspectiveCamera(FOV, FRAME.w / FRAME.h, 0.1, 100);
  // 仰角转弧度，然后用球坐标把相机放到 ANCHOR 正上方偏后的位置：
  //   y 方向加 DIST×sin(仰角)（抬高）
  //   z 方向加 DIST×cos(仰角)（后退）
  // 最后 lookAt(ANCHOR) 让相机始终注视键盘中心。
  const e = ELEV * Math.PI / 180;
  camera.position.set(ANCHOR.x, ANCHOR.y + DIST * Math.sin(e), ANCHOR.z + DIST * Math.cos(e));
  camera.lookAt(ANCHOR);

  Object.assign(K, {
    renderer,
    // PUDDING-FORK[F035] 渲染后端快照，供 frame_summary 上报（见 behavior.js）。
    gpu,
    scene,
    camera,
    FRAME,
    CROP
  });

  /**
   * 窗口尺寸变化时重建取景。
   *
   * setViewOffset 的语义：先把整幅画框（FRAME）铺满渲染目标，然后只取
   * (offsetX, offsetY, CROP.w, CROP.h) 这一块放大到窗口。
   * 因此：
   *   - 画框大小不变 → 构图不变，只是「截取窗口」随窗口尺寸变；
   *   - 偏移量要把 AIM 对齐到画框中心：CROP.x + FRAME.w/2 - AIM.x。
   * 这样猫在屏幕上的位置与窗口大小无关，始终贴在任务栏上方。
   *
   * 注意 setSize 第三个参数 false：不让 three 改 canvas 的 CSS 尺寸，
   * CSS 尺寸由窗口样式控制（canvas 铺满窗口），这里只改绘制缓冲大小。
   */
  K.resize = () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.setViewOffset(FRAME.w, FRAME.h, CROP.x + FRAME.w / 2 - 294, CROP.y + FRAME.h / 2 - 355, CROP.w, CROP.h);
  };
  window.addEventListener('resize', K.resize);
  K.resize();   // 启动时先算一次

  // -------------------------------------------------------------------------
  // 深度偏移：让手臂「长进」身体里
  // -------------------------------------------------------------------------
  // 问题：手臂是一根独立的管子，根部与胸腔相交。若两者在同一深度，
  // 相交处会出现一条硬边（谁在前面取决于绘制顺序，抖动时还会闪烁）。
  //
  // 解法：把手臂顶点的深度往后推（沿视线方向远离眼睛），并且越靠近肩部
  // 推得越多（along 从 0 到 0.22 之间淡出）。这样肩部藏到胸腔后面，
  // 视觉上手臂就像从身体里长出来的。
  //
  // 关键点：只改深度，不改屏幕位置。在视图空间里把点朝眼睛方向缩放，
  // 由于透视除法，屏幕坐标 (x/-z, y/-z) 保持不变，只有 z 变了。
  //
  // 变量：mv 是视图空间坐标，along 沿手臂 0（肩）→1（爪）。
  K.ARM_ROOT_PUSH = 'mv.xyz *= 1.0 + 0.13 * (1.0 - smoothstep(0.0, 0.22, along)) / max(-mv.z, 0.01);';

  /**
   * 给任意 MeshBasicMaterial 注入一段改写视图空间坐标的 GLSL 代码。
   *
   * 实现方式：three 的 onBeforeCompile 钩子在编译前拿到 shader 源码，
   * 这里替换掉 #include <project_vertex>（three 内建的「算屏幕坐标」块），
   * 换成自己的版本：先算出 mv，插入 chunk，再投影。
   * 末尾补一句 vec4 mvPosition = mv; 是因为 three 后续的内建代码（雾、点大小等）
   * 依赖这个变量名。
   *
   * @param {THREE.Material} material 目标材质（原地修改并返回）
   * @param {string} key 程序缓存键。相同 key 的材质复用同一个编译结果，
   *                     所以 key 必须唯一标识「这段 chunk + attributes」的组合
   * @param {string} chunk 要插入的 GLSL 代码
   * @param {string} [attributes] 需要在顶点着色器顶部声明的 attribute
   * @returns {THREE.Material} 同一个 material，便于链式调用
   */
  const depthShift = (material, key, chunk, attributes = '') => {
    material.onBeforeCompile = shader => {
      shader.vertexShader = attributes + shader.vertexShader.replace('#include <project_vertex>', `vec4 mv = modelViewMatrix * vec4(transformed, 1.0);
${chunk}
gl_Position = projectionMatrix * mv;
vec4 mvPosition = mv;`);
    };
    material.customProgramCacheKey = () => key;
    return material;
  };

  // 手臂根部后推的现成封装（供 cat.js 给手臂材质调用）。
  // 额外声明 along 属性，因为 chunk 里用到了它。
  K.withArmRootPush = material => depthShift(material, 'arm-root-push', K.ARM_ROOT_PUSH, "attribute float along;\n");

  /**
   * 让材质「向眼睛靠近」指定距离。
   *
   * 用途：项圈贴在毛皮上，而手臂顶端是圆的、会从项圈前面鼓出来。
   * 把项圈的深度整体前移一点点，它就能盖住手臂，而屏幕上位置不动。
   *
   * @param {THREE.Material} material 目标材质
   * @param {number} amount 靠近的距离（场景单位，通常 0.01 量级）
   * @returns {THREE.Material} 同一个 material
   */
  K.towardEye = (material, amount) => depthShift(material, 'toward-eye-' + amount, `mv.xyz *= 1.0 - ${amount.toFixed(3)} / max(-mv.z, 0.01);`);

  // 纯色材质（正面）。猫身上的平涂色块全部用它。
  K.flat = color => new THREE.MeshBasicMaterial({
    color
  });
  // 纯色材质（背面）。用于「描边外壳」：把同一几何体放大一圈、只画背面，
  // 看起来就是外面套了一层线。这是本项目所有贴纸感轮廓的实现方式。
  K.back = color => new THREE.MeshBasicMaterial({
    color,
    side: THREE.BackSide
  });

  // -------------------------------------------------------------------------
  // TaperTube：半径沿长度变化的管子
  // -------------------------------------------------------------------------
  // 尾巴、四肢、胡须、耳朵都是「一条中心线 + 沿线的半径函数」拉出来的曲面。
  // 每帧原地重建顶点（不做骨骼蒙皮），因为形状变化完全是程序化的、开销很低。
  //
  // 网格结构：
  //   segments+1 圈（沿长度），每圈 radial 个顶点（绕一周）
  //   第 i 圈第 j 个顶点的索引 = i*radial + j
  //   相邻两圈之间用两个三角形连成四边形，索引在构造函数里一次算好
  //
  // 沿长度参数 along = i/segments（0..1），传给着色器用于画尾巴环纹等。
  class TaperTube {
    /**
     * @param {number} segments 沿长度的分段数
     * @param {number} radial 绕一周的顶点数
     * @param {THREE.Material} material 材质
     * @param {number} [renderOrder=0] 渲染顺序。数值小的先画，用于控制描边层次
     */
    constructor(segments, radial, material, renderOrder = 0) {
      this.n = segments;
      this.m = radial;
      const geo = new THREE.BufferGeometry();
      const count = (segments + 1) * radial;
      geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
      geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(count * 3), 3));
      // 每个顶点沿管子的位置（0..1），供毛色着色器画环纹使用。
      // Math.floor(k / radial) 得到它属于第几圈，再除以总圈数归一化。
      geo.setAttribute('along', new THREE.BufferAttribute(Float32Array.from({
        length: count
      }, (_, k) => Math.floor(k / radial) / segments), 1));

      // 索引：每对相邻圈之间铺两个三角形。
      // a = 本圈当前顶点，b = 本圈下一个（绕回），c = 下圈当前，d = 下圈下一个。
      // 三角形 1: a-b-c    三角形 2: b-d-c
      // 绕序决定正面朝向，反了会看到内壁。
      const index = [];
      for (let i = 0; i < segments; i++) {
        for (let j = 0; j < radial; j++) {
          const a = i * radial + j;
          const b = i * radial + (j + 1) % radial;
          const c = a + radial;
          const d = b + radial;
          index.push(a, b, c, b, d, c);
        }
      }
      geo.setIndex(index);

      this.mesh = new THREE.Mesh(geo, material);
      this.mesh.renderOrder = renderOrder;
      // 关掉视锥剔除：几何体顶点每帧都在变，three 算出的包围球会过时，
      // 导致管子在某些角度突然消失。这里直接不剔除。
      this.mesh.frustumCulled = false;
      // 中心线的缓存点（每圈一个），避免每帧分配新向量
      this.pts = Array.from({
        length: segments + 1
      }, () => V(0, 0, 0));
    }

    /**
     * 按当前中心线与半径重建整个网格。
     *
     * @param {(t:number, out:THREE.Vector3)=>void} point 采样中心线：给定 t∈[0,1]，写入 out
     * @param {(t:number)=>number} radius 采样半径
     * @param {number|((t:number)=>number)} [grow=0] 额外加粗量（标量或函数），
     *        用于描边：同一中心线、半径多加一点，就得到一圈外壳
     *
     * 算法要点：沿曲线的局部坐标系（Frenet 标架）
     *   T = 切线（中心线相邻点的差分，归一化）
     *   N = 法线，B = 副法线，两者与 T 正交，构成截面平面
     * 截面上的顶点 = 中心点 + N×r×cos(a) + B×r×sin(a)
     *
     * 首圈的法线需要一个起始参考方向（任意垂直于 T 的向量）。先试 (0,1,0)，
     * 若与 T 几乎平行（|dot|>0.9）则改用 (1,0,0)。之后每圈用「把上一圈的
     * 法线绕新切线旋转」的方式传播，避免标架翻转（parallel transport）。
     */
    update(point, radius, grow = 0) {
      const {
        n,
        m,
        pts
      } = this;
      // 1) 采样中心线
      for (let i = 0; i <= n; i++) {
        point(i / n, pts[i]);
      }

      const pos = this.mesh.geometry.attributes.position.array;
      const nrm = this.mesh.geometry.attributes.normal.array;
      // 复用向量，避免每帧垃圾回收压力（这个方法每帧都跑）
      const T = V(0, 0, 0);      // 切线
      const N = V(0, 0, 0);      // 法线
      const B = V(0, 0, 0);      // 副法线
      const tmp = V(0, 0, 0);    // 起始参考方向

      for (let i = 0; i <= n; i++) {
        // 切线用中心差分：pts[i+1] - pts[i-1]，端点处退化为单侧差分。
        // 这样比前向差分更平滑，截面不会在拐点处突然扭转。
        T.subVectors(pts[Math.min(n, i + 1)], pts[Math.max(0, i - 1)]).normalize();
        if (i === 0) {
          // 首圈：挑一个与切线不平行的参考向量，叉乘得到法线
          tmp.set(0, 1, 0);
          if (Math.abs(T.dot(tmp)) > 0.9) {
            tmp.set(1, 0, 0);
          }
          N.crossVectors(T, tmp).normalize();
        } else {
          // 后续圈：用上一圈的 N 与新 T 重建标架（平行传输）
          B.crossVectors(N, T);
          N.crossVectors(T, B).normalize();
        }
        // 最后统一算一次副法线
        B.crossVectors(T, N).normalize();

        // 本圈的半径 = 基础半径 + 加粗量（加粗量可以是函数，用于锥形描边）
        const r = radius(i / n) + (typeof grow === 'function' ? grow(i / n) : grow);

        for (let j = 0; j < m; j++) {
          // 截面角度，绕满一圈
          const a = j / m * Math.PI * 2;
          const ca = Math.cos(a);
          const sa = Math.sin(a);
          const c = ca * r;
          const s = sa * r;
          // 顶点缓冲里的起始下标（每顶点 3 个 float）
          const k = (i * m + j) * 3;

          // 位置：中心点 + 法线方向偏移 + 副法线方向偏移
          pos[k] = pts[i].x + N.x * c + B.x * s;
          pos[k + 1] = pts[i].y + N.y * c + B.y * s;
          pos[k + 2] = pts[i].z + N.z * c + B.z * s;

          // 法线：与位置偏移同方向的单位向量（圆管截面的外法线）
          nrm[k] = N.x * ca + B.x * sa;
          nrm[k + 1] = N.y * ca + B.y * sa;
          nrm[k + 2] = N.z * ca + B.z * sa;
        }
      }

      // 通知 three 重新上传缓冲
      this.mesh.geometry.attributes.position.needsUpdate = true;
      this.mesh.geometry.attributes.normal.needsUpdate = true;
      // 顶点位置变了，包围球必须重算（虽然关掉了剔除，但射线检测等仍依赖它）
      this.mesh.geometry.computeBoundingSphere();
    }
  }
  K.TaperTube = TaperTube;

  // -------------------------------------------------------------------------
  // limb：带圆头和描边的肢体
  // -------------------------------------------------------------------------
  /**
   * 造一条肢体（腿、尾巴、胡须），返回一组可整体驱动的网格。
   *
   * 结构（从后到前、由内到外共三层）：
   *   rim   —— 描边层，比 fill 粗一圈、renderOrder 更小（先画，被 fill 盖住中间）
   *   body  —— 填充层，真正的毛色
   *   caps  —— 两端各一个球，把管子的开口封住（否则会看到内部）
   *   halo  —— 可选光晕层（后续版本新增，用于某些特殊效果）
   *
   * @param {THREE.Object3D} parent 挂到哪个节点下
   * @param {object} opts
   * @param {number} [opts.segments=18] 沿长度分段
   * @param {number} [opts.radial=14] 绕一周顶点数
   * @param {THREE.Material} opts.fill 填充材质
   * @param {THREE.Material} opts.outline 描边材质
   * @param {number|Function} opts.edge 描边宽度，或 t 的函数。
   *        负值表示描边「收进填充内部」——这样该处不显示描边，
   *        用于手臂与胸腔的连接处（那里不该有线）
   * @param {number} [opts.order=0] 基础渲染顺序
   * @param {boolean} [opts.capStart=true] 是否显示起点圆头
   *        手臂根部藏在身体里，圆头看不到，可以省掉
   * @param {object|null} [opts.halo=null] 可选光晕层 { material, order, edge }
   * @returns {object} { body, update, meshes, rims, halo }
   *        meshes/rims/halo 都是网格数组，供 cat.js 做统一的换色/显隐操作
   */
  K.limb = (parent, {
    segments = 18,
    radial = 14,
    fill,
    outline,
    edge,
    order = 0,
    capStart = true,
    halo = null
  }) => {
    // edge 允许传标量或函数，这里统一成函数，后面调用处就不必判断
    const edgeAt = typeof edge === 'function' ? edge : () => edge;

    const body = new TaperTube(segments, radial, fill, order);
    const rim = new TaperTube(segments, radial, outline, order - 1);   // 描边先画
    // 光晕层（可选）：比描边更外一圈
    const startGeo = halo && new TaperTube(segments, radial, halo.material, halo.order);

    /**
     * 造封口球。along 属性填固定值（0 或 1），
     * 让球上的毛色与管子端点保持一致（例如尾巴尖的深色能延续到圆头上）。
     */
    const cap = along => {
      const g = new THREE.SphereGeometry(1, 20, 14);
      g.setAttribute('along', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count).fill(along), 1));
      return g;
    };
    const startCapGeo = cap(0);   // 起点（肩/根）
    const endCapGeo = cap(1);     // 终点（爪/尖）

    const caps = [];
    // 每一层都要一对圆头：填充层一对、描边层一对，可选光晕层一对。
    // 数组元素：[材质, 渲染顺序, 加粗量函数]
    const capSpecs = [[fill, order, () => 0], [outline, order - 1, edgeAt]];
    if (halo) {
      capSpecs.push([halo.material, halo.order, typeof halo.edge === 'function' ? halo.edge : () => halo.edge]);
    }
    for (const [mat, ord, grow] of capSpecs) {
      const end = new THREE.Mesh(endCapGeo, mat);
      const start = new THREE.Mesh(startCapGeo, mat);
      end.renderOrder = start.renderOrder = ord;
      // 起点的填充圆头默认不显示（藏在身体里），但描边层的起点圆头要显示，
      // 否则手臂与身体的交界处会缺一段线。capStart 只控制「要不要」，
      // 具体哪些层隐藏由调用方通过 visible 再调。
      start.visible = capStart;
      parent.add(end, start);
      caps.push({
        end,
        start,
        grow
      });
    }

    parent.add(rim.mesh, body.mesh);
    if (startGeo) {
      parent.add(startGeo.mesh);
    }

    // 端点位置缓存（每帧被 update 写入）
    const a = V(0, 0, 0);
    const b = V(0, 0, 0);

    return {
      body: body.mesh,

      /**
       * 按当前中心线与半径重建全部层。
       *
       * @param {(t:number, out:THREE.Vector3)=>void} point 中心线采样
       * @param {(t:number)=>number} radius 半径采样
       */
      update(point, radius) {
        body.update(point, radius);
        // 描边层用同一中心线，半径多加 edgeAt(t)
        rim.update(point, radius, edgeAt);
        if (startGeo) {
          startGeo.update(point, radius, halo.edge);
        }
        // 端点圆头跟着端点走，并按半径缩放
        point(0, a);
        point(1, b);
        for (const c of caps) {
          c.start.position.copy(a);
          // 半径可能算成 0 或负数（例如尾巴尖），缩放为 0 会让矩阵奇异，故夹到 0.001
          c.start.scale.setScalar(Math.max(0.001, radius(0) + c.grow(0)));
          c.end.position.copy(b);
          c.end.scale.setScalar(radius(1) + c.grow(1));
        }
      },
      // 下面三组网格供调用方统一设置颜色/材质/可见性
      meshes: [body.mesh, caps[0].end, caps[0].start],
      rims: [rim.mesh, caps[1].end, caps[1].start],
      halo: startGeo ? [startGeo.mesh, caps[2].end, caps[2].start] : []
    };
  };

  // -------------------------------------------------------------------------
  // 纹理生成：全部用 2D canvas 现画，再包成 CanvasTexture
  // -------------------------------------------------------------------------
  // 为什么不预置 PNG？因为文字内容（按键名、提示语）是动态的，且这样零资源加载、
  // 零外部依赖，打包体积也小。
  //
  // 统一缓存表 labelCache：键是 "类型:参数"，值是 { tex, aspect }。
  // 同一张纹理只画一次 —— 猫反复按同一个键时不会重复生成画布。
  // PUDDING-FORK[F038] labelCache 存的是 GPU 纹理：键里含动态气泡文本、键帽名、贴纸种类，
  // 上游从不淘汰，renderer.info.memory.textures 实测从 0 一路涨到 49。这里改成有上限的
  // LRU，淘汰时 dispose() 真正释放显存；正在显示的条目每帧查表会被 touch 到队尾，不会误删。
  const LABEL_CACHE_MAX = 64;
  const labelCache = new Map();
  function cacheTouch(key) {
    const entry = labelCache.get(key);
    if (!entry) return entry;
    entry.usedAt = performance.now();
    labelCache.delete(key);
    labelCache.set(key, entry);
    return entry;
  }
  function cachePut(key, entry) {
    entry.usedAt = performance.now();
    labelCache.delete(key);
    labelCache.set(key, entry);
    while (labelCache.size > LABEL_CACHE_MAX) {
      const oldest = labelCache.keys().next().value;
      const victim = labelCache.get(oldest);
      labelCache.delete(oldest);
      if (victim && victim.tex && victim.tex.dispose) victim.tex.dispose();
    }
    return entry;
  }
  // 诊断用：当前缓存条目数（frame_summary 之外排查纹理增长时用）。
  K.labelCacheSize = () => labelCache.size;
  // 深睡时主动收缩到 32 条；5 秒内被查过的条目跳过，避免删掉正在显示的纹理。
  K.trimLabelCache = (max = 32) => {
    const nowMs = performance.now();
    let removed = 0;
    while (labelCache.size > max) {
      const oldest = labelCache.keys().next().value;
      const victim = labelCache.get(oldest);
      if (victim && nowMs - (victim.usedAt || 0) < 5000) break;
      labelCache.delete(oldest);
      if (victim && victim.tex && victim.tex.dispose) victim.tex.dispose();
      removed += 1;
    }
    return removed;
  };

  /**
   * 键帽贴图：白底圆角方块 + 文字，下方带一点投影。
   * 用于浮在猫头顶的按键提示，以及睡觉时的「Z」。
   *
   * @param {string} text 显示的文字（单个按键名，或 "Z"）
   * @param {string} [style='cap'] 'cap' 键帽样式；其它值走手写体样式（睡觉的 Z）
   * @returns {{tex: THREE.CanvasTexture, aspect: number}} 纹理与宽高比
   */
  K.labelTexture = (text, style = 'cap') => {
    const key = style + ':' + text;
    if (labelCache.has(key)) {
      return cacheTouch(key);
    }

    const c = document.createElement('canvas');
    // 单字符用 128 宽的方形画布；多字符需要更宽（下面按实测文字宽度决定）
    const wide = text.length > 1;
    let canvasW = 128;
    let fontSize = wide ? 46 : 62;

    if (style === 'cap' && wide) {
      // PUDDING-FORK[F014] 多字符键帽按实际文字宽度生成画布，避免固定 256px 过宽。
      // 原版把多字符画布固定为 256 宽，像 "Ctrl" 这种短词会左右留白过多，
      // 在 3D 里显示成一块过大的白板。这里先测量文字实际宽度再定画布尺寸：
      //   画布宽 = 文字宽 + 56（两侧各 28 的圆角余量），夹在 [128, 320]
      //   若文字仍超出可用宽度，按比例缩小字号，下限 28px
      const measure = c.getContext('2d');
      measure.font = `bold ${fontSize}px -apple-system, "Helvetica Neue", Arial, sans-serif`;
      const textW = measure.measureText(text).width;
      canvasW = Math.max(128, Math.min(320, Math.ceil(textW) + 56));
      const maxW = canvasW - 56;
      if (textW > maxW) {
        fontSize = Math.max(28, Math.floor(fontSize * maxW / textW));
      }
    }

    // 注意：改 canvas 的 width/height 会清空画布并重置上下文状态，
    // 所以必须在确定尺寸之后再拿 context 开始画。
    c.width = canvasW;
    c.height = 128;
    const g = c.getContext('2d');

    if (style === 'cap') {
      // 键帽几何：左右留 8px 边距，高 96，圆角 26
      const w = c.width - 16;
      const h = 96;
      const x = 8;
      const y = 8;
      const r = 26;

      // 先画一层半透明深色垫在下方 12px 处，形成「厚度」阴影
      g.fillStyle = 'rgba(40,40,40,0.55)';
      roundRect(g, x, y + 12, w, h, r);
      g.fill();

      // 键帽正面（米白）
      g.fillStyle = '#fbfaf3';
      roundRect(g, x, y, w, h, r);
      g.fill();

      // 键帽描边
      g.lineWidth = 5;
      g.strokeStyle = '#2a2a2a';
      roundRect(g, x, y, w, h, r);
      g.stroke();

      // 文字：水平垂直居中，+3 是视觉修正（数字与字母的基线不同，
      // 严格居中会显得偏上）
      g.fillStyle = '#1b1b1b';
      g.font = `bold ${fontSize}px -apple-system, "Helvetica Neue", Arial, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillText(text, c.width / 2, y + h / 2 + 3);
    } else {
      // 非 cap 样式：手写体大字 + 粗描边，用于睡觉飘出的「Z」
      g.font = "bold 84px \"Chalkboard SE\", \"Comic Sans MS\", -apple-system, sans-serif";
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.lineWidth = 12;
      g.strokeStyle = '#1b1b1b';
      g.strokeText(text, 64, 66);
      g.fillStyle = '#fbfaf3';
      g.fillText(text, 64, 66);
    }

    const tex = new THREE.CanvasTexture(c);
    // 各向异性过滤：猫头会倾斜，纹理在斜面上需要更好的采样质量
    tex.anisotropy = 4;
    const entry = {
      tex,
      aspect: c.width / c.height
    };
    cachePut(key, entry);
    return entry;
  };

  /**
   * 特效贴纸：漫画式的情绪符号。
   *
   * @param {string} kind 类型：
   *        'anger' 青筋（十字爆起）  'bang' 冲击爆炸  'heart' 爱心
   *        'sweat' 汗滴  'card' 卡片  'check' 对勾  'marks' 三道动感线
   *        其它值画一个空白圆底
   * @returns {THREE.CanvasTexture} 纹理（注意：这里返回的是纹理本身，
   *          而 labelTexture 返回的是 {tex, aspect}，接口不一致是历史原因）
   *
   * 所有图形都画在 128×128 的画布上，坐标中心在 (64,64)。
   */
  K.fxTexture = kind => {
    const key = 'fx:' + kind;
    if (labelCache.has(key)) {
      return cacheTouch(key).tex;
    }

    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    // 线端与拐角都用圆头，符合本项目「圆润贴纸」的整体风格
    g.lineCap = g.lineJoin = 'round';

    if (kind === 'anger') {
      // 青筋：四段圆弧从中心向外弯，先画粗白边再叠细红线 —— 典型漫画符号
      const arcs = () => {
        g.beginPath();
        for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
          g.moveTo(64 + sx * 14, 64 + sy * 46);
          g.quadraticCurveTo(64 + sx * 14, 64 + sy * 14, 64 + sx * 46, 64 + sy * 14);
        }
      };
      g.strokeStyle = '#fbfaf3';
      g.lineWidth = 30;
      arcs();
      g.stroke();
      g.strokeStyle = '#e2483d';
      g.lineWidth = 15;
      arcs();
      g.stroke();
    } else if (kind === 'bang') {
      // 爆炸：20 个顶点交替内外半径，形成锯齿星形
      g.beginPath();
      for (let i = 0; i < 20; i++) {
        const a = i / 20 * Math.PI * 2;
        const r = i % 2 ? 26 : 58;   // 奇数内、偶数外
        g.lineTo(64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
      }
      g.closePath();
      g.fillStyle = '#fbfaf3';
      g.fill();
      g.strokeStyle = '#1d1d1b';
      g.lineWidth = 7;
      g.stroke();
    } else if (kind === 'heart') {
      // 爱心：四段三次贝塞尔围成，最后加一个高光小椭圆
      g.beginPath();
      g.moveTo(64, 108);
      g.bezierCurveTo(14, 76, 10, 40, 34, 28);
      g.bezierCurveTo(50, 20, 62, 30, 64, 42);
      g.bezierCurveTo(66, 30, 78, 20, 94, 28);
      g.bezierCurveTo(118, 40, 114, 76, 64, 108);
      g.closePath();
      g.fillStyle = '#f2788f';
      g.fill();
      g.strokeStyle = '#fbfaf3';
      g.lineWidth = 9;
      g.stroke();
      g.beginPath();
      g.ellipse(42, 46, 8, 5, -0.6, 0, Math.PI * 2);
      g.fillStyle = '#ffd3dc';
      g.fill();
    } else if (kind === 'sweat') {
      // 汗滴：上方尖、下方半圆，加一个白色高光
      g.beginPath();
      g.moveTo(64, 10);
      g.bezierCurveTo(84, 48, 98, 66, 98, 84);
      g.arc(64, 84, 34, 0, Math.PI);
      g.bezierCurveTo(30, 66, 44, 48, 64, 10);
      g.closePath();
      g.fillStyle = '#8fd0f2';
      g.fill();
      g.strokeStyle = '#fbfaf3';
      g.lineWidth = 8;
      g.stroke();
      g.beginPath();
      g.ellipse(52, 86, 7, 12, 0.3, 0, Math.PI * 2);
      g.fillStyle = '#e4f5fd';
      g.fill();
    } else if (kind === 'card') {
      // 卡片：一张圆角白纸 + 三条灰色横线（内容示意）
      g.fillStyle = '#fbfaf3';
      roundRect(g, 22, 14, 84, 100, 12);
      g.fill();
      g.lineWidth = 7;
      g.strokeStyle = '#1d1d1b';
      roundRect(g, 22, 14, 84, 100, 12);
      g.stroke();
      g.lineWidth = 6;
      g.strokeStyle = '#b9b5a8';
      // 最后一行（y===82）比前两行短，模拟段落收尾
      for (const y of [42, 62, 82]) {
        g.beginPath();
        g.moveTo(38, y);
        g.lineTo(y === 82 ? 70 : 90, y);
        g.stroke();
      }
    } else if (kind === 'check') {
      // 对勾：绿色圆底 + 白色折线
      g.beginPath();
      g.arc(64, 64, 50, 0, Math.PI * 2);
      g.fillStyle = '#8cc65a';
      g.fill();
      g.strokeStyle = '#fbfaf3';
      g.lineWidth = 8;
      g.stroke();
      g.beginPath();
      g.moveTo(40, 66);
      g.lineTo(57, 82);
      g.lineTo(89, 46);
      g.strokeStyle = '#fbfaf3';
      g.lineWidth = 13;
      g.stroke();
    } else if (kind === 'marks') {
      // 动感线：三道从右下向左上发散的短线，黑底黄面
      const strokes = () => {
        g.beginPath();
        for (const [x0, y0, x1, y1] of [[70, 100, 30, 78], [82, 84, 52, 40], [100, 76, 92, 26]]) {
          g.moveTo(x0, y0);
          g.lineTo(x1, y1);
        }
      };
      g.strokeStyle = '#1d1d1b';
      g.lineWidth = 20;
      strokes();
      g.stroke();
      g.strokeStyle = '#f0b44c';
      g.lineWidth = 9;
      strokes();
      g.stroke();
    } else {
      // 兜底：一个空白圆底，便于后续扩展新特效而不改这里
      g.beginPath();
      g.arc(64, 64, 52, 0, Math.PI * 2);
      g.fillStyle = '#f4f1e6';
      g.fill();
      g.strokeStyle = '#c9c4b4';
      g.lineWidth = 6;
      g.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    cachePut(key, {
      tex,
      aspect: 1
    });
    return tex;
  };

  // 中文优先的字体栈：苹方（macOS）→ 微软雅黑（Windows）→ 系统默认（Linux）
  const FONT = "\"PingFang SC\", \"Microsoft YaHei\", -apple-system, \"Segoe UI\", sans-serif";

  /**
   * 对话气泡贴图：圆角矩形 + 左下角小尾巴。
   * 猫「说话」时（如「陪我玩」「该休息了」）显示在头旁边。
   *
   * @param {string} text 气泡里的文字
   * @returns {{tex: THREE.CanvasTexture, aspect: number}} 纹理与宽高比
   *
   * 尺寸策略：先用临时 context 量出文字宽度，据此决定画布宽（最小 128），
   * 高度固定 132。气泡主体高 92，下方 96..126 是尾巴三角区。
   */
  K.bubbleTexture = text => {
    const key = 'bubble:' + text;
    if (labelCache.has(key)) {
      return cacheTouch(key);
    }

    const c = document.createElement('canvas');
    const g = c.getContext('2d');
    const font = `600 46px ${FONT}`;
    g.font = font;
    const w = Math.ceil(g.measureText(text).width) + 60;   // 文字宽 + 左右留白
    c.width = Math.max(128, w + 16);
    c.height = 132;
    // 改过尺寸后 context 状态被重置，字体要重设一次
    g.font = font;

    // 气泡形状：主体圆角矩形 + 左下角指向猫的小三角
    const bubble = () => {
      roundRect(g, 8, 8, c.width - 16, 92, 40);
      g.moveTo(40, 96);
      g.lineTo(26, 126);
      g.lineTo(70, 98);
    };
    g.fillStyle = '#fbfaf3';
    g.strokeStyle = '#1d1d1b';
    g.lineWidth = 6;
    g.lineJoin = 'round';
    bubble();
    g.fill();
    g.stroke();

    // 用一块填充盖掉「尾巴与主体交界处」的描边，让两者连成一体
    g.fillStyle = '#fbfaf3';
    g.fillRect(43, 94, 17, 9);

    g.fillStyle = '#1d1d1b';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, c.width / 2, 56);

    const tex = new THREE.CanvasTexture(c);
    tex.anisotropy = 4;
    const entry = {
      tex,
      aspect: c.width / c.height
    };
    cachePut(key, entry);
    return entry;
  };

  /**
   * 徽章贴图：胶囊形底板 + 图标 + 文字。
   * 用于「专注中」「休息」这类状态提示。
   *
   * @param {string} text 徽章文字
   * @param {string} kind 图标类型：'focus' 画一个番茄钟（红圆 + 绿梗）；
   *                      其它值画一个咖啡杯
   * @returns {{tex: THREE.CanvasTexture, aspect: number}} 纹理与宽高比（固定 2）
   */
  K.badgeTexture = (text, kind) => {
    const key = 'badge:' + kind + ':' + text;
    if (labelCache.has(key)) {
      return cacheTouch(key);
    }

    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const g = c.getContext('2d');

    // 胶囊底板：半透明米白 + 深色描边
    g.fillStyle = 'rgba(251,250,243,0.92)';
    g.strokeStyle = '#1d1d1b';
    g.lineWidth = 6;
    roundRect(g, 6, 14, 244, 100, 50);
    g.fill();
    g.stroke();

    if (kind === 'focus') {
      // 番茄钟：红色圆 + 左上高光 + 顶部三片绿叶
      g.beginPath();
      g.arc(62, 68, 32, 0, Math.PI * 2);
      g.fillStyle = '#e2483d';
      g.fill();
      g.beginPath();
      g.ellipse(52, 56, 8, 5, -0.6, 0, Math.PI * 2);
      g.fillStyle = '#f59a8f';
      g.fill();
      g.fillStyle = '#5fae6a';
      for (const a of [-0.9, 0, 0.9]) {
        g.beginPath();
        g.ellipse(62 + Math.sin(a) * 12, 38, 6, 13, a, 0, Math.PI * 2);
        g.fill();
      }
    } else {
      // 咖啡杯：杯身 + 把手（半圆弧）+ 杯中咖啡
      g.fillStyle = '#fbfaf3';
      g.strokeStyle = '#1d1d1b';
      g.lineWidth = 5;
      roundRect(g, 34, 46, 50, 46, 10);
      g.fill();
      g.stroke();
      g.beginPath();
      g.arc(88, 68, 11, -Math.PI / 2, Math.PI / 2);
      g.stroke();
      g.fillStyle = '#c98a4b';
      g.fillRect(38, 50, 42, 12);
    }

    // 文字：靠右（x=170）居中，给左侧图标留位置
    g.fillStyle = '#1d1d1b';
    g.font = `bold 52px ${FONT}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(text, 170, 68);

    const tex = new THREE.CanvasTexture(c);
    const entry = {
      tex,
      aspect: 2
    };
    cachePut(key, entry);
    return entry;
  };

  /**
   * 在 2D 上下文里描出一个圆角矩形路径（不填充、不描边，由调用方决定）。
   *
   * 用 arcTo 画四个角：每次 arcTo 用「当前点到拐角的切线 + 拐角到下一个点的切线」
   * 自动生成圆弧，比手算 bezier 简单且半径精确。
   *
   * 注意：这是函数声明（会提升），所以上面几个纹理函数在定义之前就能调用它。
   *
   * @param {CanvasRenderingContext2D} g 目标上下文
   * @param {number} x 左上角 x
   * @param {number} y 左上角 y
   * @param {number} w 宽
   * @param {number} h 高
   * @param {number} r 圆角半径
   */
  function roundRect(g, x, y, w, h, r) {
    g.beginPath();
    g.moveTo(x + r, y);
    g.arcTo(x + w, y, x + w, y + h, r);            // 右上角
    g.arcTo(x + w, y + h, x, y + h, r);            // 右下角
    g.arcTo(x, y + h, x, y, r);                    // 左下角
    g.arcTo(x, y, x + w, y, r);                    // 左上角
    g.closePath();
  }
})();
