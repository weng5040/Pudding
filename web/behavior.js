// ============================================================================
// behavior.js —— 桌面猫的「行为层」
// ----------------------------------------------------------------------------
// 这个文件是整个项目里最大的一块，负责把「输入事件」翻译成「猫的动作」，
// 再驱动 cat.js 的骨架、keyboard.js 的键帽、sound.js 的音频、life.js 的统计。
//
// 数据流：
//   宿主（Tauri / Electron）──IPC──▶ window.cat.key / mouseMove / mouseButton /
//                                  cursor / pet / options / memory …
//                                        │
//                                        ▼
//                                   S（运行时状态）
//                                        │
//                                   update(t, dt) 每帧推进
//                                        │
//              ┌─────────────┬───────────┼───────────┬──────────────┐
//              ▼             ▼           ▼           ▼              ▼
//        cat.bend /      keyboard.*   cup.*      sound.*        life.*
//        cat.setLook     （键帽动画）（咖啡杯）（Web Audio）（养成统计）
//
// 三条硬约定（改代码前请先读）：
//  1) 隐私模式 opts.privacy 打开时不得渲染任何「按键内容」气泡（popup），
//     但仍要统计按键次数——这是项目 README 里承诺过的隐私底线。
//  2) 可调参数一律走 web/tuning.js 的 TUNING，本文件不写死魔数。
//     只有纯几何/物理常量（弹簧频率、动画时长）才允许就地定义。
//  3) 所有时间都以「秒」为单位，来自 now()；宿主可通过 window.cat.freeze()
//     把时钟钉死，便于自动化测试与逐帧复现。
// ============================================================================
'use strict';

// 整个文件包在 IIFE 里，避免污染全局；对外只暴露 window.cat（见文件末尾）。
(() => {
// 从 core.js 的 K 命名空间取数学与弹簧工具。
// V      : 创建 Vector3（省掉 new THREE.Vector3 的噪音）
// mix    : 线性插值
// clamp  : 夹取到区间
// approach: 与帧率无关的指数趋近系数，approach(hz, dt)
  // smooth : smoothstep 平滑过渡
  const {
    V,
    mix,
    clamp,
    approach,
    smooth
  } = K;
// 各子模块实例。behavior.js 是「总指挥」，自己不建网格，
  // 只调用这些模块暴露的方法。
  const {
    camera,
    scene,
    renderer,
    // PUDDING-FORK[F035] 渲染后端探测（适配器名、上下文丢失次数），见 core.js。
    gpu,
    keyboard,
    mouseProp,
    cat,
    cup,
    life,
    sound
  } = K;
  // 冻结时钟：null 表示用真实时间，数值表示被 window.cat.freeze() 钉住。
  let frozen = null;
  // 统一时间源（秒）。所有逻辑都走这里，方便测试时冻结。
  const now = () => frozen ?? performance.now() / 1000;
// Spring 是 core.js 里的阻尼弹簧（hz = 固有频率，damping = 阻尼比），
  // 下面 P 里的每个通道都是一条独立弹簧，用来做自然的跟随/回弹。
  const {
    Spring
  } = K;
// ----------------------------------------------------------------------------
// opts：由宿主下发的外观与行为开关（window.cat.options(saved) 会整体合并）。
// 这里的默认值只是「宿主没传时的兜底」，真正生效的值来自设置页。
  // ----------------------------------------------------------------------------
  const opts = {
    privacy: false,
    sleepAfter: 60,
    sound: false,
    keySound: 'off',
    volume: 0.6,
    // hoverFade / hoverOpacity / fadeMs：鼠标悬停时整体淡出，方便点到猫后面的窗口。
    hoverFade: false,
    hoverOpacity: 0.55,
    fadeMs: 300,
    // PUDDING-FORK[F020] 猫白边和键盘白边宽度，0 = 关闭，1 = 原版。
    outline: 1,
    boardOutline: 1,
    // PUDDING-FORK[F021] 手臂灰边宽度单独控制。
    armOutline: 1,
    // altActive：Alt 键接管拖拽状态，由宿主的全局钩子同步过来。
    altActive: false,
    // PUDDING-FORK[F019] 关掉后猫不再抓鼠标，键盘可用 boardShift 居中到两只前脚之间。
    mouseCat: true,
    boardShift: 'auto',
    // festival：节日装扮总开关（圣诞帽/南瓜帽/围巾由 life.festival() 决定）。
    festival: true,
    // mouseMirror：鼠标左右移动方向反过来（有些人习惯反向）。
    mouseMirror: false,
    // persist：是否把养成数据落盘（关掉后 life.tick() 不执行）。
    persist: true,
    outfit: null
  };
// ----------------------------------------------------------------------------
// S：运行时状态机。整个 behavior.js 的可变状态都收在这一个对象里，
// 好处是 window.cat.state 能直接暴露给调试面板，reset() 也只需逐字段归零。
// 命名规律：lastXxx / nextXxx 是时间戳（秒），XxxUntil 是「持续到这个时刻」。
  // ----------------------------------------------------------------------------
  const S = {
    lastInput: now(),
    // 最后一次「用户输入」的时刻，驱动休眠判定与「最近在忙」节流。
    lastKey: -100,
    lastMouse: -100,
    mouseDown: false,
    // 三键按下状态；mouseDown 是三者之或，用于判断「正在用鼠标」。
    buttons: {
      left: false,
      right: false,
      other: false
    },
    // cursor：宿主回报的全局光标位置（屏幕像素）；cursorSeen 是最后一次更新时刻。
    cursor: null,
    cursorSeen: -100,
    // petting：正在被抚摸；petUntil 给 0.25s 宽限，避免事件抖动导致中途断开。
    petting: false,
    petUntil: 0,
    // petX：抚摸点相对猫头的横向偏移（-1..1），驱动头部侧倾与腮红。
    petX: 0,
    // sleep：0..1 的入睡程度（弹簧平滑值）；asleep 是布尔开关；wakeAt 记录醒来时刻。
    sleep: 0,
    asleep: false,
    wakeAt: -100,
    // nextBlink：下次自动眨眼；nextZ：下次冒「Z」的时间。
    nextBlink: now() + 3,
    nextZ: 0,
    // busyUntil：还有动作在播时延长的时间点，用于「还有东西在动」这类判断。
    // 注意：loop() 的帧率分档不看它（见 PUDDING-FORK[F032][F033]），空闲小动作也会续期它。
    rub: 0,
    // lastPaw：最近用哪只前爪打字（'L'/'R'），影响视线落点。
    busyUntil: now() + 2,
    // hit：当前光标命中类型（'pet' 摸猫 / 'drag' 可拖动 / 'none'），由 hitTest 计算。
    lastPaw: 'R',
    // excite：兴奋度 0..1，由连打速度与鼠标活动驱动。
    hit: 'none',
    excite: 0,
    // strokes：最近 2 秒内的按键时刻，用于算打字速率；tailPhase：尾巴摆动相位。
    strokes: [],
    tailPhase: 0,
// act：当前小动作（tilt/ear/slowBlink/look/tail/groom/yawn/oops/nod…），
    // 结构统一为 { kind, t0, dur, side }；nextAct：下次可以开始新动作的时刻。
    act: null,
    nextAct: now() + 4,
// annoy：不耐烦值 0..1；cross：是否已「翻脸」（开始用尾巴捶桌）。
    // crossSince：翻脸起始时刻；thumpPhase：捶桌的节拍相位；lastSlam：上次砸桌时刻。
    annoy: 0,
    cross: false,
    crossSince: 0,
    thumpPhase: 0,
    thumpLift: 0,
    lastSlam: 0,
    // petStart：本次抚摸的起始时刻（-1 表示没在摸）；moves：最近 0.2s 的鼠标位移采样。
    petStart: -1,
    moves: [],
    mouseSpeed: 0,
    // curiousUntil：好奇心持续到什么时候（快速甩鼠标会触发）。
    curiousUntil: -100,
    // scene：当前「小剧场」（push 推杯子 / stretch 伸懒腰 / nudge 戳你 / swat 拍小伙伴）。
    scene: null,
    // nextPush：下次可以推杯子的时刻（推倒后冷却 10 分钟）；nextNudge：下次戳你的时刻。
    nextPush: now() + 90,
    nextNudge: 0,
    // keysQuietSince：键盘安静了多久的起点，用于「想你了」的触发。
    keysQuietSince: now(),
    // yawn：打哈欠动画状态；yawnAt：预约在某个时刻开始打哈欠。
    yawn: null,
    yawnAt: 0,
    // stretchUntil：伸懒腰的预约窗口；nextNightYawn：深夜催睡的哈欠节流。
    stretchUntil: 0,
    nextNightYawn: now() + 60,
    nightSaidAt: 0,
    // lieAt：趴在哪（目前只有 'board' 键盘板）；sleepPose：睡姿 loaf/curl/tuck/board。
    lieAt: 'board',
    sleepPose: 'loaf',
    // trimAt：上次请求宿主回收内存的时刻（深睡时每 30s 一次）。
    trimAt: -100,
    // purr：呼噜强度 0..1；breath：呼吸相位（坐姿）；nextHeart：下次冒爱心的时刻。
    purr: 0,
    breath: 0,
    nextHeart: 0,
    // rubCursor：光标停在猫头附近时自动蹭手；lastPetDown：上次抚摸按下时刻（双击判定）。
    rubCursor: false,
    lastPetDown: -100,
    // blinkAskAt：预约「回眨眼」；breathSit/breathLie：坐/趴两种呼吸相位。
    blinkAskAt: 0,
    breathSit: 0,
    breathLie: 0,
    // mods：当前按住的修饰键集合；backs：退格时刻表（连按 5 次触发「打错了」）。
    mods: new Set(),
    backs: [],
    // clip：Ctrl+C 复制出来的小卡片精灵；lastInputWall：上次输入的墙钟毫秒。
    lastOops: -100,
    clip: null,
    lastInputWall: 0,
    // workStart：本轮连续工作的起点（墙钟），用于「该休息了」；nag：唠叨状态。
    workStart: Date.now(),
    nag: null,
    // greetPending：是否需要打招呼（离开超过 3 小时）；sulkUntil：生气到什么时候。
    lastWall: Date.now(),
    greetPending: false,
    sulkUntil: 0,
    // rec：GIF 录制状态（null 表示没在录）。
    sulkPet: 0,
    rec: null,
    // lying：趴下姿态的插值状态；twitch：耳朵抖动；nextTwitch：下次抖动时刻。
    lying: null,
    twitch: null,
    nextTwitch: now() + 3,
    // lean：坐姿的随机侧倾量；nextLean：下次换姿势的时刻；dream：睡梦蹬腿。
    lean: 0,
    nextLean: now() + 6,
    dream: null,
    // lastUserKey：最后一次「用户真的按了键」的时刻；stop：被按住不让打字的状态。
    nextDream: 0,
    lastUserKey: -100,
    // play / nextPlay：趴着时用爪子乱按键盘的「玩键盘」状态与下次触发时刻。
    stop: null,
    play: null,
    nextPlay: 0
  };
  const effects = [];
// ----------------------------------------------------------------------------
// P：驱动身体姿态的弹簧通道。每个通道一条 Spring，update 里 step 到目标值。
// 参数 (初始值, 频率Hz, 阻尼比)：频率越高跟得越紧，阻尼比 <1 会过冲回弹。
  // ----------------------------------------------------------------------------
  const P = {
    // shift：身体左右重心偏移（前爪伸向哪边就压向哪边）。
    shift: new Spring(0, 1.8, 0.72),
    // hunch：驼背/前倾量（趴下、专注打字时增加）。
    hunch: new Spring(0, 1.6, 0.8),
    // squash：整体压扁量（落键、落地的挤压反馈）。
    squash: new Spring(0, 2.2, 0.55),
    // yaw：头部左右转；pitch：头部俯仰；roll：头部侧倾。
    yaw: new Spring(0, 2.6, 0.7),
    pitch: new Spring(-0.28, 2.4, 0.68),
    roll: new Spring(0, 2.2, 0.6),
    // gazeX/gazeY：瞳孔看向屏幕上的哪个方向（-1..1）。
    gazeX: new Spring(0, 7, 0.9),
    gazeY: new Spring(0, 7, 0.9),
    // ears：耳朵「后压」量（负值 = 竖起来，正值 = 飞机耳）。
    ears: new Spring(0, 5, 0.35),
    // cross：翻脸程度（0..1，驱动捶桌与怒气标记）。
    cross: new Spring(0, 1.6, 0.9),
    // curious：好奇程度（快速甩鼠标时升起）。
    curious: new Spring(0, 3.5, 0.75),
    // desk：桌面/键盘的震动（砸桌、按回车时轻微下沉）。
    desk: new Spring(0, 9, 0.35),
    // lie：趴下程度 0..1；tailLie：尾巴跟随趴下的滞后量。
    lie: new Spring(0, 1.5, 0.8),
    tailLie: new Spring(0, 1.4, 0.7),
    // melt：完全化开（睡着时的松弛）；doze：打盹程度。
    melt: new Spring(0, 0.3, 1),
    doze: new Spring(0, 0.4, 1),
    // purr：呼噜弹簧；flinch：受惊/不满的抽动；hunt：狩猎专注（盯杯子）。
    purr: new Spring(0, 1.2, 1),
    flinch: new Spring(0, 4, 0.5),
    hunt: new Spring(0, 3, 0.8)
  };
// ----------------------------------------------------------------------------
// paws：两只前爪。pos 是目标落点，spring 负责平滑跟随，
// held 是这只爪子「按住的键」栈（多键同按时依次排开）。
  // ----------------------------------------------------------------------------
  const paws = {
    L: {
      side: -1,
      pos: V(-0.36, 0.26, 0.68),
      from: V(),
      key: null,
      t0: -100,
      dur: 0.08,
      down: false
    },
    R: {
      side: 1,
      pos: V(0.36, 0.26, 0.68),
      from: V(),
      key: null,
      t0: -100,
      dur: 0.08,
      down: false
    }
  };
// 给每只爪子补上运行时字段：
// spring 跟随落点的弹簧；last 上一帧位置（用来算速度做惯性）；
  // hang 悬停抬爪量；limp 松弛量；elbow 肘部 IK 目标；aim 爪面朝向。
  for (const p of Object.values(paws)) {
    Object.assign(p, {
      spring: new Spring(p.pos, 3.2, 0.78),
      last: p.pos.clone(),
      hang: 0,
      limp: 0,
      elbow: {
        at: V(),
        k: 0
      },
      elbowWant: null,
      aim: {
        toes: V(0, 0, 1),
        top: V(0, 1, 0),
        k: 0
      },
      aimWant: null
    });
    Object.assign(p, {
      held: [],
      liftedAt: -100
    });
  }
  // STOP_AIM / STOP_ELBOW：被按住不让打字时，爪子抵在键盘上的姿势。
  const STOP_AIM = {
    toes: V(0.1, 1, 0.15),
    top: V(0, -0.3, -1)
  };
  // GROOM_AIM：舔爪时的爪面朝向。
  const GROOM_AIM = {
    toes: V(-0.35, 1, -0.2),
    top: V(0.3, 0, 1)
  };
  // lick(t)：舔舐节律，返回 0..1 的往复值（11 rad/s ≈ 每秒 1.75 次）。
  const lick = t => 0.5 - Math.cos(t * 11) * 0.5;
  const STOP_ELBOW = V(-0.62, 0.32, 0.86);
  // tailTap：用尾巴尖敲键帽的状态机（空格键专用，见 tailPat / updateTailTap）。
  const tailTap = {
    key: null,
    t0: -100,
    dur: 0.18,
    from: 0,
    down: false,
    // physical：这次敲键是否由真实按键触发。真实按键一定会有 keyUp 来复位 down；
    // 小剧场里尾巴自己敲的没有 keyUp，必须由调用方当场复位（见 F041）。
    physical: false,
    landAt: -100,
    reach: 0,
    hover: 0.12,
    tip: V()
  };
  // popups：键帽气泡；tmp：冒出的「Z」；两者都是临时精灵，用完即删。
  const popups = [];
  const tmp = [];
// 复用的临时向量与射线器，避免每帧 new 造成 GC 抖动。
  // 注意：这些是共享暂存区，函数内部用完立刻拷贝走，不要跨调用持有引用。
  const ray = V(0, 0, 0);
  const restStage = V(0, 0, 0);
  const headLie = V(0, 0, 0);
  const FLOP = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  // MODS：被视为「修饰键」的键码集合（Command / Control），用于 Cmd+S / Cmd+C 等快捷动作。
  const MODS = new Set(['MetaLeft', 'MetaRight', 'ControlLeft', 'ControlRight']);
// ----------------------------------------------------------------------------
// LIE：趴卧姿态表。每个姿态给出一组关键点，运行时按权重插值（见 blendStage）。
// loaf = 揣手手、awake = 侧躺醒着、asleep = 侧躺睡着。
// 坐标是相对猫身原点的局部坐标，单位与 cat.js 一致（1 ≈ 一个身长）。
  // ----------------------------------------------------------------------------
  const LIE = {
    board: {
      // lead：头部先动、身体后跟的提前量（0.6 表示头走 60% 时身体才开始动）。
      lead: 0.6,
      loaf: {
        // path：脊柱的 7 个控制点，从尾根到颈根。
        path: [V(0.5, 0.86, -0.5), V(0.42, 0.9, -0.34), V(0.3, 0.84, -0.12), V(0.17, 0.7, 0.1), V(0.06, 0.55, 0.3), V(-0.02, 0.46, 0.45), V(-0.06, 0.43, 0.54)],
        // side：每段的侧向量（决定身体朝哪边躺）；kS/kF：肩/胯的缩放系数。
        side: [V(1, 0, 0), V(1, 0, 0)],
        kS: [1, 0.95],
        kF: [0.88, 0.85],
        // head：头部落点；roll/pitch：头的侧倾与俯仰；paws：两只前爪落点；hang：抬爪量。
        head: V(-0.14, 0.64, 0.86),
        roll: 0.22,
        pitch: 0.28,
        paws: [V(-0.4, 0.25, 0.98), V(0.26, 0.25, 1.04)],
        hang: [0, 0],
        // hind：两条后腿的膝/爪落点；tail：尾巴的 5 个控制点。
        hind: [{
          knee: V(0.1, 0.3, 0.02),
          paw: V(0.05, 0.06, -0.08)
        }, {
          knee: V(0.78, 0.3, -0.05),
          paw: V(0.74, 0.06, -0.12)
        }],
        tail: [V(0.8, 0.94, -0.58), V(0.98, 1.14, -0.58), V(1.02, 1.38, -0.56), V(0.9, 1.55, -0.54), V(0.73, 1.52, -0.52)]
      },
      awake: {
        path: [V(0.8, 0.44, -0.55), V(0.66, 0.5, -0.4), V(0.48, 0.52, -0.2), V(0.3, 0.5, 0.02), V(0.14, 0.47, 0.24), V(0.03, 0.45, 0.4), V(-0.03, 0.45, 0.5)],
        side: [V(0.87, 0, 0.5), V(0.95, 0, 0.3)],
        kS: [1.1, 1],
        kF: [0.84, 0.82],
        head: V(0, 0.67, 0.84),
        roll: 0,
        pitch: -0.05,
        paws: [V(-0.52, 0.25, 1), V(0.58, 0.25, 1.04)],
        hang: [0, 0],
        hind: [{
          knee: V(0.24, 0.28, -0.05),
          paw: V(0.2, 0.06, -0.16)
        }, {
          knee: V(0.96, 0.28, -0.12),
          paw: V(0.94, 0.06, -0.24)
        }],
        tail: [V(1.1, 0.58, -0.62), V(1.24, 0.8, -0.62), V(1.26, 1.04, -0.6), V(1.14, 1.2, -0.58), V(0.98, 1.17, -0.56)]
      }
    }
  };
// asleep 直接复用 awake 的大部分关键点，只覆盖头、后腿缩放与尾巴——
  // 这样睡着时身体还是同一个姿势，只是头垂下来、尾巴摊平。
  LIE.board.asleep = {
    ...LIE.board.awake,
    head: V(0, 0.64, 0.82),
    pitch: 0.04,
    kF: [0.8, 0.78],
    tail: [V(0.98, 0.3, -0.5), V(1.12, 0.2, -0.28), V(1.16, 0.16, -0.02), V(1.06, 0.15, 0.2), V(0.88, 0.15, 0.3)]
  };
  // THUMP_LIE：翻脸捶桌时尾巴的目标折线（水平伸到桌沿外再砸下去）。
  const THUMP_LIE = [V(1.18, 0.3, -0.52), V(1.36, 0.12, -0.38), V(1.48, 0.06, -0.2), V(1.54, 0.05, -0.02), V(1.56, 0.05, 0.14)];
// MELT：各部位「化开」的起止区间。数字越大 = 该部位越晚松弛，
  // 于是趴下时会看到身体先软、头最后垂下的层次感。
  const MELT = {
    body: [0, 0.7],
    head: [0, 0.6],
    near: [0.15, 0.55],
    far: [0.35, 0.8],
    tail: [0.25, 0.85],
    hind: [0.4, 0.95]
  };
  // melted(part, m)：把全局化开进度 m 映射成该部位的局部进度。
  const melted = (part, m) => smooth(MELT[part][0], MELT[part][1], m);
// stageOf()：造一个空的姿态容器（所有向量都是可复用的 Vector3 实例）。
  // 只在初始化时调用三次（stamp / last / cat.lying），之后靠 blendStage 原地写入。
  const stageOf = () => ({
    path: LIE.board.loaf.path.map(() => V()),
    side: [V(), V()],
    kS: [1, 1],
    kF: [1, 1],
    head: V(),
    roll: 0,
    pitch: 0,
    paws: [V(), V()],
    hang: [0, 0],
    aims: [0, 1].map(() => ({
      toes: V(),
      top: V()
    })),
    aimed: false,
    hind: [0, 1].map(() => ({
      knee: V(),
      paw: V(),
      toes: V(),
      top: V(),
      aimed: false
    })),
    tail: LIE.board.loaf.tail.map(() => V())
  });
// blendStage(A, B, k, out)：把姿态 A 与 B 按 k(部位名)->0..1 混合进 out。
// 关键设计：k 是一个「按部位取权重」的函数而不是单一标量，
// 因为身体、头、后腿、尾巴的过渡节奏不同（头快、尾慢），这样动作才不呆板。
  // 注意 out 是复用的容器，本函数不分配内存。
  function blendStage(A, B, k, out) {
    const kb = k('body');
    const hindK = k('hind');
    const tailK = k('tail');
    const headK = k('head');
    // aimed 记录「这一帧的爪子是否带朝向信息」：有的姿态只有落点没有爪面朝向。
    out.aimed = 'aimed' in A ? A.aimed : !!A.aims;
    A.path.forEach((q, i) => out.path[i].lerpVectors(q, B.path[i], kb));
    for (const j of [0, 1]) {
      out.side[j].lerpVectors(A.side[j], B.side[j], kb).normalize();
      out.kS[j] = mix(A.kS[j], B.kS[j], kb);
      out.kF[j] = mix(A.kF[j], B.kF[j], kb);
      const a = A.hind[j];
      const bHind = B.hind[j];
      const outHind = out.hind[j];
      for (const q of ['knee', 'paw']) {
        outHind[q].lerpVectors(a[q], bHind[q], hindK);
      }
      outHind.aimed = 'aimed' in a ? a.aimed : !!a.toes;
      if (outHind.aimed) {
        outHind.toes.lerpVectors(a.toes, bHind.toes, hindK);
        outHind.top.lerpVectors(a.top, bHind.top, hindK);
      }
      // 前爪按「近侧/远侧」分别取权重（靠镜头那只跟得更快，透视上更自然）。
      const kp = k(j ? 'near' : 'far');
      out.paws[j].lerpVectors(A.paws[j], B.paws[j], kp);
      out.hang[j] = mix(A.hang[j], B.hang[j], kp);
      if (out.aimed) {
        for (const part of ['toes', 'top']) {
          out.aims[j][part].lerpVectors(A.aims[j][part], B.aims[j][part], kp);
        }
      }
    }
    A.tail.forEach((q, i) => out.tail[i].lerpVectors(q, B.tail[i], tailK));
    out.head.lerpVectors(A.head, B.head, headK);
    out.roll = mix(A.roll, B.roll, headK);
    out.pitch = mix(A.pitch, B.pitch, headK);
    return out;
  }
  // stamp：中间缓冲（awake→asleep 的结果）；last：最终姿态（每帧被 update 读取）。
  const stamp = stageOf();
  const last = stageOf();
// poseNow(L, m, doze, calm)：两段式混合。
// 第一段 awake→asleep 用 doze 权重（入睡程度），
  // 第二段 loaf→(上面结果) 用 melt 权重（化开程度）；calm 时跳过 loaf 直接躺着。
  function poseNow(L, m, doze, calm) {
    blendStage(L.awake, L.asleep, () => doze, stamp);
    return blendStage(calm ? stamp : L.loaf, stamp, part => melted(part, m), last);
  }
// 把姿态容器的所有权交给 cat.js：cat.lying 里的向量由本文件每帧写入，
// cat.js 只读不写（除了 amount/lead 这类标量）。
  // floor 回调让 cat.js 能查询「这个 xz 位置的地面高度」（其实是键盘表面）。
  Object.assign(cat.lying, {
    path: last.path.map(() => V()),
    side: [V(), V()],
    kS: [1, 1],
    kF: [1, 1],
    hind: [0, 1].map(() => ({
      knee: V(),
      paw: V(),
      toes: null,
      top: null
    })),
    tail: last.tail.map(() => V()),
    floor: (x, z) => keyboard.surfaceAt(x, z)
  });
// shapeLying(st, lead, origin)：把绝对姿态 st 转成相对猫身 origin 的局部姿态，
  // 写入 cat.lying，供 cat.js 的骨架求解使用。
  function shapeLying(st, lead, origin) {
    const o = cat.lying;
    o.lead = lead;
    st.path.forEach((q, i) => o.path[i].subVectors(q, origin));
    for (const j of [0, 1]) {
      o.side[j].copy(st.side[j]);
      o.kS[j] = st.kS[j];
      o.kF[j] = st.kF[j];
      const h = o.hind[j];
      const stHind = st.hind[j];
      for (const q of ['knee', 'paw']) {
        h[q].subVectors(stHind[q], origin);
      }
      h.toes = stHind.aimed ? stHind.toes : null;
      h.top = stHind.aimed ? stHind.top : null;
    }
    st.tail.forEach((q, i) => o.tail[i].subVectors(q, origin));
  }
  // 复用的四元数/欧拉角（避免每帧分配）；chinAt：趴着时下巴压键盘的三个配重采样点。
  const dilateQuat = new THREE.Quaternion();
  const dilateEuler = new THREE.Euler();
  const chinAt = [V(), V(), V()];
  // LAND_ACT：趴下后多久开始播「安顿」动作（秒）；LAND_CALM：多久后彻底放松。
  const LAND_ACT = {
    board: 0.6
  };
  const LAND_CALM = 2.2;
  // post：向宿主发消息的唯一出口。webkit 不存在（纯浏览器调试）时静默丢弃。
  const post = message => window.webkit?.messageHandlers?.cat?.postMessage(message);
  // poke(amount, t, force)：增加不耐烦值。force 用于测试接口无视 annoyOn 开关。
  function poke(amount, t, force = false) {
    if (!TUNING.annoyOn && !force) {
      return;
    }
    S.annoy = clamp(S.annoy + amount, 0, 1);
    S.lastPoke = t;
  }
// wake(t)：把猫叫醒。只在「确实在睡」时才记唤醒时刻并加一点起床气，
  // 避免清醒状态下每次输入都被当成「吵醒」。
  function wake(t) {
    if (S.asleep || S.sleep > 0.3) {
      S.wakeAt = t;
      poke(TUNING.wakeAnnoy / 100, t);
      S.yawnAt = t + 0.35;
    }
    S.asleep = false;
    S.lastInput = t;
    S.busyUntil = t + 3;
    S.act = null;
    S.nextAct = t + 4 + Math.random() * 4;
    if (S.scene && !catchPush(t)) {
      endScene(t, true);
    }
  }
// noteInput(kind)：记录用户活动。三件事——
//  1) 离开超过 3 小时 → 下次输入时打招呼；
//  2) 空闲超过 3 分钟 → 重置「连续工作」计时；
  //  3) 按键计入 life 统计（只加次数，不记内容）。
  function noteInput(kind) {
    const w = Date.now();
    if (S.lastInputWall && w - S.lastInputWall > 10800000) {
      S.greetPending = true;
    }
    if (!S.lastInputWall || w - S.lastInputWall > 180000) {
      S.workStart = w;
    }
    S.lastInputWall = w;
    if (kind === 'key') {
      life.add('keys');
    }
    if (S.greetPending && S.sulkUntil < now()) {
      S.greetPending = false;
      say(new Date().getHours() < 11 ? '早呀' : '回来啦', 2.4);
      heart(now());
    }
  }
// mousing(t)：是否处于「抓鼠标」模式——鼠标按下，或 1.4 秒内动过鼠标。
  // opts.role === 'keys'（键盘专用模式）时永远返回 false。
  // PUDDING-FORK[F042] 摸猫期间一律不算抓鼠标：抚摸时手在猫身上移动会不停刷新
  // S.lastMouse，若不排除 S.petting，左爪会被 mouseProp 拽走，呼噜踩奶就只剩右爪。
  function mousing(t) {
    return opts.role !== 'keys' && opts.mouseCat !== false && !S.petting &&
      (S.mouseDown || t - S.lastMouse < 1.4);
  }
  // blocking()：猫正在唠叨（nag）时挡住打字，用来逼用户休息。
  function blocking() {
    return !!S.nag;
  }
  // releasePlayKey / endPlay：结束「趴着乱按键盘」时把按下的键与爪子状态复位。
  function releasePlayKey(pl) {
    pl.up.k.down = false;
    paws[pl.up.side].down = false;
    pl.up = null;
  }
  function endPlay() {
    if (S.play && S.play.up) {
      releasePlayKey(S.play);
    }
    S.play = null;
  }
  // STOP_HOLD：被按住后仍持续多久算「还在拦着你」（秒）。
  const STOP_HOLD = 1.1;
  // stopping(t)：当前是否处于「猫趴在键盘上不让你打字」的状态。
  function stopping(t) {
    return !!S.stop && t - S.stop.last < STOP_HOLD && S.lying && S.lieAt === 'board' && !S.lying.up;
  }
// ----------------------------------------------------------------------------
// key(code, down)：键盘事件主入口。这是整个文件最热的路径，逻辑分四段：
//   1) 修饰键与唤醒/统计（所有模式都要做）
//   2) 抬起（down=false）：收爪、处理尾巴敲键、F013 的短移优化
//   3) 按下且被拦（blocking）：只做敲击反馈，不真正落键
//   4) 正常按下：空格交给尾巴，其余交给前爪 strike()，再走快捷键
  // ----------------------------------------------------------------------------
  function key(code, down) {
    // 修饰键只更新集合，不影响下面的分支（快捷动作在 shortcut() 里读 S.mods）。
    const t = now();
    if (MODS.has(code)) {
      if (down) {
        S.mods.add(code);
      } else {
        S.mods.delete(code);
      }
    }
    if (down) {
      noteInput('key');
      S.lastUserKey = t;
    }
    // role === 'mouse'：纯鼠标模式，猫不碰键盘，只负责被叫醒。
    if (opts.role === 'mouse') {
      if (down) {
        wake(t);
      }
      return;
    }
    // resolve：把物理键码解析成当前配列下的键帽对象；不认识的键直接忽略。
    const k = keyboard.resolve(code);
    if (!k) {
      return;
    }
    // CapsLock 没有抬起事件（宿主不一定发），这里补一个 120ms 后自动抬起。
    if (down && code === 'CapsLock') {
      setTimeout(() => key(code, false), 120);
    }
    // ---- 抬起分支 ----
    if (!down) {
      // 只有键帽真的按下过、或尾巴正在敲它，才播抬起音。
      if (k.down || tailTap.key === k && tailTap.down) {
        sound.key(code, false);
      }
      // 尾巴敲的键：抬起状态交给尾巴状态机自己收尾。
      if (tailTap.key === k) {
        tailTap.down = false;
        return;
      }
      k.down = false;
      // 从所有爪子的按住栈里摘掉这个键。
      for (const p of Object.values(paws)) {
        p.held = p.held.filter(held => held !== k);
        if (p.key === k) {
// PUDDING-FORK[F013] 上一键已按住超过 0.1s 时直接短移到该键，避免先收爪再伸出。
// 效果：快速连打时爪子不会在两个键之间来回弹，视觉上更连贯。
          // PUDDING-FORK[F013] 上一键已按住超过 0.1s 时直接短移到该键，避免先收爪再伸出。
          const topHeld = p.held[p.held.length - 1];
          if (topHeld && t - (topHeld.pressedAt ?? -100) > 0.1) {
            p.from.copy(p.pos);
            p.key = topHeld;
            p.t0 = t;
            p.dur = clamp(p.pos.distanceTo(keyboard.keyTop(topHeld, ray)) * 0.09, 0.05, 0.1);
            p.down = true;
            p.lift = 1;
            p.liftedAt = -100;
          } else {
            p.down = false;
            p.liftedAt = t;
          }
        }
      }
      return;
    }
// ---- 按下分支 ----
    // 推杯子的小剧场里，用户一按键就打断（猫会装作没事）。
    if (S.scene && S.scene.kind === 'push') {
      endScene(t, true);
    }
    wake(t);
    S.keysQuietSince = t;
    // 该键已经被按住（系统连发）或尾巴正在敲它 → 忽略重复。
    if (k.down || tailTap.key === k && tailTap.down) {
      return;
    }
    sound.key(code, true);
// ---- 被拦住不让打字 ----
    // 仍然让键帽下沉、仍然统计，但不触发爪子落键，也不走快捷键。
    if (blocking()) {
      k.down = true;
      S.lastKey = t;
      S.strokes.push(t);
      if (!opts.privacy) {
        popup(k, t, 1, keyboard.label(code));
      }
// 趴在键盘上且已经趴得很实 → 把「被按住」升级成 stop 状态（顶住键盘）。
      // 第一次进入时冒一个「三道动感线」特效并压扁身体。
      if (S.lying && S.lieAt === 'board' && P.lie.x > 0.6) {
        if (!stopping(t)) {
          S.stop = {
            t0: t,
            last: t
          };
          effect('marks', last.head.clone().add(V(-0.92, 0.7, 0.26)), 0.7, 0.26, V(-0.05, 0.12, 0), 44);
          P.squash.kick(0.2);
        } else {
          S.stop.last = t;
        }
        endPlay();
      }
      return;
    }
    // 空格交给尾巴敲（这是本项目的招牌动作），不占用前爪。
    if (k.code === 'Space' && !S.cross) {
      tailPat(k, t);
      S.strokes.push(t);
      // 0.15 秒内连敲超过 tuning.mashKeys 次 → 加不耐烦（猫讨厌被乱砸键盘）。
      if (S.strokes.filter(s => t - s < 0.15).length >= TUNING.mashKeys) {
        poke(0.3, t);
      }
      return;
    }
// 左手区的键用右爪按、右手区用左爪按（交叉手，视觉上更像真猫）。
    // 正在抓鼠标时右爪被占用，一律改用右爪。
    let side = keyboard.leftHand(code) ? 'R' : 'L';
    if (mousing(t)) {
      side = 'R';
    }
    k.pressedAt = t;
    const paw = strike(k, side, t);
    paw.held.push(k);
    S.strokes.push(t);
    if (S.strokes.filter(s => t - s < 0.15).length >= TUNING.mashKeys) {
      poke(0.3, t);
    }
    if (!opts.privacy) {
      popup(k, t, paw.side, keyboard.label(code));
    }
    shortcut(k.code, code, t, paw);
  }
// tailPat(k, t, physical)：让尾巴去敲某个键。
  // dur 随尾巴已经伸出的程度缩短（reach 越大越快），因为距离更近。
  // physical=true 表示这次敲键由真实按键触发，keyUp 一定会来复位 down；
  // false 表示小剧场里尾巴自己敲的，没有 keyUp，调用方必须当场复位（见 F041）。
  function tailPat(k, t, physical = true) {
    tailTap.from = tailTap.reach;
    tailTap.dur = mix(0.18, 0.07, tailTap.reach);
    tailTap.key = k;
    tailTap.t0 = t;
    tailTap.down = true;
    tailTap.physical = physical;
  }
// strike(k, side, t)：让某只前爪敲下某个键。
// dur 由爪子到键帽的距离决定（0.05~0.1s），所以远处的键看起来更慢。
  // lift 是抬爪高度倍率，随机化避免每次动作一模一样。
  function strike(k, side, t) {
    const paw = paws[side];
    paw.from.copy(paw.pos);
    paw.key = k;
    paw.t0 = t;
    paw.dur = clamp(paw.pos.distanceTo(keyboard.keyTop(k, ray)) * 0.09, 0.05, 0.1);
    paw.down = true;
    paw.lift = mix(0.8, 1.25, Math.random());
    k.down = true;
    S.lastKey = t;
    S.lastPaw = side;
    P.squash.kick(0.35);
    P.pitch.kick(mix(0.65, 1.1, Math.random()));
    return paw;
  }
// shortcut(name, code, t, paw)：按键的「彩蛋」动作。
// Enter  → 用力砸下 + 冲击波
// Backspace 连按 5 次 → 「打错了」抱头
// Cmd/Ctrl+S → 点头（保存成功）
// Cmd/Ctrl+C → 复制出一张小卡片
  // Cmd/Ctrl+V → 卡片飞向目标键（粘贴）
  function shortcut(name, code, t, paw) {
    const mod = S.mods.size > 0;
    if (name === 'Enter') {
      paw.lift = 2.2;
      P.squash.kick(0.5);
      P.desk.kick(0.12);
      effect('bang', keyboard.keyTop(keyboard.resolve(code), V()).add(V(0, 0.12, 0)), 0.2, 0.22, V(0, 0.2, 0), 42);
    // Backspace：1.6 秒内累计 5 次才算「手忙脚乱」，并有 3 秒冷却。
    } else if (name === 'Backspace') {
      S.backs.push(t);
      while (S.backs.length && t - S.backs[0] > 1.6) {
        S.backs.shift();
      }
      if (S.backs.length >= 5 && t - S.lastOops > 3) {
        S.lastOops = t;
        S.backs = [];
        S.act = {
          kind: 'oops',
          t0: t,
          dur: 1.4,
          side: Math.random() < 0.5 ? -1 : 1
        };
        cat.head.getWorldPosition(headLie);
        effect('sweat', headLie.clone().add(V(0.5, 0.35, 0.1)), 1.2, 0.2, V(0, -0.12, 0), 44);
      }
    // Cmd+S：点头 + 绿色对勾。
    } else if (mod && name === 'KeyS') {
      S.act = {
        kind: 'nod',
        t0: t + 0.05,
        dur: 0.7,
        side: 1
      };
      cat.head.getWorldPosition(headLie);
      effect('check', headLie.clone().add(V(-0.55, 0.4, 0.1)), 0.9, 0.2, V(0, 0.2, 0), 44);
    // Cmd+C：把一张「卡片」精灵放到键帽上，等待粘贴。
    } else if (mod && name === 'KeyC') {
      if (S.clip) {
        scene.remove(S.clip.sprite);
      }
      const sprite = fxSprite('card', 44);
      keyboard.keyTop(keyboard.resolve(code), sprite.position);
      S.clip = {
        sprite,
        t0: t,
        from: sprite.position.clone(),
        pasteAt: -1
      };
      scene.add(sprite);
    // Cmd+V：卡片从原位飞向当前键帽；落地时冒对勾（在 update 的 S.clip 段处理）。
    } else if (mod && name === 'KeyV' && S.clip && S.clip.pasteAt < 0) {
      S.clip.pasteAt = t;
      S.clip.from = S.clip.sprite.position.clone();
      S.clip.to = keyboard.keyTop(keyboard.resolve(code), V());
    }
  }
// fxSprite(kind, order)：按特效类型造一个 Sprite。
  // 贴图来自 core.js 的 K.fxTexture，order 决定渲染层级。
  const fxSprite = (kind, order) => {
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: K.fxTexture(kind),
      depthTest: false,
      transparent: true
    }));
    sprite.renderOrder = order;
    return sprite;
  };
  // 怒气标记常驻场景，只在翻脸或受惊时显示（见 update 末尾）。
  const angerMark = fxSprite('anger', 45);
  angerMark.visible = false;
  scene.add(angerMark);
// effect(kind, at, life, size, vel, order)：生成一个会飘散消失的特效。
  // life 是存活秒数，vel 是每秒位移，size 是基础尺寸倍率。
  function effect(kind, at, life, size, vel, order) {
    const sprite = fxSprite(kind, order);
    sprite.position.copy(at);
    scene.add(sprite);
    effects.push({
      kind,
      sprite,
      t0: now(),
      life,
      size,
      from: at.clone(),
      vel
    });
  }
  // slam(t)：尾巴砸桌。一次砸下带 3 团灰尘，并让桌面震一下。
  function slam(t) {
    S.lastSlam = t;
    const tip = cat.tailTip(V());
    tip.y = keyboard.surfaceAt(tip.x, tip.z) + 0.08;
    effect('bang', tip, 0.24, 0.36, V(0, 0.15, 0), 42);
    for (const s of [-1, 0, 1]) {
      effect('dust', tip, 0.5, 0.13 + Math.random() * 0.04, V(s * 0.5 + 0.1, 0.3 + Math.random() * 0.15, 0.1), 41);
    }
    P.desk.kick(0.35);
    P.squash.kick(0.25);
  }
// popup(k, t, side, label)：在键帽上方冒出按键内容气泡。
// 同一个键的气泡只保留一个（先删旧的），避免连打时叠成一堆。
  // 注意：调用方必须已经判断过 opts.privacy。
  function popup(k, t, side, label = k.label) {
    for (let i = popups.length - 1; i >= 0; i--) {
      if (popups[i].key === k) {
        scene.remove(popups[i].sprite);
        popups.splice(i, 1);
      }
    }
    const {
      tex,
      aspect
    } = K.labelTexture(label);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex,
      depthTest: false,
      transparent: true
    }));
    sprite.renderOrder = 40;
    keyboard.keyTop(k, sprite.position).add(V(side * 0.3, 0.2, -0.1));
    sprite.userData.base = sprite.position.clone();
    sprite.userData.aspect = aspect;
    scene.add(sprite);
    popups.push({
      key: k,
      sprite,
      t0: t,
      upAt: null
    });
  }
  // bubble：当前的气泡对话（同一时刻只允许一条）。
  let bubble = null;
  // say(text, dur)：让猫说一句话。文字由 core.js 的 K.bubbleTexture 画成贴图。
  function say(text, dur = 2.6) {
    if (bubble) {
      scene.remove(bubble.sprite);
    }
    const {
      tex,
      aspect
    } = K.bubbleTexture(text);
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex,
      depthTest: false,
      transparent: true
    }));
    sprite.renderOrder = 46;
    scene.add(sprite);
    bubble = {
      sprite,
      aspect,
      t0: now(),
      dur
    };
    S.busyUntil = Math.max(S.busyUntil, now() + 0.6);
  }
  // badge：右上角的常驻状态牌（番茄钟 / 咖啡杯），由 core.js 的 K.badgeTexture 绘制。
  const badge = new THREE.Sprite(new THREE.SpriteMaterial({
    depthTest: false,
    transparent: true
  }));
  badge.renderOrder = 46;
  badge.visible = false;
  scene.add(badge);
// updateTailTap(t, dt)：尾巴敲键的状态机。三个阶段——
//   tapping（挥下）→ landing（刚触到，冒气泡 + 压扁）→ pressing（按住 0.09s）
  // 同时把 tailTap.hover 平滑到目标值，供 cat.updateTail 决定尾巴尖的高度。
  function updateTailTap(t, dt) {
    const k = tailTap.key;
    if (!k) {
      tailTap.reach += (0 - tailTap.reach) * approach(10, dt);
      return;
    }
    const age = t - tailTap.t0;
    const tapping = age < tailTap.dur;
    if (tapping) {
      tailTap.reach = mix(tailTap.from, 1, smooth(0, 1, age / tailTap.dur));
    } else if (tailTap.landAt < tailTap.t0) {
      tailTap.landAt = t;
      P.squash.kick(0.15);
      P.pitch.kick(0.4);
      if (!opts.privacy) {
        popup(k, t, 1);
      }
    }
    // PUDDING-FORK[F041] 兜底：小剧场里的尾巴敲键超过 2 秒还没复位就强制松开。
    // 只对非真实按键生效——用户按住空格超过 2 秒是正常操作，不能在这里打断。
    if (!tapping && tailTap.down && !tailTap.physical && t - tailTap.t0 > 2) {
      tailTap.down = false;
    }
    // 触底后的 0.09 秒内仍算「按住」，这样键帽的下沉动画才看得见。
    const pressing = !tapping && (tailTap.down || t - tailTap.landAt < 0.09);
    k.down = pressing;
    let hover = 0.12;
    if (tapping) {
      hover = 0.12 + Math.sin(age / tailTap.dur * Math.PI) * 0.1 * (1 - tailTap.from);
    } else if (pressing) {
      hover = 0;
    }
    tailTap.hover += (hover - tailTap.hover) * approach(tapping ? 60 : pressing ? 70 : 18, dt);
    // 完全结束后清空，尾巴回到自然摆动的控制权。
    if (!pressing && !tapping && t - tailTap.landAt > 0.8) {
      tailTap.key = null;
      return;
    }
    S.busyUntil = Math.max(S.busyUntil, t + 1);
  }
// pawPose(name, paw, t)：计算这只爪子的「非打字」姿态。
// 返回 [目标点, 弹簧频率] 或 null（null = 交给下面的默认分支）。
// 优先级从高到低：推杯子 → 拍小伙伴 → 趴着 → 抓鼠标 → 舔爪 → 伸懒腰 →
  //                 呼噜颤动 → 睡觉揣手。
  function pawPose(name, paw, t) {
    const sc = S.scene;
    const actU = sc ? (t - sc.t0) / sc.dur : 0;
    if (sc && sc.kind === 'push' && name === 'L') {
      const pose = pushPaw(sc, t);
      if (pose) {
        return pose;
      }
    }
    if (sc && sc.kind === 'swat' && name === sc.paw && actU < 0.6) {
      const arm = cat.arms[paw.side < 0 ? 0 : 1];
      cat.attach(arm.shoulderLocal, arm.shoulder);
      return [ray.copy(arm.shoulder).add(V(paw.side * 0.85, -0.38 + Math.sin(actU / 0.6 * Math.PI) * 0.15, 0.35)), 12];
    }
    const lie = P.lie.x;
    const LS = S.lying;
    // 刚趴下时左爪先落、右爪晚 0.2 秒，看起来像「先后收爪」。
    if (LS && !LS.up && LS.at === 'board' && lie < 0.45) {
      if (t - LS.t0 < (paw.side < 0 ? 0.05 : 0.25)) {
        return null;
      }
      return [ray.copy(LIE.board.loaf.paws[paw.side < 0 ? 0 : 1]), 6];
    }
    if (lie > 0.45) {
      const k = paw.side < 0 ? 0 : 1;
      // 被按住不让打字：左爪死死抵在键盘上，还带一点高频抖动。
      if (k === 0 && stopping(t)) {
        paw.hang = 0;
        paw.aimWant = STOP_AIM;
        paw.elbowWant = STOP_ELBOW;
        return [ray.copy(STOP_ELBOW).add(V(-0.1 + Math.sin(t * 13) * 0.04, 0.49 + Math.sin(t * 26) * 0.02, 0.07)), 7];
      }
      ray.copy(last.paws[k]);
      paw.hang = last.hang[k];
      // 睡梦中蹬腿：给落点叠一层快速衰减的正弦抖动。
      const d = S.dream;
      if (d && d.part === k) {
        const u = (t - d.t0) / 0.9;
        if (u < 1) {
          ray.add(V(Math.sin(u * 26) * 0.05 * (1 - u), Math.max(0, Math.sin(u * 26)) * 0.03 * (1 - u), Math.sin(u * 13) * 0.03 * (1 - u)));
        }
      }
      return [ray, paw.hang > 0.5 ? 3 : 4];
    }
    if (name === 'L' && mousing(t)) {
      return null;
    }
    const act = S.act;
    const actT = act ? (t - act.t0) / act.dur : 0;
    // 舔爪：右爪抬到脸前，跟着 lick() 的节律上下小幅移动。
    if (act && act.kind === 'groom' && name === 'R' && actT > 0.08 && actT < 0.86) {
      cat.head.getWorldPosition(restStage);
      paw.aimWant = GROOM_AIM;
      return [ray.copy(restStage).add(V(0.12, -0.35 + lick(t) * 0.025, 0.5)), 4.5];
    }
    // 伸懒腰：两只前爪向前推出，包络是「起-保-收」的钟形。
    if (sc && sc.kind === 'stretch') {
      const env = smooth(0, 0.3, actU) * (1 - smooth(0.7, 1, actU));
      return [restPaw(paw, ray).add(V(paw.side * 0.08 * env, env * 0.06, env * 0.62)), 2.4];
    }
    // 呼噜：爪子随呼吸节律轻微起伏（左右爪相位差 π）。
    if (S.purr > 0.6 && t - S.lastKey > 1.2 && !sc) {
      const beat = Math.sin(S.breath * Math.PI * 4 + (paw.side < 0 ? 0 : Math.PI));
      return [restPaw(paw, ray).add(V(0, Math.max(0, beat) * 0.07, Math.max(0, beat) * -0.03)), 5];
    }
    // 睡觉揣手（tuck）：两只前爪收到胸前。
    if (S.sleep > 0.5 && S.sleepPose === 'tuck') {
      return [cat.attach(restStage.set(paw.side * 0.13, 0.1, cat.shape.girth * 0.56), ray), 2];
    }
    return null;
  }
// restPaw(paw, out)：爪子的默认休息位——贴着键盘前沿；
  // 键盘被隐藏时（纯鼠标模式）落到桌面上。
  function restPaw(paw, out) {
    const arm = cat.arms[paw.side < 0 ? 0 : 1];
    cat.attach(arm.shoulderLocal, arm.shoulder);
    return out.set(arm.shoulder.x + paw.side * 0.02, keyboard.group.visible ? 0.26 : 0.07, 0.68);
  }
// updatePaw(name, paw, t, dt)：每帧推进一只前爪。
// 分两条路：
//  A) 正在敲键（有目标键且未松开）→ 用「抬起-落下-按住」三段曲线直接算位置，
//     并反推速度灌进弹簧，松手时才有惯性；
  //  B) 空闲 → 由 pawPose 决定目标点，弹簧跟随。
  function updatePaw(name, paw, t, dt) {
    const target = paw.held[paw.held.length - 1];
    // 按住栈里还有没按的键，且爪子已经抬起 → 自动去敲下一个（连打时爪子不停）。
    if (target && !paw.down && t - paw.liftedAt > 0.1 && (name !== 'L' || !mousing(t))) {
      paw.from.copy(paw.pos);
      paw.key = target;
      paw.t0 = t;
      paw.dur = clamp(paw.pos.distanceTo(keyboard.keyTop(target, ray)) * 0.09, 0.05, 0.1);
      paw.down = true;
      paw.lift = 1;
    }
    const k = paw.key;
    const strikeAge = t - paw.t0;
// ---- A) 敲键动画 ----
    // hover：键帽上方 0.12；press：键帽上方 0.07（下沉后的高度）。
    if (k && (paw.down || strikeAge < paw.dur + 0.06)) {
      const top = keyboard.keyTop(k, restStage);
      const hover = ray.copy(top).add(V(0, 0.12, 0));
      const press = top.clone().add(V(0, 0.07, 0));
      // 前半段：从起点平滑移到悬停位，并叠一条抛物线抬升（lift 控制高度）。
      if (strikeAge < paw.dur) {
        const reach = smooth(0, 1, strikeAge / paw.dur);
        paw.pos.lerpVectors(paw.from, hover, reach);
        paw.pos.y += Math.sin(Math.sqrt(reach) * Math.PI) * clamp(paw.from.distanceTo(hover) * 0.3, 0.04, 0.2) * (paw.lift || 1);
      // 后半段：0.035 秒内从悬停位压到按下位。
      } else if (paw.down) {
        paw.pos.lerpVectors(hover, press, clamp((strikeAge - paw.dur) / 0.035, 0, 1));
      // 已松手但动画未结束：缓缓回到悬停位。
      } else {
        paw.pos.lerp(hover, approach(30, dt));
      }
      // 直接把位置写进弹簧的位移，并用差分算速度 → 松手瞬间有惯性拖尾。
      paw.spring.x.copy(paw.pos);
      if (dt > 0) {
        paw.spring.v.subVectors(paw.pos, paw.last).divideScalar(dt).multiplyScalar(0.5);
      }
      paw.last.copy(paw.pos);
      return;
    }
// ---- B) 空闲跟随 ----
// aimDist 是弹簧频率、aimLen 是阻尼比，两者都随「意图」变化：
    // 追鼠标时又硬又快（9Hz），休息时又软又慢（2.4Hz）。
    let aimPt;
    let aimDist = 3.2;
    let aimLen = 0.78;
    paw.hang = 0;
    paw.elbowWant = null;
    paw.aimWant = S.lying && last.aimed ? last.aims[paw.side < 0 ? 0 : 1] : null;
    const pose = pawPose(name, paw, t);
    if (pose) {
      [aimPt, aimDist] = pose;
    } else if (name === 'L' && mousing(t)) {
      aimPt = mouseProp.top(ray);
      aimDist = t - S.lastMouse < 0.05 || S.mouseDown ? 9 : 6;
      aimLen = 0.9;
    } else if (k && t - paw.t0 < 0.45) {
      aimPt = keyboard.keyTop(k, ray).add(V(0, 0.13, 0));
      aimDist = 5;
    } else if (t - S.lastKey < 1.2) {
      aimPt = cat.attach(restStage.set(paw.side * 0.55 * cat.shape.girth, 0.6, cat.shape.girth * 0.44), ray);
      aimDist = 3.6;
    } else {
      aimPt = restPaw(paw, ray);
      aimDist = 2.4;
    }
    // 把本帧的「硬度」写进弹簧并推进一步。
    paw.spring.hz = aimDist;
    paw.spring.damping = aimLen;
    paw.pos.copy(paw.spring.step(aimPt, dt));
    paw.last.copy(paw.pos);
    // limp 是 hang 的平滑版本（抬爪量的慢跟随），避免趴下时爪子瞬移。
    paw.limp += (paw.hang - paw.limp) * approach(3, dt);
    const el = paw.elbow;
    // 肘部 IK 目标：elbowWant 存在时逐渐靠过去；k 是融合权重。
    el.k += ((paw.elbowWant ? 1 : 0) - el.k) * approach(7, dt);
    if (paw.elbowWant) {
      el.at.lerp(paw.elbowWant, el.k < 0.05 ? 1 : approach(9, dt));
    }
    const aim = paw.aim;
    const aimWant = paw.aimWant;
    // 爪面朝向（toes = 指尖方向，top = 爪背方向）同样做平滑。
    aim.k += ((aimWant ? 1 : 0) - aim.k) * approach(7, dt);
    if (aimWant) {
      aim.toes.lerp(aimWant.toes, approach(9, dt));
      aim.top.lerp(aimWant.top, approach(9, dt));
    }
  }
  // screen(p, out)：把世界坐标投影成屏幕像素坐标（用于判断光标是否在猫头附近）。
  function screen(p, out) {
    ray.copy(p).project(camera);
    return out.set((ray.x + 1) / 2 * window.innerWidth, (1 - ray.y) / 2 * window.innerHeight, 0);
  }
  const headEuler = new THREE.Euler();
  const headQuat = new THREE.Quaternion();
// startScene(kind, t, extra)：开始一段「小剧场」。
  // 各类型默认时长：push 7.2s / stretch 2.4s / nudge 2.6s / swat 1s。
  function startScene(kind, t, extra = {}) {
    const dur = {
      push: 7.2,
      stretch: 2.4,
      nudge: 2.6,
      swat: 1
    }[kind];
    S.scene = {
      kind,
      t0: t,
      dur,
      ...extra
    };
    // push 剧场是一串「节拍」（beats），由 planPush 现场编排。
    if (kind === 'push') {
      planPush(S.scene, t, freshPush());
    }
    S.act = null;
    S.busyUntil = Math.max(S.busyUntil, t + S.scene.dur + 1);
  }
// endScene(t, interrupted)：结束小剧场，并决定「事后反应」：
  // 推杯子成功且没被打断 → 心虚地舔爪或慢慢眨眼；被抓住 → 无辜地看向别处。
  function endScene(t, interrupted = false) {
    const sc = S.scene;
    S.scene = null;
    if (!sc) {
      return;
    }
    if (sc.kind === 'push') {
      const fell = S.cupFall || S.cupBackAt;
      S.nextPush = t + (fell ? 600 : 120);
      if (fell && !interrupted) {
        S.act = Math.random() < 0.55 ? {
          kind: 'slowBlink',
          t0: t,
          dur: 1.8,
          side: 1
        } : {
          kind: 'groom',
          t0: t,
          dur: 2.6,
          side: 1
        };
      } else if (sc.caught && !interrupted) {
        S.act = {
          kind: 'look',
          t0: t,
          dur: 2,
          side: -1
        };
      }
    }
  }
  // CUP_EDGE：杯子被推到这个 x 就算掉下桌子；rnd：区间随机。
  const CUP_EDGE = -1.5;
  const rnd = (a, b) => a + Math.random() * (b - a);
  // planPush(sc, t, list)：把 [类型, 时长, 附加字段] 列表编译成带绝对时间的节拍表。
  function planPush(sc, t, list) {
    let at = 0;
    sc.beats = list.map(([kind, dur, extra]) => {
      const b = {
        kind,
        t: at,
        dur,
        ...extra
      };
      at += dur;
      return b;
    });
    sc.t0 = t;
    sc.dur = at;
  }
// freshPush()：随机编排一段「推杯子」剧本——
  // 发现 → 确认 → 伸手 → 悬停 → 试探性轻拍 →（若干次戳）→ 收手装无辜 → 用力推 → 看戏。
  function freshPush() {
    const list = [['notice', rnd(0.9, 1.5)], ['check', rnd(0.6, 1)], ['reach', 0.55], ['hover', rnd(0.3, 0.8)], ['tap', 0.6, {
      d: 0.015,
      slow: true
    }]];
    const n = 1 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      list.push(Math.random() < 0.5 ? ['check', rnd(0.5, 0.9)] : ['hover', rnd(0.2, 0.6)]);
      list.push(['tap', rnd(0.4, 0.5), {
        d: 0.05 + i * 0.035
      }]);
      if (Math.random() < 0.3) {
        list.push(['tap', 0.3, {
          d: 0.04
        }]);
      }
    }
    list.push(['hover', rnd(0.3, 0.6)], ['check', rnd(0.6, 0.9)], ['shove', 0.55], ['watch', 1.2], ['innocent', 1.4]);
    return list;
  }
  // beatOf(sc, t)：查询当前时刻落在哪个节拍，以及该节拍内的归一化进度 u。
  function beatOf(sc, t) {
    const age = t - sc.t0;
    let b = sc.beats[0];
    for (const x of sc.beats) {
      if (x.t <= age) {
        b = x;
      }
    }
    return {
      b,
      u: clamp((age - b.t) / b.dur, 0, 1),
      age
    };
  }
// catchPush(t)：用户按键盘「抓住」了正在推杯子的猫。
  // 只有已经伸手（raised）且处于某些节拍时才判定为抓住，避免误触。
  function catchPush(t) {
    const sc = S.scene;
    if (!sc || sc.kind !== 'push') {
      return false;
    }
    if (sc.caught) {
      return true;
    }
    const {
      b
    } = beatOf(sc, t);
    if (!['reach', 'hover', 'tap', 'check'].includes(b.kind) || !sc.raised) {
      return false;
    }
    sc.caught = t;
    sc.hold = paws.L.pos.clone();
    planPush(sc, t, Math.random() < 0.5 ? [['caught', rnd(0.7, 1.1)], ['shove', 0.4], ['watch', 1.1], ['innocent', 1.4]] : [['caught', rnd(0.7, 1.1)], ['retreat', 1.1]]);
    return true;
  }
// pushPaw(sc, t)：推杯子剧本里左爪的位置。
  // 每个节拍对应一种手部姿态，返回 [目标点, 弹簧频率]。
  function pushPaw(sc, t) {
    const {
      b,
      u
    } = beatOf(sc, t);
    const c = cup.group.position;
    const cupR = cup.radius;
// 第一次进入 tap 节拍时记下当时的杯子 x，之后整个节拍都围绕它戳，
    // 这样即使杯子被推动了，爪子也不会「追着杯子跑」。
    if (b.cx === undefined) {
      b.cx = c.x;
    }
    const contact = headLie.set((b.kind === 'tap' ? b.cx : c.x) + cupR * 0.7 + 0.09, c.y + 0.12, c.z + cupR * 0.7 + 0.06);
    const hover = V(contact.x + 0.07, contact.y + 0.22, contact.z + 0.05);
    const tremble = V(0, Math.sin(t * 9) * 0.008, 0);
    switch (b.kind) {
      case 'reach':
        sc.raised = true;
        return [ray.copy(hover), 5];
      case 'hover':
        return [ray.copy(hover).add(tremble), 6];
      case 'check':
        if (sc.raised) {
          return [ray.copy(hover).add(tremble), 6];
        } else {
          return null;
        }
      case 'tap':
        if (u < (b.slow ? 0.5 : 0.28)) {
          return [ray.copy(contact).add(V(-Math.min(b.d * 0.6, Math.max(0, (b.cx - CUP_EDGE - 0.12) * 0.3)), 0, 0)), b.slow ? 5 : 16];
        }
        return [ray.copy(hover), 5];
      // shove：真正用力推的那一下——先抬高蓄力，再压到杯沿外侧。
      case 'shove':
        if (u < 0.3) {
          return [ray.copy(hover).add(V(0.06, 0.12, 0)), 8];
        }
        return [ray.set(CUP_EDGE - 0.08 + cupR * 0.7 + 0.09, contact.y, contact.z), 13];
      // caught：被抓住，爪子停在原地不敢动。
      case 'caught':
        return [ray.copy(sc.hold), 20];
      case 'retreat':
        return [restPaw(paws.L, ray), 1.6];
      // watch：推完之后盯着杯子看；0.35 之后收手（交给默认分支）。
      case 'watch':
        if (u < 0.35) {
          return [ray.copy(paws.L.pos), 3];
        } else {
          return null;
        }
      default:
        return null;
    }
  }
  // slideCup(dt)：杯子的物理——爪子压住杯沿时被推着走，否则靠惯性滑行并衰减。
  function slideCup(dt) {
    const c = cup.group.position;
    const leftPaw = paws.L.pos;
    const cupRadius = cup.radius;
    const edge = leftPaw.x - 0.09 - cupRadius * 0.7;
    const touching = Math.abs(leftPaw.y - (c.y + 0.12)) < 0.16 && Math.abs(leftPaw.z - c.z - cupRadius * 0.7 - 0.06) < 0.25 && edge < c.x;
    // 爪子与杯沿接触：直接把杯子夹到爪边，并把「挤压速度」记进 S.cupV。
    if (touching && dt > 0) {
      S.cupV = Math.max(-0.9, Math.min(S.cupV || 0, (edge - c.x) / dt));
      c.x = edge;
    } else {
      // 离开接触：按惯性滑行，速度按 exp(-14t) 快速衰减（桌面摩擦很大）。
      c.x += (S.cupV || 0) * dt;
      S.cupV = (S.cupV || 0) * Math.exp(dt * -14);
    }
    cup.group.rotation.z += (clamp(-(S.cupV || 0) * 0.12, 0, 0.22) - cup.group.rotation.z) * approach(14, dt);
// 越过桌沿 → 开始掉落（S.cupFall 记录初速度与起点）。
    // 同时把剧本改写成「看戏 + 装无辜」，这是本项目的名场面。
    if (c.x < CUP_EDGE && !S.cupFall) {
      S.cupFall = {
        t0: now(),
        from: c.clone(),
        vx: Math.min(-0.4, S.cupV || 0)
      };
      S.cupV = 0;
      life.add('pushes');
      const sc = S.scene;
      if (sc && sc.kind === 'push' && sc.beats) {
        const {
          b
        } = beatOf(sc, now());
        if (b.kind !== 'watch' && b.kind !== 'innocent') {
          planPush(sc, now(), [['watch', 1.2], ['innocent', 1.4]]);
        }
      }
    }
  }
  // updateCup(t, dt)：杯子的四种状态——隐藏 / 掉落中 / 等待归位 / 正常。
  function updateCup(t, dt) {
    if (!opts.cup) {
      cup.setOpacity(0);
      return;
    }
    // 掉落：水平匀速 + 垂直自由落体（y 用 t² 项），同时旋转、淡出。
    if (S.cupFall) {
      const f = S.cupFall;
      const fallT = t - f.t0;
      cup.group.position.set(f.from.x + f.vx * fallT, f.from.y - fallT * 4.5 * fallT, f.from.z);
      cup.group.rotation.z = fallT * 4;
      cup.setOpacity(1 - smooth(0.25, 0.6, fallT));
      cup.update(t, 0);
      // 落地瞬间冒一次冲击波（只触发一次，用 f.landed 标记）。
      if (fallT > 0.6 && !f.landed) {
        f.landed = true;
        effect('bang', V(f.from.x - 0.3, f.from.y - 1.3, f.from.z), 0.3, 0.3, V(0, 0.1, 0), 42);
      }
      if (fallT > 0.7) {
        S.cupFall = null;
        S.cupBackAt = t + 90;
        cup.group.rotation.set(0, 0, 0);
      }
      S.busyUntil = Math.max(S.busyUntil, t + 0.5);
      return;
    }
    // 归位等待：杯子隐身 90 秒后自动回到原位（猫假装什么都没发生）。
    if (S.cupBackAt) {
      cup.setOpacity(0);
      if (t > S.cupBackAt && !S.scene) {
        S.cupBackAt = 0;
        S.cupIn = t;
        cup.group.position.copy(cup.home);
      }
      return;
    }
    // 正常：处理滑动、渐显与咖啡液面晃动（速度越快液面越晃）。
    slideCup(dt);
    cup.setOpacity(S.cupIn ? smooth(0, 1, t - S.cupIn) : 1);
    cup.update(t, 1 - clamp(Math.abs(S.cupV || 0) * 5, 0, 1));
  }
  // updateNudge(sc, t)：戳你小剧场——0.2 秒时随机敲一个键（或空格），0.8 秒时喊「喵?」。
  function updateNudge(sc, t) {
    const age = t - sc.t0;
    if (!sc.pressed && age > 0.2) {
      sc.pressed = true;
      if (Math.random() < 0.4) {
        // PUDDING-FORK[F041] 小剧场里的尾巴敲键没有真实 keyUp，必须在这里当场复位，
        // 否则 tailTap.down 会一直为 true，空格键帽永远压着不放（对齐 KeyCat 1.4.0）。
        tailPat(keyboard.resolve('Space'), t, false);
        tailTap.down = false;
      } else {
        const k = keyboard.randomLetter();
        const paw = strike(k, mousing(t) || keyboard.leftHand(k.code) ? 'R' : 'L', t);
        if (!opts.privacy) {
          popup(k, t, paw.side);
        }
        setTimeout(() => {
          k.down = false;
          if (paw.key === k) {
            paw.down = false;
          }
        }, 130);
      }
    }
    if (!sc.said && age > 0.8) {
      sc.said = true;
      say('喵?', 1.8);
    }
  }
  // swatFriend(t)：拍打屏幕上的「小伙伴」（另一只猫），用靠近它的那只爪子。
  function swatFriend(t) {
    const hs = screen(cat.head.getWorldPosition(restStage), V());
    const side = S.friend.x < hs.x ? 'L' : 'R';
    startScene('swat', t, {
      paw: side
    });
    setTimeout(() => post({
      friend: 'swat'
    }), 250);
  }
// ============================================================================
// update(t, dt)：每帧主循环，约 800 行，是整个项目的「大脑」。
// 阅读顺序建议（也对应下面的分段注释）：
//   1) 休眠/清醒判定        6) 视线目标 focus 与注视弹簧
//   2) 输入统计与不耐烦      7) 头/耳/眼/尾的姿态合成
//   3) 好奇心与翻脸          8) 特效/气泡/Z/录制等「表现层」清理
//   4) 休息提醒（nag）       9) 忙碌标记与落盘
//   5) 小剧场与趴卧状态机
// 改动提醒：本函数里所有「写 S.xxx」的地方都在推进状态机，
// 任何一处提前 return 都会让状态卡死，新增分支务必走完尾部。
  // ============================================================================
  function update(t, dt) {
    // idle：距上次输入的秒数（大量逻辑以它为条件）；wall：墙钟毫秒（跨进程/跨休眠可靠）。
    const idle = t - S.lastInput;
    const wall = Date.now();
// pomoOn：距上次 update 的墙钟间隔，夹到 0..5 —— 用来估算「刚才睡了多久」，
    // 避免系统休眠后一次补上巨量 napSec。
    const pomoOn = clamp((wall - S.lastWall) / 1000, 0, 5);
    S.lastWall = wall;
// ---- 1) 休眠判定 ----
    // 空闲超过 sleepAfter 秒且不在抚摸/唠叨中 → 入睡，并随机挑一个睡姿。
    if (!S.asleep && !S.petting && !S.nag && idle > opts.sleepAfter) {
      S.asleep = true;
      const r = Math.random();
      S.sleepPose = r < 0.5 ? 'loaf' : r < 0.75 ? 'curl' : 'tuck';
    }
    // sprawlAfter：睡太久之后（默认 3 分钟）翻成「摊平在键盘上」的姿势。
    if (S.asleep && TUNING.sprawlAfter > 0 && idle > opts.sleepAfter + TUNING.sprawlAfter * 60 && opts.role !== 'mouse') {
      S.sleepPose = 'board';
    }
    // sleep 用弹簧趋近：入睡慢（1.2Hz）、醒来快（6Hz），所以醒来是「弹起来」的。
    S.sleep += ((S.asleep ? 1 : 0) - S.sleep) * approach(S.asleep ? 1.2 : 6, dt);
    // 睡着时累计时长（napSec），供 life.js 的成就统计。
    if (S.asleep) {
      life.add('napSec', pomoOn);
    }
    if (S.petting) {
      S.petUntil = t + 0.25;
    }
    // pet：本帧是否在被抚摸（petUntil 有 0.25s 宽限）。
    const pet = t < S.petUntil;
    // 抚摸累计时长与亲密度（10 秒摸满 = +1 亲密）。
    if (S.petting) {
      life.add('petSec', dt);
      life.addBond(dt / 10);
    }
    // ---- 各子模块推进 ----
    keyboard.update(dt);
    mouseProp.update(dt, S.buttons);
    updateCup(t, dt);
    updatePaw('L', paws.L, t, dt);
    updatePaw('R', paws.R, t, dt);
    updateTailTap(t, dt);
    // 只保留最近 2 秒的按键时刻。
    while (S.strokes.length && t - S.strokes[0] > 2) {
      S.strokes.shift();
    }
// busyness：0..1 的打字强度（2 秒内 8 键即满）。
    // excite 由「打字强度」与「是否在用鼠标」驱动，并按 1.5 秒时间常数衰减。
    const busyness = clamp(S.strokes.length / 8, 0, 1);
    S.excite = Math.max(S.excite * Math.exp(-dt / 1.5), busyness, mousing(t) ? 0.6 : 0);
    // 打字速率超过 tuning.typeRate 时持续加不耐烦；等级越高容忍越久（见 petLimit）。
    const level = life.level().level;
    const rate = S.strokes.length / 2;
    if (rate > TUNING.typeRate) {
      poke((rate - TUNING.typeRate) * 0.05 * dt, t);
    }
    if (S.petting && S.petStart >= 0 && S.purr < 0.2 && t - S.petStart > TUNING.petLimit * (1 + (level - 1) * 0.25)) {
      poke(dt * 0.3, t);
    }
    // 2 秒没被惹 → 不耐烦按 calmRate 缓慢消退。
    if (t - (S.lastPoke || 0) > 2) {
      S.annoy = Math.max(0, S.annoy - TUNING.calmRate / 100 * dt);
    }
// ---- 3) 翻脸判定 ----
// 超过 crossAt 阈值 → 翻脸（捶桌）；掉到 42% 以下且已持续 3 秒 → 消气。
    // 42% 的滞回区间避免在阈值附近反复横跳。
    const crossAt = TUNING.crossAt / 100;
    if (!S.cross && S.annoy >= crossAt) {
      S.cross = true;
      S.crossSince = t;
      S.thumpPhase = 0;
      S.act = null;
      if (S.scene) {
        endScene(t, true);
      }
    }
    if (S.cross && S.annoy < crossAt * 0.42 && t - S.crossSince > 3) {
      S.cross = false;
    }
    // 睡着时不生气。
    if (S.asleep) {
      S.cross = false;
    }
    // 鼠标速度 = 最近 0.2 秒位移总和 / 0.2（像素/秒）。
    while (S.moves.length && t - S.moves[0][0] > 0.2) {
      S.moves.shift();
    }
    S.mouseSpeed = S.moves.reduce((sum, m) => sum + m[1], 0) / 0.2;
    // 甩鼠标超过 curiousSpeed → 进入好奇状态，持续 curiousHold 秒。
    if (TUNING.curiousOn && !S.asleep && S.mouseSpeed > TUNING.curiousSpeed) {
      S.curiousUntil = t + TUNING.curiousHold;
    }
    // curiousNow：当前是否好奇；curious / cross 都是弹簧平滑后的 0..1。
    const curiousNow = t < S.curiousUntil && !S.asleep;
    P.curious.step(curiousNow ? 1 : 0, dt);
    const curious = clamp(P.curious.x, 0, 1);
    P.cross.step(S.cross && !curiousNow ? 1 : 0, dt);
    const cross = clamp(P.cross.x, 0, 1);
    if (S.cross || curiousNow) {
      S.busyUntil = Math.max(S.busyUntil, t + 1);
    }
// ---- 4) 休息提醒 ----
// 连续工作超过 breakAfter 分钟且最近 10 秒还在动 → 开始唠叨，
    // 之后每 40 秒催一次；用户离开 45 秒算「休息了」，超过 180 秒算「猫放弃了」。
    const quiet = false;
    if (!S.nag && TUNING.breakAfter > 0 && !quiet && !S.asleep && opts.role !== 'mouse' && wall - S.workStart > TUNING.breakAfter * 60000 && wall - S.lastInputWall < 10000) {
      S.nag = {
        t0: t,
        lastSay: t
      };
      if (S.scene) {
        endScene(t, true);
      }
      say(['起来活动一下吧', '该休息一下啦', '眼睛也要休息哦'][Math.floor(Math.random() * 3)], 4);
    }
    if (S.nag) {
      if (t - S.nag.lastSay > 40 && t - S.lastUserKey < 5) {
        S.nag.lastSay = t;
        say(['休息一下嘛', '喵！起来走走', '不让你打字了'][Math.floor(Math.random() * 3)], 3);
      }
      // 离开 45 秒 → 认为真的去休息了（给奖励）。
      if (idle > 45) {
        endNag('rested', t);
      } else if (t - S.nag.t0 > 180) {
        endNag('gaveup', t);
      }
      S.busyUntil = Math.max(S.busyUntil, t + 1);
    }
    // 深夜模式：nightAt 支持 21..26（跨零点），所以小时数 <12 时 +24 再比较。
    const hours = new Date().getHours() + new Date().getMinutes() / 60;
    const night = TUNING.nightOn && (hours < 12 ? hours + 24 : hours) >= TUNING.nightAt && hours < 6 + (hours < 12 ? 0 : 24) && wall - S.lastInputWall < 60000 && !S.asleep;
    if (night) {
      if (t > S.nextNightYawn) {
        S.nextNightYawn = t + 70 + Math.random() * 80;
        S.yawnAt = t;
      }
      if (wall - S.nightSaidAt > 1800000) {
        S.nightSaidAt = wall;
        say('该睡觉啦', 3);
      }
    }
    // rollWant：保留位（当前恒为 false，用于将来「打滚」动作）。
    const rollWant = false;
    // sulking：还在生气（被冷落太久）；连续摸 3 秒就原谅你。
    const sulking = t < S.sulkUntil;
    if (sulking && S.petting) {
      S.sulkPet += dt;
      if (S.sulkPet > 3) {
        S.sulkUntil = 0;
        say('好吧，原谅你了', 2.4);
        heart(t);
      }
    }
    // 打哈欠：yawnAt 到期就起一段 2.4 秒的哈欠，并预约 7 秒内的伸懒腰。
    if (S.yawnAt && t > S.yawnAt) {
      S.yawnAt = 0;
      S.yawn = {
        t0: t,
        dur: 2.4
      };
      S.stretchUntil = t + 7;
    }
    // yawnOpen：哈欠张开度 0..1，两端平滑、中段带轻微颤抖（正弦高频叠加）。
    let yawnOpen = 0;
    if (S.yawn) {
      const left = (t - S.yawn.t0) / S.yawn.dur;
      if (left >= 1) {
        S.yawn = null;
      } else {
        yawnOpen = smooth(0, 0.25, left) * (1 - smooth(0.75, 1, left)) * (1 + Math.sin(t * 22) * 0.05 * smooth(0.3, 0.45, left) * (1 - smooth(0.6, 0.75, left)));
      }
      S.busyUntil = Math.max(S.busyUntil, t + 0.5);
    }
    // 把张开度交给 cat.js 驱动下巴/舌头/獠牙的显隐。
    cat.setYawn(yawnOpen);
    // 哈欠结束后、安静 1.2 秒且没在趴着 → 顺势伸个懒腰。
    if (!S.yawn && t < S.stretchUntil && !S.scene && idle > 1.2 && !S.asleep && !S.lying && !S.nag) {
      S.stretchUntil = 0;
      startScene('stretch', t);
    }
    // 小剧场到期自动结束。
    let sc = S.scene;
    if (sc && t > sc.t0 + sc.dur) {
      endScene(t);
      sc = null;
    }
    if (sc && sc.kind === 'nudge') {
      updateNudge(sc, t);
    }
// ---- 5) 趴卧状态机 ----
// 需要趴下的两种情形：在唠叨（压住键盘不让你打字），或睡成 'board' 姿势。
    // lieWant 与当前姿态不一致且身体还没躺下去时，先不切（等上一段过渡完成）。
    let lieWant = null;
    if (S.nag || S.asleep && S.sleepPose === 'board') {
      lieWant = 'board';
    }
    if (lieWant && lieWant !== S.lieAt && P.lie.x > 0.05) {
      lieWant = null;
    } else if (lieWant) {
      S.lieAt = lieWant;
    }
    if (lieWant && (!S.lying || S.lying.up)) {
      S.lying = {
        at: lieWant,
        t0: t,
        calm: S.asleep
      };
    }
    const LS = S.lying;
    // act：趴下目标（0 起身 / 1 趴下）；shift：趴稳后身体重心前移。
    let act = 0;
    let shift = 0;
    if (LS && lieWant) {
      const landT = t - LS.t0;
      act = landT >= LAND_ACT[LS.at] ? 1 : 0;
      P.lie.hz = 1.4;
      P.lie.damping = 0.85;
      // 身体躺到 0.9 时补一次挤压反馈（「噗」地趴下）。
      if (!LS.landed && P.lie.x > 0.9) {
        LS.landed = t;
        P.squash.kick(0.25);
      }
      shift = LS.landed && (LS.calm || t - LS.landed > LAND_CALM) ? 1 : 0;
      if (!LS.landed || t - LS.landed < 1) {
        S.sleep = Math.min(S.sleep, 0.3);
      }
    // 起身分支：melt 已经化开的程度决定起身动画是否播放。
    } else if (LS) {
      LS.up = true;
      P.lie.hz = 1.1;
      P.lie.damping = 0.85;
      act = P.melt.x > 0.3 ? 1 : 0;
      if (P.lie.x < 0.02) {
        if (LS.at === 'board' && !S.asleep) {
          S.stretchUntil = t + 4;
        }
        S.lying = null;
      }
    }
    // 四条弹簧同步推进：lie（趴下）、melt（化开）、doze（打盹）、tailLie（尾巴滞后）。
    P.lie.step(act, dt);
    P.melt.hz = shift > P.melt.x ? 0.3 : 1.8;
    P.melt.step(shift, dt);
    P.doze.step(S.asleep ? 1 : 0, dt);
    P.tailLie.step(P.lie.x, dt);
    // lie 允许略超 1（1.12），让趴姿有轻微过冲。
    const lie = clamp(P.lie.x, 0, 1.12);
    if (S.lying) {
      S.busyUntil = Math.max(S.busyUntil, t + 0.5);
    }
    sc = S.scene;
    const scU = sc ? (t - sc.t0) / sc.dur : 0;
    // hs：猫头的屏幕坐标，下面多处用它做距离判断（只算一次）。
    const hs = screen(cat.head.getWorldPosition(restStage), V());
    // rubCursor：3 级以上、光标停在猫头 85px 内超过 1.2 秒 → 猫主动蹭你的光标。
    S.rubCursor = level >= 3 && !pet && !S.asleep && !S.cross && !sc && S.cursor && t - S.cursorSeen > 1.2 && Math.hypot(S.cursor.x - hs.x, S.cursor.y - hs.y) < 85 && !sulking;
    // purring：被摸够时间（purrAfter）或自动蹭手 → 开始呼噜。
    const purring = pet && !S.cross && S.petStart >= 0 && t - S.petStart > TUNING.purrAfter && !sulking || S.rubCursor;
    P.purr.step(purring ? 1 : 0, dt);
    S.purr = clamp(P.purr.x, 0, 1);
    // 呼吸相位：呼噜时呼吸略慢（0.45→0.38 Hz）。
    S.breath += dt * mix(0.45, 0.38, S.purr);
    // ---- 音频参数同步（sound.js 只负责发声，开关都在这里）----
    sound.enabled = opts.sound;
    sound.keys = opts.keySound;
    sound.volume = opts.volume;
    sound.purr(S.purr, S.breath);
    // 呼噜够响时定期冒爱心。
    if (S.purr > 0.7 && t > S.nextHeart) {
      S.nextHeart = t + 1.4;
      heart(t, 0.16);
    }
    if (S.purr > 0.02) {
      S.busyUntil = Math.max(S.busyUntil, t + 0.5);
    }
    // blinkAsk：抚摸时被「回眨眼」——按 tuning.blinkBack 概率慢眨眼，否则撇开头。
    if (S.blinkAskAt && t > S.blinkAskAt) {
      S.blinkAskAt = 0;
      if (Math.random() < clamp(TUNING.blinkBack / 100 + (level - 1) * 0.08, 0, 0.98) && !sulking) {
        S.act = {
          kind: 'slowBlink',
          t0: t,
          dur: 1.8,
          side: 1
        };
        heart(t);
        life.add('blinks');
        life.addBond(2);
      } else {
        S.act = {
          kind: 'look',
          t0: t,
          dur: 2.2,
          side: Math.random() < 0.5 ? -1 : 1
        };
      }
    }
    // ---- 6) 空闲小动作与视线 ----
    const idleFor = t - S.lastInput;
    // friendNear：屏幕上另一只猫是否在附近（±520 / ±300 像素内）。
    const friendNear = S.friend && Math.abs(S.friend.x - hs.x) < 520 && Math.abs(S.friend.y - hs.y) < 300;
    if (S.act && t > S.act.t0 + S.act.dur) {
      S.act = null;
    }
// 满足一堆「现在可以搞事」的条件后，随机挑一件事做：
// 推杯子（25%）/ 拍小伙伴 / 普通小动作（tilt、ear、slowBlink、look、tail、groom）。
    // 空闲超过 40 秒会把「打哈欠」也加进候选池。
    if (!S.act && !sc && t > S.nextAct && idleFor > 2.5 && !S.asleep && !pet && !S.cross && !curiousNow && !rollWant && !S.nag && !sulking) {
      S.nextAct = t + 4 + Math.random() * 5;
      const roll = Math.random();
      if (opts.cup && !S.cupFall && !S.cupBackAt && idleFor > 20 && t > S.nextPush && roll < 0.25 && opts.role !== 'keys') {
        startScene('push', t);
      } else if (friendNear && roll >= 0.32 && roll < 0.55) {
        if (Math.random() < 0.6) {
          swatFriend(t);
        } else {
          S.act = {
            kind: 'slowBlink',
            t0: t,
            dur: 1.6,
            side: 1
          };
          post({
            friend: 'blink'
          });
        }
      } else {
        // 小动作候选表：tilt 出现两次，所以歪头概率是其它动作的两倍。
        const IDLE_ACTS = ['tilt', 'tilt', 'ear', 'slowBlink', 'look', 'tail', 'groom'];
        if (idleFor > 40) {
          IDLE_ACTS.push('yawn');
        }
        const pick = IDLE_ACTS[Math.floor(Math.random() * IDLE_ACTS.length)];
        if (pick === 'yawn') {
          S.yawnAt = t;
        } else {
          S.act = {
            kind: pick,
            t0: t,
            // 各小动作的时长表（秒）。
            dur: {
              tilt: 1.8,
              ear: 0.4,
              slowBlink: 1.4,
              look: 2.2,
              tail: 1,
              groom: 2.6
            }[pick],
            side: Math.random() < 0.5 ? -1 : 1
          };
        }
      }
      S.busyUntil = Math.max(S.busyUntil, t + (S.act ? S.act.dur : 1) + 0.8);
    }
    // 「想你了」：needyAfter 分钟内没打字、但 5 秒内动过鼠标 → 过来戳你。
    if (!sc && TUNING.needyAfter > 0 && !rollWant && !S.asleep && !S.nag && opts.role !== 'mouse' && t - S.lastMouse < 5 && t - S.keysQuietSince > TUNING.needyAfter * 60 && t > S.nextNudge) {
      S.nextNudge = t + TUNING.needyAfter * 60;
      S.keysQuietSince = t;
      startScene('nudge', t);
    }
    sc = S.scene;
// hogging：当前小动作；breathe：其归一化进度；actEnv：两端平滑的包络。
    // scEnv：小剧场进度的包络。striking：正在敲键的那只爪子（可能没有）。
    const hogging = S.act;
    const breathe = hogging ? (t - hogging.t0) / hogging.dur : 0;
    const actEnv = hogging && breathe >= 0 ? smooth(0, 0.25, breathe) * (1 - smooth(0.7, 1, breathe)) : 0;
    const scEnv = sc ? smooth(0, 0.15, scU) * (1 - smooth(0.85, 1, scU)) : 0;
    const striking = Object.values(paws).find(p => p.key && (p.down || t - p.t0 < 0.3));
    // L：身体左右偏移目标；lieBreath：趴下时的呼吸起伏；staring：凝视/专注。
    let L = 0;
    let lieBreath = 0;
    let staring = 0;
    // push：推杯子剧本的当前节拍；pushing：是否处于「伸手」阶段。
    const push = sc && sc.kind === 'push' ? beatOf(sc, t) : null;
    const pushing = push && sc.raised && ['reach', 'hover', 'tap', 'check', 'shove', 'caught', 'watch'].includes(push.b.kind);
    // 抓鼠标或伸手推杯子 → 身体压向那一侧（前爪伸出去的配重）。
    if (mousing(t) || pushing) {
      L = (paws.L.pos.x - cat.home.x + 0.3) * 0.45;
      lieBreath = 0.1;
      staring = 0.07;
    // 正在敲键 → 身体朝那只爪子的肩点倾斜。
    } else if (striking) {
      const arm = cat.arms[striking.side < 0 ? 0 : 1];
      L = (keyboard.keyTop(striking.key, restStage).x - cat.home.x - arm.shoulderLocal.x) * 0.32;
      lieBreath = 0.16;
    }
    // 刚打完字 → 呼吸与凝视都略加强（专注感）。
    if (t - S.lastKey < 1.2) {
      lieBreath = Math.max(lieBreath, 0.12 + busyness * 0.06);
      staring = Math.max(staring, 0.09 + busyness * 0.04);
    }
    // 睡眠、好奇、打哈欠都会微调呼吸与凝视。
    lieBreath += S.sleep * 0.1;
    staring += S.sleep * 0.08;
    staring -= yawnOpen * 0.07;
    if (S.sleepPose === 'curl') {
      staring += S.sleep * 0.06;
    }
    lieBreath += curious * 0.06;
    staring -= curious * 0.04;
    // 每隔 5~12 秒随机换一次坐姿侧倾（-0.07..0.07），30% 概率回正。
    if (t > S.nextLean) {
      S.nextLean = t + mix(5, 12, Math.random());
      S.lean = Math.random() < 0.3 ? 0 : mix(-0.07, 0.07, Math.random());
    }
    // 只有「完全空闲」时才叠加侧倾，否则动作会被干扰。
    if (!sc && !S.lying && !mousing(t) && t - S.lastKey > 2) {
      L += S.lean;
    }
    // 尾巴敲键时身体也跟着前倾一点。
    L += smooth(0, 1, tailTap.reach) * 0.06;
    // winter：冬天（节日装扮开启且有围巾）时猫会缩一点。
    const winter = opts.festival && life.winter() && opts.outfit !== 'none';
    if (winter) {
      staring += 0.03;
    }
    // 伸懒腰小剧场里，呼吸与前倾都加大。
    if (sc && sc.kind === 'stretch') {
      lieBreath += scEnv * 0.3;
      staring += scEnv * 0.12;
    }
// lx：是否处于「趴在键盘上不让你打字」的状态（唠叨 + 已趴稳 + 已化开）。
    // 满足后启动「玩键盘」：爪子随机乱按，模拟猫踩键盘。
    const lx = !!S.nag && !!S.lying && !!S.lying.landed && !S.lying.up && S.lieAt === 'board' && !!(P.melt.x > 0.85);
    if (lx && !S.play && t - S.lastUserKey > 6 && t - S.lying.landed > 8 && t > S.nextPlay) {
      S.play = {
        t0: t,
        dur: 2.6,
        next: t + 0.15,
        side: 'L',
        up: null
      };
      S.nextPlay = t + mix(14, 22, Math.random());
    }
// 玩键盘：每 0.15~0.24 秒换一只爪子敲一个「够得着」的随机键。
    // 30 次尝试内找不到够得着的键就跳过这一拍。
    if (S.play) {
      const play = S.play;
      if (play.up && (t > play.up.at || !lx)) {
        releasePlayKey(play);
      }
      if (!lx || t - play.t0 > play.dur) {
        if (!play.up) {
          S.play = null;
        }
      } else if (t >= play.next && !play.up) {
        const pawNear = last.paws[play.side === 'L' ? 0 : 1];
        let keyHit = null;
        for (let tryI = 0; tryI < 30 && !keyHit; tryI++) {
          const letter = keyboard.randomLetter();
          if (keyboard.keyTop(letter, headLie).distanceTo(pawNear) < 0.32 && !letter.down) {
            keyHit = letter;
          }
        }
        if (keyHit) {
          // 临时保存 lastKey，避免猫的玩耍被当成用户打字（会影响不耐烦与节流）。
          const lastKey = S.lastKey;
          strike(keyHit, play.side, t);
          S.lastKey = lastKey;
          paws[play.side].lift = 1.6;
          if (!opts.privacy) {
            popup(keyHit, t, play.side === 'L' ? -1 : 1);
          }
          play.up = {
            k: keyHit,
            side: play.side,
            at: t + 0.09
          };
        }
        play.side = play.side === 'L' ? 'R' : 'L';
        play.next = t + mix(0.15, 0.24, Math.random());
      }
      S.busyUntil = Math.max(S.busyUntil, t + 0.5);
    }
    // 刚趴下的 0.9 秒内额外加深呼吸（「叹气」）。
    if (S.lying && !S.lying.up && S.lieAt === 'board' && t - S.lying.t0 < LAND_ACT.board + 0.3) {
      lieBreath += smooth(0, 0.3, t - S.lying.t0) * 0.3;
    }
    // hunt：狩猎专注——推杯子剧本的前半段会拉满。
    P.hunt.step(push && ['notice', 'reach', 'hover', 'tap', 'shove'].includes(push.b.kind) ? 1 : 0, dt);
    const hunt = clamp(P.hunt.x, 0, 1);
    lieBreath += hunt * 0.06;
    staring += hunt * 0.04;
    // 看戏时身体前倾、头略低。
    if (push && push.b.kind === 'watch') {
      lieBreath += 0.16;
      L -= 0.12;
    }
    const caught = push && push.b.kind === 'caught';
    const innocent = push && push.b.kind === 'innocent';
    // 呼噜时凝视点带极细微抖动（避免眼神死板）。
    if (S.purr > 0.6) {
      staring += Math.sin(S.breath * Math.PI * 4) * 0.015;
    }
    // 四条姿态弹簧落位：重心、驼背、压扁、抽动。
    P.shift.step(L, dt);
    P.hunch.step(lieBreath, dt);
    P.squash.step(staring, dt);
    P.flinch.step(0, dt);
    // 坐姿呼吸相位与耳朵随呼吸的微动。
    S.breathSit += dt * mix(2.1, 1.1, S.sleep);
    const earsBack = Math.sin(S.breathSit) * mix(0.012, 0.02, S.sleep);
// ---- 7) 姿态合成：把弹簧值写进 cat.js 的骨架 ----
    // bend.x/z/squash 是 cat.js 骨架求解的三个输入（左右弯、前后弯、压扁）。
    cat.bend.x = P.shift.x;
    cat.bend.z = P.hunch.x;
    cat.bend.squash = P.squash.x - P.flinch.x * 0.1;
    // tw：当前趴卧姿态表；closed：化开程度；dilate：本帧的姿态插值结果。
    const tw = LIE[S.lieAt];
    const closed = clamp(P.melt.x, 0, 1);
    const dilate = poseNow(tw, closed, clamp(P.doze.x, 0, 1), !!S.lying && !!S.lying.calm);
    // 身体整体位置 = home + 呼噜时的高频微抖（150 rad/s ≈ 24Hz，肉眼像震颤）。
    cat.body.position.copy(cat.home);
    cat.body.position.x += S.purr > 0.3 ? Math.sin(t * 150) * 0.003 * S.purr : 0;
    // 把趴下程度交给 cat.js（它内部会据此混合骨架与尾巴）。
    cat.lying.amount = clamp(lie, 0, 1.08);
    // 翻脸且已趴下：尾巴叠一层「捶桌」抬升，越靠尾尖幅度越大（w^1.4）。
    if (cross > 0.01 && lie > 0.05) {
      dilate.tail.forEach((q, i) => {
        const w = (i + 1) / dilate.tail.length;
        headLie.copy(THUMP_LIE[i]);
        headLie.y += S.thumpLift * 0.9 * w ** 1.4;
        headLie.x -= S.thumpLift * 0.18 * w ** 2;
        q.lerp(headLie, cross);
      });
    }
    // 把绝对姿态转成相对猫身的局部姿态并写入 cat.lying。
    shapeLying(dilate, tw.lead, cat.body.position);
    // 趴姿呼吸：胸腔缩放 kF/kS 随呼吸起伏（kS 只跟 40%，避免肩部抖得夸张）。
    S.breathLie += dt * mix(3.2, 2.3, S.sleep);
    const lift = Math.sin(S.breathLie) * mix(0.02, 0.035, S.sleep);
    for (const k of [0, 1]) {
      cat.lying.kF[k] *= 1 + lift;
      cat.lying.kS[k] *= 1 + lift * 0.4;
    }
    // up：起身程度（1 = 完全坐着）。坐着时身体随呼吸轻微起伏与侧倾。
    const up = 1 - clamp(lie, 0, 1);
    cat.body.rotation.set(S.sleep * 0.05 * up, 0, -P.shift.x * 0.06 * up);
    cat.body.scale.set(1 + earsBack * 0.4 * up, 1 + earsBack * up, 1 + earsBack * 0.4 * up);
    // 求解骨架（cat.bendBody 重建脊柱），再摆头（cat.placeHead）。
    cat.bendBody();
    cat.placeHead();
    // 键盘配重：趴着时把前爪与下巴的重量压在键盘上，键帽会被压得微微下沉。
    const atKeys = S.lying && S.lieAt === 'board';
    const weights = atKeys ? [paws.L, paws.R].filter(p => p.pos.y < 0.32 && !p.key).map(p => p.pos) : [];
    if (atKeys && lie > 0.6) {
      for (const [chinPt, chinOff] of chinAt.map((chin, chinI) => [chin, (chinI - 1) * 0.13])) {
        weights.push(chinPt.set(dilate.head.x + chinOff, 0, dilate.head.z - 0.08));
      }
    }
    // keyboard.weigh(0, 0, weights)：把一组世界坐标的「配重点」交给键盘。
    keyboard.weigh(0, 0, weights);
    const headScreen = hs;
// ---- 视线目标 focus（屏幕像素坐标，null = 看向镜头/用户）----
    // 优先级：趴键盘 → 推杯子 → 看杯子掉 → 打字键 → 尾巴敲的键 → 小伙伴 → 光标。
    let focus = null;
    const lastPaw = paws[S.lastPaw];
    // typing：最近 5 秒内真的在打字的那只爪子（用它正在按的键当视线目标）。
    const typing = lastPaw.key && (lastPaw.down || S.lastKey > S.cursorSeen) && t - S.lastKey < 5 ? lastPaw : null;
    // leanBoard：趴在键盘上但还没完全化开 → 盯着键盘前沿看（像是在看屏幕）。
    const leanBoard = !!S.lying && !S.lying.up && S.lieAt === 'board' && !S.lying.calm && !!(closed < 0.5);
    if (leanBoard) {
      focus = screen(restStage.set(0.1, 0.24, 1.05), V());
    } else if (push && ['notice', 'reach', 'hover', 'tap', 'shove'].includes(push.b.kind)) {
      focus = screen(cup.group.position, V());
    } else if (push && push.b.kind === 'watch') {
      focus = screen(S.cupFall ? cup.group.position : restStage.copy(cup.group.position).setY(-0.6), V());
    } else if (typing) {
      focus = screen(keyboard.keyTop(typing.key, restStage), V());
    } else if (tailTap.key && t - tailTap.t0 < 0.6) {
      focus = screen(tailTap.tip, V());
    } else if (S.friend && friendNear && t - S.cursorSeen > 4 && !S.nag) {
      focus = V(S.friend.x, S.friend.y, 0);
    } else if (S.cursor) {
      focus = V(S.cursor.x, S.cursor.y, 0);
    }
    // atYou：这些情形下猫应该「看着你」而不是看某个物件（focus 置空）。
    const atYou = push && ['check', 'caught', 'innocent'].includes(push.b.kind) || sc && sc.kind === 'nudge' && t - sc.t0 > 0.7 || S.nag && t - S.lastKey > 0.6 && !leanBoard || stopping(t);
    if (atYou) {
      focus = null;
    }
    // 把屏幕坐标差归一化成 -1..1 的注视方向；260/220 是「满偏」所需的像素距离。
    let focusX = 0;
    let focusY = 0;
    if (focus) {
      focusX = clamp((focus.x - headScreen.x) / 260, -1, 1);
      focusY = clamp((focus.y - headScreen.y) / 220, -1, 1);
    }
    // look 小动作时，视线被强行拉向动作指定的一侧。
    if (hogging && hogging.kind === 'look') {
      focusX = mix(focusX, hogging.side * 0.8, actEnv);
      focusY = mix(focusY, -0.3, actEnv);
    }
    // 被摸或快睡着时，视线收敛（眼神变散）。
    if (pet || S.sleep > 0.5) {
      focusX *= 0.2;
      focusY *= 0.2;
    }
    // 注视弹簧推进（7Hz，很跟手）。
    P.gazeX.step(focusX, dt);
    P.gazeY.step(focusY, dt);
    // shake：刚被吵醒的 0.6 秒内头部左右快速甩动（起床气）。
    const shake = t - S.wakeAt < 0.6 ? Math.sin((t - S.wakeAt) * 34) * 0.22 * (1 - (t - S.wakeAt) / 0.6) : 0;
// ---- 头部与五官 ----
    // rub：抚摸强度平滑值；rubWave：抚摸时的头部小幅画圈；petSide：摸的是左边还是右边。
    const rubbing = pet || S.rubCursor;
    S.rub += ((rubbing ? 1 : 0) - S.rub) * approach(8, dt);
    const rubWave = Math.sin(t * 7.5) * 0.09 * S.rub;
    const petSide = clamp(S.rubCursor ? (S.cursor.x - hs.x) / 90 : S.petX, -1, 1);
    // huffing：生气程度（含被冷落的 0.8 底噪）；huff：赌气时把头撇向反方向。
    const huffing = Math.max(cross, sulking ? 0.8 : 0);
    const huff = huffing * (focusX >= 0 ? -1 : 1) * 0.32;
    // follow：好奇时视线跟随更强；licking：正在舔爪的包络。
    const follow = mix(0.3, 0.5, curious);
    const licking = hogging && hogging.kind === 'groom' ? actEnv : 0;
    // yaw：左右转（视线跟随 / 赌气 / 被摸时蹭手 / 舔爪时低头）。
    P.yaw.step(mix(focusX * follow, huff, huffing) + petSide * 0.18 * S.rub + licking * 0.14, dt);
    // nod：点头量（nod 动作、伸懒腰、舔爪各自贡献）。
    let nod = 0;
    if (hogging && hogging.kind === 'nod') {
      nod = Math.sin(clamp(breathe, 0, 1) * Math.PI * 2) * 0.22;
    }
    if (sc && sc.kind === 'stretch') {
      nod -= scEnv * 0.12;
    }
    if (licking) {
      nod += (0.16 + lick(t) * 0.1) * licking;
    }
    // 舔舌头的露出量：动作包络与舔舐节律相乘，两者都到位才伸出来。
    cat.setLick(smooth(0.4, 0.8, licking) * smooth(0.3, 0.9, lick(t)));
    // pitch：俯仰 = 视线 + 驼背 + 抓鼠标 + 睡觉 + 翻脸 - 打哈欠 + 点头。
    P.pitch.step(focusY * mix(0.12, 0.22, curious) * (1 - huffing) - 0.28 + P.hunch.x * 0.5 + (mousing(t) ? 0.06 : 0) + S.sleep * 0.5 + cross * 0.08 - yawnOpen * 0.5 + nod, dt);
    // roll2：侧倾量，多个来源叠加（敲键、歪头、oops、好奇、睡姿、抚摸、舔爪）。
    let roll2 = 0;
    if (striking) {
      roll2 = clamp(P.shift.x * 1.2, -0.18, 0.18);
    }
    if (hogging && (hogging.kind === 'tilt' || hogging.kind === 'oops')) {
      roll2 += hogging.side * 0.26 * actEnv;
    }
    // 光标停在附近但没在打字 → 轻微歪头（好奇）。
    if (S.cursor && !striking && !mousing(t) && t - S.cursorSeen > 1.2 && Math.abs(focusX) < 0.5 && Math.abs(focusY) < 0.6) {
      roll2 += Math.sign(focusX || 1) * 0.12;
    }
    if (innocent) {
      roll2 += 0.16;
    }
    roll2 += curious * 0.2 * (focusX >= 0 ? -1 : 1);
    if (S.sleepPose === 'curl') {
      roll2 += S.sleep * 0.35;
    }
    // 侧倾弹簧落位：减去抚摸的蹭手侧倾、加睡觉的偏移、减舔爪的低头侧倾。
    P.roll.step(roll2 - petSide * 0.12 * S.rub + S.sleep * 0.08 - licking * 0.14, dt);
// ---- 头部变换：趴着时头要跟随姿态表，坐着时用弹簧值 ----
    // lw：头部在趴卧姿态中的权重（0 = 完全坐着）。
    const lw = cat.lieAt(cat.NECK_S);
    dilateQuat.setFromEuler(dilateEuler.set(dilate.pitch, 0, dilate.roll));
    if (lw > 0) {
      cat.headPivot.position.lerp(ray.copy(cat.head.position).applyQuaternion(dilateQuat).negate().add(dilate.head).sub(cat.body.position), lw);
    }
    // 坐姿：headEuler 由弹簧值合成（pitch 在趴下时压到 30%，让头更贴地）。
    headEuler.set(P.pitch.x * mix(1, 0.3, lw), P.yaw.x + shake, -P.yaw.x * 0.2 + rubWave);
    // 用 slerp 在「趴卧四元数」与「坐姿欧拉角」之间插值，再叠加抚摸的 rubWave。
    cat.headPivot.quaternion.identity().slerp(dilateQuat, lw).multiply(headQuat.setFromEuler(headEuler));
    cat.head.rotation.z = P.roll.x - cat.body.rotation.z;
    cat.headPivot.position.x += rubWave * 0.4;
    cat.placeCollar();
    // 过年装扮时围巾随风摆动。
    if (cat.outfit.kind === 'cny') {
      cat.swingScarf(Math.sin(t * 2.3) * 0.02 + P.shift.x * 0.2);
    }
// ---- 耳朵 ----
// earTense：紧张量（oops、受惊、打哈欠、被抓住）。
    // 目标值 = 兴奋 - 好奇/狩猎 - 抚摸 - 翻脸 - 紧张，负值即「飞机耳」。
    const earTense = (hogging && hogging.kind === 'oops' ? actEnv * 0.3 : 0) + P.flinch.x * 0.4 + yawnOpen * 0.25 + (caught ? 0.28 : 0);
    P.ears.step(S.excite * 0.1 * (1 - cross) + Math.max(curious, hunt) * 0.12 - S.rub * 0.22 - cross * 0.55 - earTense, dt);
    // 随机耳朵抖动（3~9 秒一次，睡着时更慢）。
    if (t > S.nextTwitch) {
      S.nextTwitch = t + mix(3, 9, Math.random()) * (S.asleep ? 1.6 : 1);
      if (!cross) {
        S.twitch = {
          side: Math.random() < 0.5 ? -1 : 1,
          t0: t,
          size: mix(0.14, 0.26, Math.random())
        };
        S.busyUntil = Math.max(S.busyUntil, t + 0.5);
      }
    }
    // 睡熟（化开 >0.8）后随机做梦，每 6~14 秒一次，随机挑一条腿蹬。
    if (S.asleep && S.lying && S.lying.landed && closed > 0.8 && t > S.nextDream) {
      S.nextDream = t + mix(6, 14, Math.random());
      S.dream = {
        part: Math.floor(Math.random() * 4),
        t0: t
      };
    }
    const twitch = S.twitch;
    const twitchT = twitch ? (t - twitch.t0) / 0.3 : 1;
    if (twitchT >= 1) {
      S.twitch = null;
    }
    // 逐只耳朵：ear 小动作的摆动 + 随机抖动，再叠加「后压量」与翻脸/好奇的俯仰。
    for (const e of cat.ears) {
      let flick = hogging && hogging.kind === 'ear' && e.s === hogging.side ? Math.sin(breathe * Math.PI * 3) * 0.3 * (1 - breathe) : 0;
      if (twitch && twitchT < 1 && e.s === twitch.side) {
        flick += Math.sin(twitchT * Math.PI * 2) * twitch.size * (1 - twitchT);
      }
      cat.turnEar(e, -e.s * (e.tilt - P.ears.x) + flick, -0.12 - cross * 0.35 + curious * 0.12);
    }
// ---- 眨眼与瞳孔 ----
    // 眨眼排程：20% 概率连眨（0.12s 后再眨），否则 2.5~6.5 秒后。
    if (t > S.nextBlink + 0.15) {
      S.nextBlink = t + (Math.random() < 0.2 ? 0.12 : 2.5 + Math.random() * 4);
    }
    // 好奇/狩猎/被抓住时提前眨眼（猫专注时会盯着不眨，这里是「被打断」）。
    if ((curiousNow || hunt > 0.5 || caught) && t > S.nextBlink - 0.2) {
      S.nextBlink = t + 0.5;
    }
// blink：0..1 的闭合量，由「距下次眨眼的时间」在 0.15 秒内走完一个正弦。
    // slowBlink 小动作会额外叠加一次慢闭眼。
    let blink = t > S.nextBlink ? Math.sin(clamp((t - S.nextBlink) / 0.15, 0, 1) * Math.PI) : 0;
    if (hogging && hogging.kind === 'slowBlink' && breathe >= 0) {
      blink = Math.max(blink, Math.sin(clamp(breathe, 0, 1) * Math.PI) * 0.85);
    }
// unhappy：这些情形下眼睛画成「弯月」而不是圆眼（被摸、睡着、打哈欠、呼噜、舔爪）。
    // lid：赌气时眼睛半闭。
    const unhappy = pet && !S.cross || S.sleep > 0.5 || yawnOpen > 0.45 || S.purr > 0.5 || !!hogging && hogging.kind === 'groom' && !!(actEnv > 0.5);
    const lid = sulking ? 0.6 : 1;
    // pupilTarget：瞳孔放大倍率——兴奋、好奇、狩猎、被抓住、唠叨都会放大，翻脸时缩小。
    const pupilTarget = Math.min(2.6, mix(1 + S.excite * 0.25, TUNING.pupilSize / 100, Math.max(curious, hunt * 0.7, caught || innocent ? 0.8 : 0, S.nag && S.lying ? 0.85 : 0)) * (1 - cross * 0.5));
    const glee = !!S.play;
    const winkEye = stopping(t) ? 1 : 0;
// 逐只眼睛：happy 时画弯月（arc），否则用虹膜+瞳孔+高光。
    // 竖直缩放叠眨眼、翻脸、好奇、受惊；水平缩放只随好奇微调。
    for (const e of cat.eyes) {
      const happy = !unhappy && (glee || e.s === winkEye);
      const px = unhappy || happy;
      cat.setLid(e, happy || yawnOpen > 0.45 ? -1 : 1);
      e.iris.visible = e.pupil.visible = e.shine.visible = !px;
      e.arc.visible = px;
      e.group.scale.y = cat.shape.eyes * (1 - blink * 0.9) * (1 - cross * 0.42) * (1 + curious * 0.1 + P.flinch.x * 0.15 + (caught ? 0.12 : innocent ? 0.07 : 0)) * (px ? 1 : lid);
      e.group.scale.x = cat.shape.eyes * (1 + curious * 0.06);
      // gazeX/gazeY：默认跟随注视弹簧；有 focus 时改用「眼睛到目标」的方向（更准）。
      let gazeX = P.gazeX.x;
      let gazeY = P.gazeY.x;
      if (focus) {
        const es = screen(e.group.getWorldPosition(restStage), V());
        gazeX = clamp((focus.x - es.x) / 170, -1, 1);
        gazeY = clamp((focus.y - es.y) / 170, -1, 1);
      }
      // 瞳孔尺寸平滑到目标值；瞳孔太大时竖直方向略收（保持椭圆）。
      e.pupil.scale.x += (pupilTarget * 0.044 - e.pupil.scale.x) * approach(10, dt);
      e.pupil.scale.y += (0.11 - Math.max(0, pupilTarget - 1.5) * 0.012 - e.pupil.scale.y) * approach(10, dt);
      // room：瞳孔在虹膜内还能移动的余量，保证不会「跑出眼白」。
      const room = Math.max(0, e.iris.scale.x - e.pupil.scale.x - 0.012);
      e.pupil.position.x += (clamp(gazeX * 0.07 - e.s * 0.012, -room, room) - e.pupil.position.x) * approach(22, dt);
      e.pupil.position.x = clamp(e.pupil.position.x, -room, room);
      e.pupil.position.y += (-gazeY * 0.02 - e.pupil.position.y) * approach(22, dt);
    }
    // 腮红：抚摸、配色自带、开心三者取最大，翻脸时消失。
    cat.blushMat.opacity = Math.max(S.rub * 0.55, cat.look.blush ? 0.4 : cat.coat.cheek, glee ? 0.8 : 0) * (1 - cross);
// ---- 尾巴 ----
    // tailPhase：摆动相位，兴奋/不耐烦/好奇都会加速。
    S.tailPhase += dt * (1 + S.excite * 1.4 + S.annoy * 2.5 + Math.max(curious, hunt) * 3);
    const flickTail = hogging && hogging.kind === 'tail' ? Math.sin(breathe * Math.PI) * 2 : 0;
// 捶桌：把连续相位切成「整拍」，第 4 拍休息（beat % 4 === 3），
    // 其余每拍在 0.6~0.72 之间完成一次抬起-落下，落点（beat+0.72）触发 slam。
    let thumpLift = 0;
    let thumpSway = 0;
    if (cross > 0.05) {
      const thumpPhase = S.thumpPhase;
      S.thumpPhase += dt * TUNING.thumpRate;
      const beat = Math.floor(S.thumpPhase);
      const frac = S.thumpPhase - beat;
      const restBeat = beat % 4 === 3;
      if (!restBeat) {
        thumpLift = frac < 0.6 ? smooth(0, 0.6, frac) : frac < 0.72 ? 1 - ((frac - 0.6) / 0.12) ** 2 : 0;
      }
      thumpSway = Math.sin(S.thumpPhase * Math.PI * 0.5) * 0.6;
      const hitAt = beat + 0.72;
      if (!restBeat && S.cross && thumpPhase < hitAt && S.thumpPhase >= hitAt) {
        slam(t);
      }
    }
    // 抬升量平滑（40Hz，很快）避免尾巴抽搐。
    S.thumpLift += (thumpLift - S.thumpLift) * approach(40, dt);
    // 尾巴正在敲键：把尾巴尖的目标点算出来（供 cat.updateTail 用）。
    if (tailTap.key) {
      keyboard.keyTop(tailTap.key, tailTap.tip).add(V(0.36, 0.075 + tailTap.hover, -0.02));
    }
    // reach：尾巴伸出程度；wrap：冬天闲着时把尾巴绕到身前（保暖）。
    const reach = smooth(0, 1, tailTap.reach);
    const wrap = winter && t - S.lastKey > 3 && !mousing(t) ? 0.4 : 0;
// cat.updateTail 的参数很多，逐个说明：
//  1 phase        摆动相位
//  2 sway         摆动幅度（睡眠/兴奋/翻脸/好奇各自缩放）
//  3 sleep        睡眠程度（尾巴越睡越沉）
//  4 lash         捶桌强度
//  5 lift/sway    捶桌的抬升与横向甩动
//  6 reach        伸向某个键的程度
//  7 tip          目标点（尾巴敲键时）
//  8 lie          趴下程度（趴着时尾巴贴地）
//  9 wrap         绕身保暖程度
    // 10 dt           帧时长
    cat.updateTail(S.tailPhase, (1 - S.sleep) * (1 + S.excite * 0.6 + flickTail + S.annoy * 1.5) * (1 - cross) * (1 - Math.max(curious, hunt) * 0.55) * (1 - reach), S.sleep, cross * (1 - reach) * (1 - lie), S.thumpLift, thumpSway, reach * (1 - lie), tailTap.tip, clamp(P.tailLie.x, 0, 1), wrap * (1 - lie), dt);
    // 睡梦蹬腿：两条后腿各自按 S.dream.part 决定是否在动。
    cat.kickHind([0, 1].map(li => {
      const dream = S.dream;
      const dreamT = dream && dream.part === 2 + li ? (t - dream.t0) / 0.8 : 1;
      const kick = dreamT < 1 ? Math.sin(dreamT * 24) * (1 - dreamT) * 0.05 : 0;
      return V(kick, 0, kick * 0.5);
    }));
// ---- 桌面震动与怒气标记 ----
    // desk 弹簧让键盘与鼠标整体轻微下沉（砸桌、回车时）。
    P.desk.step(0, dt);
    keyboard.group.position.y = 0.02 + P.desk.x;
    mouseProp.group.position.y += P.desk.x * 1.4;
    // 怒气标记跟随头部，尺寸随生气程度与「刚砸过」的脉冲变化。
    angerMark.visible = cross > 0.1 || P.flinch.x > 0.3;
    if (angerMark.visible) {
      cat.headPivot.updateMatrixWorld();
      angerMark.position.set(-0.42, 0.85, 0.2).applyMatrix4(cat.headPivot.matrixWorld);
      const angerPulse = 1 + Math.max(0, 1 - (t - S.lastSlam) / 0.25) * 0.25;
      const anger = Math.max(cross, P.flinch.x);
      angerMark.scale.setScalar(anger * 0.27 * angerPulse);
      angerMark.material.opacity = anger;
    }
// ---- 表现层清理 ----
    // 特效：按 life 归一化进度决定尺寸曲线与淡出方式（bang 先放大后淡、dust 一直缩小）。
    for (let i = effects.length - 1; i >= 0; i--) {
      const fx = effects[i];
      const pop = t - fx.t0;
      const fxT = pop / fx.life;
      if (fxT >= 1) {
        scene.remove(fx.sprite);
        effects.splice(i, 1);
        continue;
      }
      fx.sprite.position.copy(fx.from).addScaledVector(fx.vel, pop);
      const sizeK = fx.kind === 'bang' ? 0.5 + smooth(0, 0.3, fxT) * 0.7 : fx.kind === 'dust' ? 0.6 + fxT * 0.9 : 0.6 + smooth(0, 0.15, fxT) * 0.4;
      const s = fx.size * sizeK;
      fx.sprite.scale.set(s, s, 1);
      fx.sprite.material.opacity = fx.kind === 'bang' ? 1 - smooth(0.5, 1, fxT) : fx.kind === 'dust' ? (1 - fxT) * 0.9 : 1 - smooth(0.6, 1, fxT);
    }
    // 把两只前爪的状态交给 cat.js 做 IK 求解。
    for (const arm of cat.arms) {
      const p = arm.s < 0 ? paws.L : paws.R;
      cat.updateArm(arm, p.pos, p.limp, p.elbow, p.aim);
    }
// 键帽气泡：按下时上浮，松开 0.35 秒后 0.3 秒淡出。
    // PUDDING-FORK[F014]：靠近窗口左右边缘时把气泡往内推，避免被裁切。
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      const pop = t - p.t0;
      if (!p.key.down && p.upAt === null) {
        p.upAt = t;
      }
      const fade = p.upAt === null ? 1 : clamp(1 - (t - p.upAt - 0.35) / 0.3, 0, 1);
      const h = 0.6 + Math.min(1, pop / 0.12) * 0.4;
      const half = h * 0.27;
      p.sprite.scale.set(half * p.sprite.userData.aspect, half, 1);
      p.sprite.position.copy(p.sprite.userData.base).add(V(0, 0.22 + smooth(0, 0.25, pop) * 0.14, 0));
      // PUDDING-FORK[F014] 键帽提示按屏幕左右边缘内收，避免靠近窗口边缘时被裁切。
      // 把气泡位置投影到屏幕，算它左右各伸出多少像素（95 ≈ 世界单位到像素的换算）。
      screen(p.sprite.position, restStage);
      const halfPx = p.sprite.scale.x * 0.5 * 95;
      const overRight = restStage.x + halfPx - window.innerWidth + 6;
      if (overRight > 0) {
        p.sprite.position.x -= overRight / 95;
      }
      const overLeft = restStage.x - halfPx - 6;
      if (overLeft < 0) {
        p.sprite.position.x += -overLeft / 95;
      }
      p.sprite.material.opacity = fade;
      if (fade <= 0) {
        scene.remove(p.sprite);
        popups.splice(i, 1);
      }
    }
// Ctrl+C 复制出的小卡片：未粘贴时悬浮在头边 13 秒后消失；
    // 粘贴时飞向目标键，落地冒对勾。
    if (S.clip) {
      const pulse = S.clip;
      const show = t - pulse.t0;
      cat.head.getWorldPosition(headLie).add(V(0.62, 0.42, 0.1));
      if (pulse.pasteAt < 0) {
        pulse.sprite.position.lerpVectors(pulse.from, headLie, smooth(0, 0.5, show));
        pulse.sprite.position.y += Math.sin(t * 2.5) * 0.02 * smooth(0.5, 0.8, show);
        pulse.sprite.scale.setScalar(smooth(0, 0.15, show) * 0.24);
        pulse.sprite.material.opacity = 1 - smooth(12, 13, show);
        if (show > 13) {
          scene.remove(pulse.sprite);
          S.clip = null;
        }
      } else {
        const pasteT = (t - pulse.pasteAt) / 0.35;
        pulse.sprite.position.lerpVectors(pulse.from, pulse.to, smooth(0, 1, pasteT));
        pulse.sprite.position.y += Math.sin(clamp(pasteT, 0, 1) * Math.PI) * 0.2;
        pulse.sprite.material.opacity = 1 - smooth(0.9, 1.4, pasteT);
        if (pasteT > 1 && !pulse.landed) {
          pulse.landed = true;
          effect('check', pulse.to.clone().add(V(0, 0.2, 0)), 0.6, 0.14, V(0, 0.25, 0), 44);
        }
        if (pasteT > 1.4) {
          scene.remove(pulse.sprite);
          S.clip = null;
        }
      }
      S.busyUntil = Math.max(S.busyUntil, t + 0.5);
    }
    // 对话气泡：跟随头部、按 age 弹出与淡出，同样做左右越界回推。
    if (bubble) {
      const age = t - bubble.t0;
      cat.head.getWorldPosition(bubble.sprite.position).add(V(0.66, 0.6, 0.2));
      const bubSize = (0.7 + smooth(0, 0.15, age) * 0.3) * 0.36;
      bubble.sprite.scale.set(bubSize * bubble.aspect, bubSize, 1);
      screen(bubble.sprite.position, restStage);
      const bubOver = restStage.x + bubSize * bubble.aspect * 0.5 * 95 - window.innerWidth + 6;
      if (bubOver > 0) {
        bubble.sprite.position.x -= bubOver / 95;
      }
      bubble.sprite.material.opacity = 1 - smooth(bubble.dur - 0.3, bubble.dur, age);
      if (age > bubble.dur) {
        scene.remove(bubble.sprite);
        bubble = null;
      } else {
        S.busyUntil = Math.max(S.busyUntil, t + 0.3);
      }
    }
    // 睡着时定期冒「Z」，每个 Z 上飘 2.6 秒并淡出。
    if (S.sleep > 0.7 && t > S.nextZ) {
      S.nextZ = t + 1.3;
      const {
        tex
      } = K.labelTexture('Z', 'z');
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
        map: tex,
        depthTest: false,
        transparent: true
      }));
      sprite.renderOrder = 40;
      cat.head.getWorldPosition(sprite.position).add(V(0.45, 0.55, 0));
      sprite.userData.base = sprite.position.clone();
      scene.add(sprite);
      tmp.push({
        sprite,
        t0: t
      });
    }
    for (let i = tmp.length - 1; i >= 0; i--) {
      const z = tmp[i];
      const zT = t - z.t0;
      const s = 0.16 + zT * 0.08;
      z.sprite.scale.set(s, s, 1);
      z.sprite.position.copy(z.sprite.userData.base).add(V(Math.sin(zT * 2.2) * 0.08 + zT * 0.12, zT * 0.32, 0));
      z.sprite.material.opacity = clamp(Math.min(zT / 0.3, (2.6 - zT) / 0.6), 0, 1);
      if (zT > 2.6) {
        scene.remove(z.sprite);
        tmp.splice(i, 1);
      }
    }
    // 只要还有任何「正在动的东西」，就延长 busyUntil（保证满帧渲染）。
    if (pet || popups.length || tmp.length || effects.length || cross > 0.02 || S.sleep > 0.02 && S.sleep < 0.98 || t - S.wakeAt < 0.7 || S.scene) {
      S.busyUntil = Math.max(S.busyUntil, t + 0.5);
    }
    // persist 打开时才落盘（life.tick 内部还有节流）。
    if (opts.persist) {
      life.tick();
    }
  }
  // heart(t, size)：在猫头上方冒一颗爱心（抚摸、被回眨眼、原谅你时）。
  function heart(t, size = 0.2) {
    cat.head.getWorldPosition(headLie);
    effect('heart', headLie.clone().add(V((Math.random() - 0.5) * 0.4, 0.62, 0.15)), 1.3, size, V(0.05, 0.35, 0), 44);
  }
// endNag(how, t)：结束唠叨。'rested' = 真的休息了（给奖励）；
  // 其它（'snooze' 摸了猫 / 'gaveup' 超时）= 猫让步，并把工作计时回拨，避免立刻再唠叨。
  function endNag(how, t) {
    S.nag = null;
    if (how === 'rested') {
      life.add('breaks');
      heart(t);
      S.workStart = Date.now();
    } else {
      S.workStart = Date.now() - Math.max(0, TUNING.breakAfter - 10) * 60000;
      say(how === 'snooze' ? '那再给你 10 分钟' : '哼，随你吧', 2.6);
    }
  }
  // 拖拽命中检测用的网格集合（猫身 + 键帽 + 鼠标），只算一次。
  const dragMeshes = [...cat.dragMeshes, ...keyboard.hitMeshes, ...mouseProp.hitMeshes];
// hitTest(x, y)：把屏幕坐标转成 NDC 后射线检测。
  // 返回 'pet'（摸猫，优先级最高）/ 'drag'（可拖动）/ 'none'。
  function hitTest(x, y) {
    pointer.set(x / window.innerWidth * 2 - 1, -(y / window.innerHeight) * 2 + 1);
    FLOP.setFromCamera(pointer, camera);
    if (FLOP.intersectObjects(cat.petMeshes, false).length) {
      return 'pet';
    }
    if (FLOP.intersectObjects(dragMeshes.filter(m => m.parent && visibleTree(m)), false).length) {
      return 'drag';
    }
    return 'none';
  }
  // visibleTree(o)：沿父链检查可见性——只要有一个祖先隐藏，就不该被命中。
  function visibleTree(o) {
    for (; o; o = o.parent) {
      if (!o.visible) {
        return false;
      }
    }
    return true;
  }
  // REC_FPS：GIF 录制的采样帧率（15 帧/秒，兼顾体积与流畅度）。
  const REC_FPS = 15;
// capture(t)：录一帧。先铺背景色（GIF 不支持透明），再把画布缩放绘制进去。
  // 到时间后交给 K.gif.encode 编码，并通过 saveFile 存盘。
  function capture(t) {
    const r = S.rec;
    if (t - r.last < 1 / REC_FPS - 0.004) {
      return;
    }
    r.last = t;
    r.ctx.fillStyle = '#f6efe0';
    r.ctx.fillRect(0, 0, r.w, r.h);
    r.ctx.drawImage(renderer.domElement, 0, 0, r.w, r.h);
    r.frames.push(r.ctx.getImageData(0, 0, r.w, r.h).data);
    if (t >= r.until) {
      S.rec = null;
      setTimeout(() => {
        const bytes = K.gif.encode(r.frames, r.w, r.h, Math.round(100 / REC_FPS));
        saveFile(`Pudding-${stampName()}.gif`, bytes, 'image/gif');
        say('咔嚓！', 1.6);
      }, 0);
    }
  }
  // stampName()：生成文件名用的时间戳 YYYYMMDD-HHMMSS。
  const stampName = () => {
    const nowDate = new Date();
    const pad2 = padV => String(padV).padStart(2, '0');
    return `${nowDate.getFullYear()}${pad2(nowDate.getMonth() + 1)}${pad2(nowDate.getDate())}-${pad2(nowDate.getHours())}${pad2(nowDate.getMinutes())}${pad2(nowDate.getSeconds())}`;
  };
// saveFile(name, bytes, type)：优先走宿主保存（Tauri/Electron），
// 纯浏览器时退化成 <a download>。
  // 分块 32768 字节转字符串，避免 apply 参数过多导致栈溢出。
  function saveFile(name, bytes, type) {
    if (window.webkit?.messageHandlers?.cat) {
      let bin = '';
      for (let i = 0; i < bytes.length; i += 32768) {
        bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 32768));
      }
      post({
        saveFile: {
          name,
          base64: btoa(bin)
        }
      });
    } else {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([bytes], {
        type
      }));
      a.download = name;
      a.click();
    }
  }
  // lastAt：上一帧时间（单档帧率下不再需要 prevAt 之类的计划时间）。
  let lastAt = now();
  // PUDDING-FORK[F039] 单一帧率档位 + 自动 vsync 对齐。
  // 设计目标：只有一档，但帧率随显示器刷新率自动落在一个「整数倍 vsync」上，
  // 且永远不低于 MIN_FPS。倍数 n = floor(刷新率 / MIN_FPS)：
  //   60 Hz → n=1 → 60 fps    90 Hz → n=1 → 90 fps
  //   120 Hz → n=2 → 60 fps   144 Hz → n=2 → 72 fps
  //   165 Hz → n=2 → 82.5 fps 240 Hz → n=4 → 60 fps
  // 取整数倍而不是「固定 60」是因为 60 在 144/240 Hz 上不是 vsync 整数倍，
  // 会有三分之一的帧被推到下一格，表现为 p95 抖动（实测 23.4 ms vs 理论 16.7 ms）。
  const MIN_FPS = 60;
  let vsyncInterval = 1 / 60;        // 刷新周期估计（秒），测出来之前先按 60 Hz
  let frameInterval = vsyncInterval; // 目标帧间隔 = vsyncInterval × vsyncStride
  let vsyncStride = 1;               // 每渲染一帧跨过的 vsync 个数（1 = 不跳）
  const vsyncSamples = [];           // 最近若干次原始 rAF 间隔（秒）
  let lastRafAt = 0;                 // 上一次 rAF 回调时间（含被跳过的空回调）
  let vsyncCheckAt = 0;              // 上次重算 stride 的时间（秒）
  let nextFrameAt = 0;               // 下一帧的截止时间（秒）
  let lastCacheTrim = 0;             // 上次收缩纹理缓存的时间（秒）
  // PUDDING-FORK[F030] Aggregate frame pacing for the diagnostic log; never IPC per frame.
  // stat：帧率统计累加器（每 10 秒上报一次，见 loop 尾部）。
  // PUDDING-FORK[F036] work 记录每帧三段耗时（update / setHover / render），
  // 用来回答「帧率没变但进程 CPU 涨了 9 倍」到底是 JS 变贵还是渲染后端变贵。
  const stat = { at: lastAt, frames: 0, samples: [], work: [] };
  // loop()：渲染主循环。单一帧率档位：永远走 requestAnimationFrame，按 vsync 整数倍节流，
  // 目标帧率不低于 MIN_FPS（见上方 F039 注释）。被跳过的 rAF 回调只做一次比较就返回，
  // 不推进物理、不渲染、不计入帧统计。
  // PUDDING-FORK[F032][F033] 的注释保留在原位，说明为什么不能用 busyUntil 决定帧率。
  function loop() {
    if (frozen !== null) {
      S.ticks = (S.ticks || 0) + 1;
      requestAnimationFrame(loop);
      return;
    }
    const t = now();
    // PUDDING-FORK[F039] 用原始 rAF 间隔估计刷新率。空回调也会走到这里，所以样本是真实
    // vsync 周期；只收 2.5–25 ms 的样本，避开卡顿造成的长间隔与计时器抖动。
    if (lastRafAt > 0) {
      const rafGap = t - lastRafAt;
      if (rafGap >= 0.0025 && rafGap <= 0.025) {
        vsyncSamples.push(rafGap);
        if (vsyncSamples.length > 30) vsyncSamples.shift();
      }
    }
    lastRafAt = t;
    // 每秒重算一次跳帧数：skip = floor(刷新率 / MIN_FPS)，取中位数抗抖动。
    if (vsyncSamples.length >= 8 && t - vsyncCheckAt > 1) {
      vsyncCheckAt = t;
      const sortedGap = vsyncSamples.slice().sort((a, b) => a - b);
      const medianGap = sortedGap[sortedGap.length >> 1];
      const stride = Math.max(1, Math.floor((1 / medianGap) / MIN_FPS + 1e-6));
      vsyncInterval = medianGap;
      frameInterval = medianGap * stride;
      if (stride !== vsyncStride) {
        vsyncStride = stride;
        nextFrameAt = t; // 换了倍数就重新对齐，别让旧 deadline 把下一帧推迟
      }
    }
    // PUDDING-FORK[F039] 节流判定：没到截止时间就直接返回。用「计划时间 + 2 ms 容差」而不是
    // 「距上次渲染不足一个间隔就跳过」——后者在时间戳抖动时会连续跳两帧，实测掉到 30 fps。
    if (t + 0.002 < nextFrameAt) {
      requestAnimationFrame(loop);
      return;
    }
    nextFrameAt = Math.max(nextFrameAt + frameInterval, t - frameInterval);
    S.ticks = (S.ticks || 0) + 1;
    // PUDDING-FORK[F032] Sleep-only visuals (lying down, Z bubbles) extend busyUntil every
    // frame; they must not keep the renderer awake forever. Real input clears asleep, while
    // scenes and GIF recording still force rAF.
    // deepSleep：真正意义上的「深睡」——睡着、几乎化开、没有小剧场、没在录制。
    // 注意别和 S.busyUntil 混：那个是「还有东西在动」的宽泛标记，空闲小动作也会续期。
    const deepSleep = S.asleep && S.sleep > 0.96 && !S.scene && !S.rec;
    // PUDDING-FORK[F038] 深睡时把 labelCache 收缩到 32 条，释放长期不用的 GPU 纹理。
    if (deepSleep && t - lastCacheTrim > 30) {
      lastCacheTrim = t;
      try { if (K.trimLabelCache) K.trimLabelCache(32); } catch (_) {}
    }
    // PUDDING-FORK[F033] 分档帧率已在 beta.6 回退，F039 起只有一档：永远走 rAF，按 vsync
    // 整数倍节流。useRaf / mode 保留是为了 frame_summary 的字段结构不变，便于和历史会话
    // 逐字段对比（busy / rafLoop 恒 true，scheduler 恒 rAF）。
    const useRaf = true;
    let mode = 'rAF';
    // prevAt 已随 F033 分档回退移除；单档节流只看 nextFrameAt。
    requestAnimationFrame(loop);
    // dt 夹到 0.1 秒：切后台回来时不要一次性推进太多物理。
    const dt = Math.min(0.1, t - lastAt);
    lastAt = t;
    // 帧时长采样（保留最近 600 帧 ≈ 10 秒）。
    stat.frames += 1;
    stat.samples.push(dt * 1000);
    if (stat.samples.length > 600) stat.samples.shift();
    // 推进逻辑 → 推进悬停淡出 → 渲染。三段各自计时（PUDDING-FORK[F036]）。
    const w0 = performance.now();
    update(t, dt);
    const w1 = performance.now();
    // S.hit 由 hitTest 维护（见 loop 尾部），这里只用来决定是否淡出。
    cat.setHover(!!S.hit && S.hit !== 'none', dt);
    const w2 = performance.now();
    renderer.render(scene, camera);
    const w3 = performance.now();
    stat.work.push([w1 - w0, w2 - w1, w3 - w2]);
    if (stat.work.length > 600) stat.work.shift();
// 每 10 秒上报一次帧率摘要给前端诊断日志（PUDDING-FORK[F030]）。
    // 注意：这里是聚合上报，绝不逐帧 IPC。
    if (t - stat.at > 10) {
      const sorted = stat.samples.slice().sort((a, b) => a - b);
      const p95 = sorted.length ? sorted[Math.floor(sorted.length * 0.95)] : 0;
      // PUDDING-FORK[F036] 三段耗时的 p50/p95；没有样本时给 0。
      const workColumn = (index) => {
        const list = stat.work.map((row) => row[index]).sort((a, b) => a - b);
        if (!list.length) return { p50: 0, p95: 0 };
        const at = (ratio) => list[Math.min(list.length - 1, Math.floor(list.length * ratio))];
        return { p50: +at(0.5).toFixed(2), p95: +at(0.95).toFixed(2) };
      };
      const renderInfo = renderer.info && renderer.info.render ? {
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        points: renderer.info.render.points,
        lines: renderer.info.render.lines,
        frame: renderer.info.render.frame,
        // PUDDING-FORK[F037] 显存侧对象数：几何体/纹理/着色器程序如果持续增长，说明有东西在
        // 反复创建 GPU 资源，那会同时解释「drawcall 不变但 GPU/合成变慢」。
        geometries: renderer.info.memory ? renderer.info.memory.geometries : null,
        textures: renderer.info.memory ? renderer.info.memory.textures : null,
        programs: renderer.info.programs ? renderer.info.programs.length : null
      } : null;
      window.PuddingLog?.metric('frame_summary', {
        elapsedSec: +( t - stat.at).toFixed(2),
        frames: stat.frames,
        fps: +(stat.frames / (t - stat.at)).toFixed(2),
        frameP95Ms: +p95.toFixed(2),
        scheduler: mode,
        // PUDDING-FORK[F039] 自动测出的刷新率、跳帧数与实际目标帧率，用来核对节流是否按预期工作。
        vsync: { hz: +(1 / vsyncInterval).toFixed(1), stride: vsyncStride, targetFps: +(1 / frameInterval).toFixed(1) },
        // busy 是历史字段名，语义其实是「本窗口走 rAF」；新字段 rafLoop 表达同一件事，
        // deepSleep 与它互斥。读日志时别把 busy 当成「猫在忙」。
        busy: !!useRaf,
        rafLoop: !!useRaf,
        deepSleep: deepSleep,
        asleep: !!S.asleep,
        sleep: +(S.sleep || 0).toFixed(3),
        pose: S.sleepPose || null,
        hit: S.hit || 'none',
        ticks: S.ticks || 0,
        logStats: window.PuddingLog?.stats?.() || null,
        renderer: renderInfo,
        // PUDDING-FORK[F036] 每帧三段耗时，与 Rust 侧 renderer_probe 的 Performance 计数对照：
        // 若这里平移而进程 CPU 暴涨，说明时间花在 JS 之外（合成/光栅线程）。
        workMs: {
          update: workColumn(0),
          hover: workColumn(1),
          render: workColumn(2)
        },
        // PUDDING-FORK[F035] GPU 降级排查用：适配器名 + 上下文状态 + 窗口可见性。
        // Chromium 在窗口不可见时会停掉 GPU 合成，只看 CPU 分布分不清是「降级」还是
        // 「窗口被隐藏」，所以把 visibilityState/hidden 一起记下来做对照。
        gpu: gpu ? gpu.now() : null,
        visibility: {
          state: document.visibilityState,
          hidden: !!document.hidden,
          hasFocus: !!document.hasFocus()
        },
        // 画布实际绘制缓冲尺寸与 DPR，用于核对像素比是否被降级。
        viewport: {
          w: renderer.domElement.width,
          h: renderer.domElement.height,
          cssW: renderer.domElement.clientWidth,
          cssH: renderer.domElement.clientHeight,
          dpr: +(window.devicePixelRatio || 1).toFixed(3),
          pixelRatio: renderer.getPixelRatio()
        },
        // PUDDING-FORK[F037] JS 堆用量：若阶跃时堆开始阶梯式上涨，说明有对象在累积而不是
        // 单纯算得慢。Chromium 的 performance.memory 精度有限，看趋势即可。
        jsMem: window.performance && window.performance.memory ? {
          used: window.performance.memory.usedJSHeapSize,
          total: window.performance.memory.totalJSHeapSize,
          limit: window.performance.memory.jsHeapSizeLimit
        } : null
      });
      stat.at = t;
      stat.frames = 0;
      stat.samples = [];
      stat.work = [];
    }
    // 录制中：每帧尝试抓一帧（capture 内部按 REC_FPS 节流）。
    if (S.rec) {
      capture(t);
    }
    // 光标命中类型变化时才通知宿主（避免高频 IPC）。
    if (S.cursor) {
      const hit = hitTest(S.cursor.x, S.cursor.y);
      if (hit !== S.hit) {
        S.hit = hit;
        post({
          hit
        });
      }
    }
  }
  // TESTS：window.cat.test(name) 可触发的调试场景（只在开发时使用）。
  const TESTS = {
    annoy: () => window.cat.annoyNow(),
    curious: () => window.cat.curiousNow(3),
    push: t => {
      wake(t);
      S.cupFall = null;
      S.cupBackAt = 0;
      S.cupV = 0;
      cup.group.position.copy(cup.home);
      cup.group.rotation.set(0, 0, 0);
      opts.cup = true;
      startScene('push', t);
    },
    board: t => {
      S.lieAt = P.lie.x < 0.05 ? 'board' : S.lieAt;
      window.cat.sleepNow();
      S.sleepPose = 'board';
    },
    yawn: t => {
      S.yawnAt = t;
    },
    nag: t => {
      wake(t);
      S.workStart = Date.now() - TUNING.breakAfter * 60000 - 1000;
      S.lastInputWall = Date.now();
    },
    nudge: t => {
      wake(t);
      startScene('nudge', t);
    },
    knead: t => {
      wake(t);
      window.cat.pet(true, 180);
      S.petStart = t - TUNING.purrAfter - 1;
      setTimeout(() => window.cat.pet(false), 5000);
    }
  };
// ============================================================================
// window.cat：暴露给宿主的 API。
// 宿主（Tauri 命令 / Electron preload）通过这些方法把系统事件转进来；
// 浏览器调试时也可以直接在控制台调用。
// 除 state / hitTest 外，所有方法都应保持「幂等 + 可重入」，
// 因为宿主可能在任意时刻、任意频率调用它们。
  // ============================================================================
  window.cat = {
    key(code, down) {
      key(code, down);
    },
// mouseMove(dx, dy)：相对位移（宿主已做灵敏度换算）。
    // 同时驱动鼠标模型的弹簧位移（kick）与好奇心统计。
    mouseMove(dx, dy) {
      if (opts.mouseCat === false) {
        return;
      }
      const t = now();
      if (Math.abs(dx) + Math.abs(dy) < 0.5) {
        return;
      }
      S.lastMouse = t;
      S.moves.push([t, Math.hypot(dx, dy)]);
      // mirror：反向模式。kick 是给鼠标模型的「被推了一下」的冲量。
      const mirror = opts.mouseMirror ? -1 : 1;
      mouseProp.kick.x = clamp(mouseProp.kick.x + mirror * dx * 0.004, -0.16, 0.16);
      mouseProp.kick.z = clamp(mouseProp.kick.z + mirror * dy * 0.004, -0.12, 0.12);
      noteInput('mouse');
      wake(t);
    },
    // mouseButton(down, button)：'left'/'right'/'other'，未知键归到 'other'。
    mouseButton(down, button = 'left') {
      if (opts.mouseCat === false) {
        return;
      }
      const t = now();
      // 只认三个合法键名，其余一律当 'other'（宿主可能传来 'middle' 之类）。
      if (!(button in S.buttons)) {
        button = 'other';
      }
      S.buttons[button] = !!down && opts.role !== 'keys';
      S.mouseDown = S.buttons.left || S.buttons.right || S.buttons.other;
      S.lastMouse = t;
      if (S.buttons[button]) {
        mouseProp.click(button);
      }
      if (down) {
        noteInput('mouse');
      }
      wake(t);
    },
    // mouseWheel(x)：滚轮量（正负代表方向），驱动鼠标滚轮模型旋转。
    mouseWheel(x) {
      if (opts.mouseCat === false) {
        return;
      }
      const nowT = now();
      if (!Number.isFinite(x) || !x) {
        return;
      }
      S.lastMouse = nowT;
      if (opts.role !== 'keys') {
        mouseProp.roll(x);
      }
      noteInput('mouse');
      wake(nowT);
    },
// cursor(down, x)：宿主回报的全局光标位置（参数名是历史遗留，实际是 x/y）。
    // 光标明显移动（>3px）才刷新 cursorSeen，用于「停住不动」的判断。
    cursor(down, x) {
      if (!S.cursor || Math.abs(S.cursor.x - down) + Math.abs(S.cursor.y - x) > 3) {
        S.cursorSeen = now();
      }
      S.cursor = {
        x: down,
        y: x
      };
      S.busyUntil = Math.max(S.busyUntil, now() + 0.6);
    },
// pet(on, x)：开始/结束抚摸。x 是光标横坐标，用来算抚摸点相对头部的偏移。
    // 0.45 秒内两次按下视为「双击」，会预约一次回眨眼。
    pet(o, petX) {
      const wasPomo = now();
      const petStart = o && !S.petting;
      S.petting = o;
      S.petStart = o ? S.petStart < 0 ? wasPomo : S.petStart : -1;
      if (!o) {
        return;
      }
      S.petUntil = wasPomo + 0.9;
      const headScreen = screen(cat.head.getWorldPosition(restStage), V());
      S.petX = (petX - headScreen.x) / 120;
      if (!petStart) {
        wake(wasPomo);
        return;
      }
      life.add('pets');
      noteInput('pet');
      if (wasPomo - S.lastPetDown < 0.45) {
        S.blinkAskAt = wasPomo + 1;
      }
      S.lastPetDown = wasPomo;
      if (S.nag) {
        endNag('snooze', wasPomo);
      }
      wake(wasPomo);
    },
// options(saved)：宿主下发全部设置。这里是「唯一」的设置合并点，
    // 顺序很重要：先合并 → 再同步给各子模块 → 最后刷新装扮。
    options(saved) {
      const m = !!opts.altActive;
      Object.assign(opts, saved);
      // PUDDING-FORK[F017] Alt 接管成功时复用现有手绘气泡提示，保持与猫的对话风格一致。
      if (opts.altActive && !m) {
        say('Alt 接管中，可拖动', 3.2);
      }
      // PUDDING-FORK[F018] 切换键盘配列后重建键帽。
      if (saved.keyboardLayout && keyboard.setLayout) {
        keyboard.setLayout(String(saved.keyboardLayout));
      }
      // PUDDING-FORK[F019] 键盘跟随两脚中点；关掉猫抓鼠标时清空鼠标交互状态。
      if (keyboard.setBoardShift) {
        keyboard.setBoardShift(opts.boardShift, opts.mouseCat !== false);
      }
      if (keyboard.setOutline) {
        keyboard.setOutline(opts.boardOutline);
      }
      if (opts.mouseCat === false) {
        S.mouseDown = false;
        S.buttons.left = false;
        S.buttons.right = false;
        S.buttons.other = false;
        mouseProp.kick.set(0, 0, 0);
      }
      // tune：把用户调过的参数覆盖回 TUNING，未提供的项恢复默认值。
      if (saved.tune) {
        for (const tuneGroup of TUNING_SCHEMA) {
          for (const tuneItem of tuneGroup.items) {
            TUNING[tuneItem.key] = tuneItem.key in saved.tune ? saved.tune[tuneItem.key] : tuneItem.def;
          }
        }
      }
      // 只把 cat.look 认识的键传进去（宿主可能传了别的模块的设置）。
      cat.setLook(Object.fromEntries(Object.entries(saved).filter(([savedKey]) => savedKey in cat.look)));
      cat.setHoverOptions(saved);
      keyboard.group.visible = opts.role !== 'mouse';
      mouseProp.setVisible(opts.role !== 'keys' && opts.mouseCat !== false);
      life.setPersist(opts.persist);
      applyOutfit();
      S.busyUntil = now() + 1;
    },
// memory(mem)：宿主在启动时把上次落盘的养成数据送进来。
    // 根据「上次见面距今多久」决定反应：>2 天生气、>3 小时打招呼、从没记录则自我介绍。
    memory(mem) {
      const w = life.load(mem);
      const c = Date.now() - w.lastSeen;
      if (c > 172800000) {
        S.sulkUntil = now() + 40;
        S.sulkPet = 0;
        setTimeout(() => say('哼', 2), 1200);
      } else if (c > 10800000) {
        S.greetPending = true;
      } else if (!mem) {
        setTimeout(() => say('想给我换毛色？右键我呀', 5), 4000);
      }
      applyOutfit();
    },
    // saveMemory()：立即落盘（关窗/切用户前由宿主调用）。
    saveMemory() {
      life.tick(true);
    },
    // portrait()：渲染一帧并把 PNG dataURL 交给宿主（用于菜单栏图标等）。
    portrait() {
      renderer.render(scene, camera);
      post({
        portrait: renderer.domElement.toDataURL('image/png')
      });
    },
// record(sec)：录制 GIF。先建一张与窗口等大的离屏画布，
    // willReadFrequently 让 getImageData 走 CPU 路径（GIF 编码本来就在 CPU）。
    record(sec = 3) {
      if (S.rec) {
        return;
      }
      const canvasW = Math.round(window.innerWidth);
      const canvasH = Math.round(window.innerHeight);
      const gifCanvas = document.createElement('canvas');
      gifCanvas.width = canvasW;
      gifCanvas.height = canvasH;
      S.rec = {
        until: now() + sec,
        frames: [],
        last: -1,
        w: canvasW,
        h: canvasH,
        ctx: gifCanvas.getContext('2d', {
          willReadFrequently: true
        })
      };
      S.busyUntil = now() + sec + 1;
    },
    // test(name)：触发调试场景。
    test(name) {
      const run = TESTS[name];
      if (run) {
        run(now());
        S.busyUntil = now() + 3;
      }
    },
    // sleepNow / annoyNow / curiousNow：测试用的状态注入。
    sleepNow() {
      S.asleep = true;
      S.lastInput = now() - opts.sleepAfter;
    },
    annoyNow() {
      poke(1, now(), true);
      S.busyUntil = now() + 3;
    },
    curiousNow(seconds = 3) {
      const t = now();
      S.curiousUntil = t + seconds;
      S.busyUntil = t + seconds + 1;
      wake(t);
    },
// reset()：把整个状态机归零。改动 S 或 P 的字段时务必同步更新这里，
    // 否则「重置后行为异常」这类 bug 很难查。
    reset() {
      S.mouseDown = false;
      S.buttons = {
        left: false,
        right: false,
        other: false
      };
      S.lastMouse = -100;
      S.lastKey = -100;
      S.petting = false;
      S.petUntil = 0;
      S.asleep = false;
      S.sleep = 0;
      S.lastInput = now();
      S.busyUntil = now() + 2;
      S.strokes = [];
      S.excite = 0;
      S.act = null;
      S.nextAct = now() + 4;
      S.annoy = 0;
      S.cross = false;
      S.petStart = -1;
      S.thumpLift = 0;
      S.moves = [];
      S.mouseSpeed = 0;
      S.curiousUntil = -100;
      S.scene = null;
      S.yawn = null;
      S.yawnAt = 0;
      S.stretchUntil = 0;
      S.sleepPose = 'loaf';
      S.purr = 0;
      S.blinkAskAt = 0;
      S.nag = null;
      S.sulkUntil = 0;
      S.cupFall = null;
      S.cupBackAt = 0;
      S.cupV = 0;
      S.workStart = Date.now();
      S.keysQuietSince = now();
      if (S.clip) {
        scene.remove(S.clip.sprite);
        S.clip = null;
      }
      if (bubble) {
        scene.remove(bubble.sprite);
        bubble = null;
      }
      cup.group.position.copy(cup.home);
      cup.group.rotation.set(0, 0, 0);
      P.cross.set(0);
      P.desk.set(0);
      P.curious.set(0);
      P.lie.set(0);
      P.tailLie.set(0);
      S.stop = null;
      S.play = null;
      S.nextPlay = 0;
      P.melt.set(0);
      P.doze.set(0);
      S.lying = null;
      S.dream = null;
      P.purr.set(0);
      P.flinch.set(0);
      // 清掉所有临时精灵（特效、Z、气泡）并清空三个容器。
      for (const fxItem of [...effects, ...tmp, ...popups]) {
        scene.remove(fxItem.sprite);
      }
      effects.length = 0;
      tmp.length = 0;
      popups.length = 0;
      keyboard.releaseAll();
      // 姿态弹簧归零；pitch 恢复到默认的 -0.28（微微低头）。
      for (const chanName of ['shift', 'hunch', 'squash', 'yaw', 'roll', 'gazeX', 'gazeY', 'ears', 'hunt']) {
        P[chanName].set(0);
      }
      P.pitch.set(-0.28);
      for (const pawItem of Object.values(paws)) {
        pawItem.key = null;
        pawItem.down = false;
        pawItem.t0 = -100;
        pawItem.held = [];
      }
      Object.assign(tailTap, {
        key: null,
        t0: -100,
        down: false,
        physical: false,
        landAt: -100,
        reach: 0,
        hover: 0.12
      });
    },
    hitTest,
    state: S
  };
// applyOutfit()：决定当前穿什么。
  // 优先级：用户显式指定 > 节日自动装扮 > 不穿。每 60 秒复查一次（跨节日自动换装）。
  function applyOutfit() {
    const kind = opts.outfit && opts.outfit !== 'none' ? opts.outfit : opts.festival && opts.outfit !== 'none' ? life.festival() : null;
    if (cat.outfit.kind !== kind) {
      cat.setOutfit(kind);
    }
  }
  setInterval(applyOutfit, 60000);
  // 开发模式下的时间冻结与逐帧步进（K.dev 由 core.js 根据 URL 参数决定）。
  if (K.dev) {
    window.cat.freeze = () => {
      frozen = performance.now() / 1000;
      lastAt = frozen;
    };
    window.cat.step = seconds => {
      for (let i = 0; i < Math.round(seconds * 60); i++) {
        frozen += 1 / 60;
        update(frozen, 1 / 60);
        lastAt = frozen;
        if (S.rec) {
          renderer.render(scene, camera);
          capture(frozen);
        }
      }
      renderer.render(scene, camera);
      if (S.cursor) {
        S.hit = hitTest(S.cursor.x, S.cursor.y);
      }
      return 1;
    };
  }
  if (K.dev) {
    window.addEventListener('keydown', e => {
      if (!e.repeat) {
        key(e.code, true);
      }
    });
    window.addEventListener('keyup', e => key(e.code, false));
  }
  // 浏览器调试：把 DOM 事件接到同一套 API 上，行为与宿主注入完全一致。
  if (K.devPointer) {
    window.addEventListener('mousemove', e => {
      window.cat.cursor(e.clientX, e.clientY);
      window.cat.mouseMove(e.movementX, e.movementY);
    });
    // BUTTONS：DOM 的 e.button 顺序是 0=左、1=中、2=右，映射到本项目的键名。
    const BUTTONS = ['left', 'other', 'right'];
    window.addEventListener('mousedown', e => hitTest(e.clientX, e.clientY) === 'pet' ? window.cat.pet(true, e.clientX) : window.cat.mouseButton(true, BUTTONS[e.button] || 'other'));
    window.addEventListener('mouseup', upEvent => {
      window.cat.pet(false);
      window.cat.mouseButton(false, BUTTONS[upEvent.button] || 'other');
    });
    window.addEventListener('wheel', wheelEvent => window.cat.mouseWheel(-wheelEvent.deltaY / 100), {
      passive: true
    });
  }
  loop();
})();
