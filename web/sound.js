// ============================================================================
// 声音（sound）—— 用 Web Audio 现场合成所有音效，不加载任何音频文件
// ============================================================================
//
// 【模块职责】
// 这个文件负责两件事：
//   1. 呼噜声（purr）：一条持续循环的噪声带 + 低频振幅调制，音量随「舒服程度」平滑变化；
//   2. 按键音（key）：每敲一个键，现场合成一小段音效，共七种音色可选。
// 之所以全部用合成而不是采样：整个前端只有一个 index.html 加若干 js，
// 不带二进制音频资源，打包体积与冷启动都更好。
//
// 【对外接口】只暴露一个对象 K.sound，behavior.js 只通过它发声：
//   K.sound.enabled  —— 总开关（设置里的「声音」）
//   K.sound.keys     —— 按键音色，取值见 settings.html 的 KEY_SOUNDS：
//                       off / blue（青轴）/ red（红轴）/ typewriter（打字机）
//                       / paw（肉垫「噗」）/ bubble（泡泡「啵」）/ musicbox（音乐盒「叮」）
//   K.sound.volume   —— 总音量 0..1
//   K.sound.purr(amount, phase)  —— 每帧调用，amount 是呼噜强度，phase 是呼吸相位
//   K.sound.key(code, down)      —— 键盘事件，down=true 按下 / false 抬起
//   K.sound.voice    —— 音色合成入口（导出是为了便于调试，正常不直接调）
//   K.sound.sounding —— 只读，当前还在响的音效数量（节流用）
//
// 【重要约束：浏览器自动播放策略】
// 浏览器不允许页面在「没有用户手势」的情况下创建/启动 AudioContext。
// 因此 AudioContext 是懒创建的（第一次真的要发声才 new），
// 并且每次发声前都检查 state === 'suspended' 就 resume()。
// 这也是为什么 start() 每个入口都要调一次 —— 它是幂等的。
//
// 【音频链路】
//   key  路径：合成节点 → 各自包络 Gain → masterGain → 压缩器 → destination
//   purr 路径：噪声 buffer → lowpass 420Hz → 增益 → purrGain → masterGain → 压缩器 → destination
// 压缩器（threshold -6dB / ratio 20:1 / attack 1ms / release 100ms）是为了
// 在快速连打时把峰值压住，避免多个音效叠加后爆音。
// ============================================================================
'use strict';

// 【模块内部状态】全部留在闭包里，外部只能通过 K.sound 访问。
// ctx：AudioContext，懒创建；null 表示还没启动过（或浏览器不支持）。
// masterGain：总音量节点，所有音效最终汇到这里。
// purrGain：呼噜声专用增益，单独控制是为了能在不开总开关时静音而不销毁节点。
// noiseCache：按 AudioContext 缓存 0.2 秒白噪声 buffer（WeakMap 避免泄漏）。
// voiceEnds：当前还在响的音效的结束时刻，用于限制同时发声数。
// MAX_VOICES：同时发声上限。超过就直接丢弃新音，避免连打时 CPU 飙升。
// HEAVY_KEYS：重键集合（空格/回车/退格/Shift）。重键音更低沉、时长更长。
// PENTATONIC：五声音阶的半音偏移表，音乐盒音色从这里随机取音，保证怎么弹都不难听。
// BASE_FREQ：音乐盒的基准频率（C6 = 1046.5Hz，取整 1047），其它音按 2^(n/12) 推算。
// jitter：给频率/增益加 ±amount 比例的随机抖动，让同一个键连打两次也不完全一样。
(() => {
  let ctx = null;
  let masterGain = null;
  let purrGain = null;
  const noiseCache = new WeakMap();
  let voiceEnds = [];
  const MAX_VOICES = 6;
  const HEAVY_KEYS = new Set(['Space', 'Enter', 'NumpadEnter', 'Backspace', 'ShiftLeft', 'ShiftRight']);
  const PENTATONIC = [0, 2, 4, 7, 9, 12, 14, 16];
  const BASE_FREQ = 1047;
  const jitter = (base, amount = 0.05) => base * (1 + amount * (Math.random() * 2 - 1));
// start()：懒启动 AudioContext 并搭好总输出链路。
// 幂等 —— 已经启动过就直接返回 true。
  // 返回 false 表示浏览器不支持 Web Audio（极老的 WebView），调用方应当静默跳过。
  function start() {
    if (ctx) {
      return true;
    }
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) {
      return false;
    }
    ctx = new Ctx();
    masterGain = ctx.createGain();
// 总输出压缩器：把瞬态峰值压下来，防止快速连打时多个音效叠加爆音。
// threshold -6dB 以上开始压，knee 0 表示硬拐点，ratio 20:1 接近限幅，
    // attack 1ms 足够快（能抓到敲击的起始瞬态），release 100ms 让压缩恢复自然。
    const src = ctx.createDynamicsCompressor();
    src.threshold.value = -6;
    src.knee.value = 0;
    src.ratio.value = 20;
    src.attack.value = 0.001;
    src.release.value = 0.1;
    masterGain.connect(src).connect(ctx.destination);
    return true;
  }
// noiseBuffer(ac)：取（或首次生成）0.2 秒的白噪声 buffer。
// 所有「敲击/摩擦」类音效都用它当声源，靠不同的滤波器塑形。
  // 用 WeakMap 缓存：同一个 AudioContext 只生成一次，页面关闭时自动回收。
  function noiseBuffer(ac) {
    let buffer = noiseCache.get(ac);
    if (!buffer) {
      buffer = ac.createBuffer(1, Math.round(ac.sampleRate * 0.2), ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      noiseCache.set(ac, buffer);
    }
    return buffer;
  }
// buildPurr()：搭好呼噜声的整条链路。只在第一次需要呼噜时调用一次。
// 合成思路（这是猫呼噜的经典做法）：
//   1. 生成 2 秒「布朗噪声」（白噪声做一阶低通积分：last = (last + white*0.02) / 1.02），
//      布朗噪声的能量集中在低频，听起来像气流而不是「沙沙」；
//   2. 用 lowpass 420Hz 再削掉高频，只留胸腔共鸣的频段；
//   3. 用一个 25Hz 的正弦 LFO 去调制增益（gain.gain），
//      这就是呼噜「呼——噜——」的周期感 —— 猫的呼噜基频大约 25Hz；
  //   4. 整条链路的音量由 purrGain 统一控制，初始为 0（静音待命）。
  function buildPurr() {
// 2 秒循环 buffer。时长取 2 秒是因为 LFO 是 25Hz、buffer 循环点要足够长，
    // 否则循环处能听出「哒」的接缝。
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i++) {
// 一阶低通积分把白噪声变成布朗噪声：系数 0.02 决定截止频率，
      // 除以 1.02 是归一化（防止直流分量累积导致爆音），最后乘 3.5 补回幅度。
      last = (last + (Math.random() * 2 - 1) * 0.02) / 1.02;
      data[i] = last * 3.5;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.55;
// 25Hz 正弦 LFO → lfoGain(0.45) → 调制主增益 gain.gain。
// 注意这里连的是 AudioParam（gain.gain）而不是节点，
    // 所以调制是「叠加」在 0.55 的基础增益上的，实际在 0.10..1.00 之间摆动。
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 25;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.45;
    lfo.connect(lfoGain).connect(gain.gain);
    purrGain = ctx.createGain();
    purrGain.gain.value = 0;
    src.connect(filter).connect(gain).connect(purrGain).connect(masterGain);
    src.start();
    lfo.start();
  }
// envelope(ac, dest, at, peak, dur, attack)：造一条标准的「快起慢落」音量包络。
// 三个关键点：
//   at           起始时刻，先置 0.0001（不能用 0，exponentialRamp 不接受 0）；
//   at + attack  线性升到峰值 peak —— 线性是为了起音干脆；
//   at + dur     指数衰减回 0.0001 —— 指数衰减听感最自然（像真实撞击）。
  // 返回这个 Gain 节点，调用方负责把声源接进来。
  function envelope(ac, dest, at, peak, dur, attack = 0.002) {
    const env = ac.createGain();
    env.gain.setValueAtTime(0.0001, at);
    env.gain.linearRampToValueAtTime(peak, at + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    env.connect(dest);
    return env;
  }
// noiseHit(ac, dest, at, opts)：一次「噪声撞击」音效（敲击、摩擦、气流）。
// 参数：
//   type  滤波器类型：highpass（清脆的「嗒」）/ bandpass（木头「笃」）/ lowpass（闷响）
//   freq  滤波中心/截止频率；sweep 存在时在 dur 内指数滑到 sweep（做「唰」的扫频）
//   q     滤波器 Q 值，越大越「窄」越有音高感
//   dur   时长；gain 峰值；attack 起音时间
// 实现要点：
//   - 噪声 buffer 是循环播放的，起始点随机取（Math.random() * duration），
//     这样每次敲击的噪声纹理都不同，不会有「复读机」感；
  //   - onended 里断开包络节点，避免节点泄漏（Web Audio 的节点不会自动回收）。
  function noiseHit(ac, dest, at, {
    type,
    freq,
    q = 1,
    dur,
    gain,
    attack,
    sweep
  }) {
    const src = ac.createBufferSource();
    const buffer = noiseBuffer(ac);
    src.buffer = buffer;
    src.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = type;
    filter.frequency.setValueAtTime(freq, at);
    if (sweep) {
      filter.frequency.exponentialRampToValueAtTime(sweep, at + dur);
    }
    filter.Q.value = q;
    const env = envelope(ac, dest, at, gain, dur, attack);
    src.connect(filter).connect(env);
    src.onended = () => env.disconnect();
    src.start(at, Math.random() * buffer.duration);
    src.stop(at + dur + 0.01);
    return at + dur;
  }
// tone(ac, dest, at, opts)：一次「乐音」音效（正弦/三角波，可做音高滑移）。
// 参数：type 波形；f0 起始频率；f1 结束频率（不同则指数滑音）；dur/gain/attack 同 noiseHit。
// 与 noiseHit 的分工：noiseHit 做「噪声质感」（敲击、气流），tone 做「音高质感」（叮、噗、音乐盒）。
  // 肉垫「噗」和泡泡「啵」都是 tone 的 f0→f1 下滑（下滑 = 音高变低 = 软糯感）。
  function tone(ac, dest, at, {
    type = 'sine',
    f0,
    f1 = f0,
    dur,
    gain,
    attack
  }) {
    const osc = ac.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, at);
    if (f1 !== f0) {
      osc.frequency.exponentialRampToValueAtTime(f1, at + dur);
    }
    const env = envelope(ac, dest, at, gain, dur, attack);
    osc.connect(env);
    osc.onended = () => env.disconnect();
    osc.start(at);
    osc.stop(at + dur + 0.01);
    return at + dur;
  }
// voice(ac, dest, at, style, code, down)：音色合成总入口 —— 七种音色都在这里分支。
//
// 公共预处理（对所有音色生效）：
//   heavy   —— 是否重键（空格/回车/退格/Shift），重键整体降调、延长；
//   isEnter —— 是否回车，回车会额外加「确认音」或多音和弦；
//   scale   —— 重键 0.65、普通键 1.0，直接乘在频率上就是降调；
//   add()   —— 统一的「加一层音」helper：合成一层并把结束时刻记进 end。
//              最终返回 end 给调用方登记，用于同时发声数限制。
//
// 七种音色的设计意图：
//   blue（青轴）      —— 高频「咔哒」，靠 highpass 4200Hz 打头 + bandpass 1300Hz 补木质共鸣；
//   red（红轴）       —— 低频闷响，lowpass 900Hz 噪声 + 230→150Hz 下滑正弦；
//   typewriter（打字机）—— bandpass 2500Hz 金属敲击 + 320Hz 低通「咚」+ 3300Hz 短叮；
//                       回车时再加 2100Hz 长叮 + 4200Hz 泛音 + 700→2200Hz 扫频（走纸声）；
//   paw（肉垫噗）     —— 620Hz 正弦快速滑到 42%，像肉垫拍在键帽上；回车再补一下；
//   bubble（泡泡啵）  —— 420Hz 正弦上滑 2.4 倍，回车时连发三个（啵啵啵）；
//   musicbox（音乐盒）—— 五声音阶随机取音，基频 + 三次泛音，回车弹 0/4/7/12 的琶音。
//
// 抬起（down === false）的处理：只有 blue 和 red 有「抬起音」（更轻更短），
  // 其余音色抬起时直接 return at，不发声 —— 打字机/肉垫/泡泡/音乐盒只在按下响。
  function voice(ac, dest, at, style, code, down) {
    const heavy = HEAVY_KEYS.has(code);
    const isEnter = code === 'Enter' || code === 'NumpadEnter';
    const scale = heavy ? 0.65 : 1;
    let end = at;
// add(when, fn, opts)：加一层音并推进 end。
    // fn 只可能是 noiseHit 或 tone，两者都返回「这一层的结束时刻」，取最大值即可。
    const add = (when, fn, opts) => {
      end = Math.max(end, fn(ac, dest, when, opts));
    };
    if (style === 'blue') {
      if (down) {
        add(at, noiseHit, {
          type: 'highpass',
          freq: jitter(scale * 4200),
          dur: 0.012,
          gain: jitter(0.5)
        });
        add(at + 0.01, noiseHit, {
          type: 'bandpass',
          freq: jitter(scale * 1300),
          q: 1.5,
          dur: heavy ? 0.05 : 0.03,
          gain: jitter(0.35)
        });
        if (heavy) {
          add(at + 0.03, noiseHit, {
            type: 'bandpass',
            freq: jitter(2400),
            q: 3,
            dur: 0.03,
            gain: 0.12
          });
        }
      } else {
        add(at, noiseHit, {
          type: 'highpass',
          freq: jitter(scale * 3600),
          dur: 0.008,
          gain: jitter(0.25)
        });
        add(at + 0.006, noiseHit, {
          type: 'bandpass',
          freq: jitter(scale * 1600),
          q: 1.5,
          dur: 0.02,
          gain: 0.12
        });
      }
    } else if (style === 'red') {
      if (down) {
        add(at, noiseHit, {
          type: 'lowpass',
          freq: jitter(scale * 900),
          dur: heavy ? 0.05 : 0.035,
          gain: jitter(0.4)
        });
        add(at, tone, {
          f0: jitter(scale * 230),
          f1: scale * 150,
          dur: heavy ? 0.07 : 0.045,
          gain: jitter(0.35)
        });
        if (heavy) {
          add(at + 0.035, noiseHit, {
            type: 'bandpass',
            freq: jitter(1800),
            q: 3,
            dur: 0.025,
            gain: 0.06
          });
        }
      } else {
        add(at, noiseHit, {
          type: 'lowpass',
          freq: jitter(scale * 1300),
          dur: 0.02,
          gain: 0.08
        });
      }
    } else if (style === 'typewriter') {
      if (!down) {
        return at;
      }
      add(at, noiseHit, {
        type: 'bandpass',
        freq: jitter(scale * 2500),
        q: 2,
        dur: 0.02,
        gain: jitter(0.9)
      });
      add(at, noiseHit, {
        type: 'lowpass',
        freq: 320,
        dur: 0.04,
        gain: 0.4
      });
      add(at, tone, {
        f0: jitter(3300),
        dur: 0.05,
        gain: 0.04
      });
      if (isEnter) {
        add(at + 0.04, tone, {
          f0: 2100,
          dur: 1,
          gain: 0.22,
          attack: 0.003
        });
        add(at + 0.04, tone, {
          f0: 4200,
          dur: 0.5,
          gain: 0.06,
          attack: 0.003
        });
        add(at + 0.12, noiseHit, {
          type: 'bandpass',
          freq: 700,
          sweep: 2200,
          q: 4,
          dur: 0.35,
          gain: 0.18,
          attack: 0.05
        });
      }
    } else if (style === 'paw') {
      if (!down) {
        return at;
      }
// 肉垫「噗」：起始频率重键 420Hz、普通 620Hz（重键更低更闷），
      // 在 60~90ms 内滑到起始频率的 42%（音高快速下坠 = 软糯的「噗」）。
      const f0 = jitter(heavy ? 420 : 620, 0.08);
      const dur = heavy ? 0.09 : 0.06;
      add(at, tone, {
        f0,
        f1: f0 * 0.42,
        dur,
        gain: 0.6
      });
      add(at, noiseHit, {
        type: 'lowpass',
        freq: 1400,
        dur: 0.025,
        gain: 0.12,
        attack: 0.003
      });
      if (isEnter) {
        add(at + 0.07, tone, {
          f0: f0 * 1.3,
          f1: f0 * 0.55,
          dur: 0.09,
          gain: 0.5
        });
      }
    } else if (style === 'bubble') {
      if (!down) {
        return at;
      }
// 泡泡「啵」：起始频率重键 300Hz、普通 420Hz，向上滑 2.4 倍（气泡破裂的上扬感），
      // 回车时连发三个（间隔 60ms），后两个音量略低，做成「啵啵啵」。
      const f0 = jitter(heavy ? 300 : 420, 0.1);
      const dur = heavy ? 0.07 : 0.05;
      for (let i = 0; i < (isEnter ? 3 : 1); i++) {
        add(at + i * 0.06, tone, {
          f0: f0 * (1 + i * 0.3),
          f1: f0 * (1 + i * 0.3) * 2.4,
          dur,
          gain: i ? 0.45 : 0.55,
          attack: 0.004
        });
      }
    } else if (style === 'musicbox') {
      if (!down) {
        return at;
      }
// 音乐盒：普通键从五声音阶里随机取一个音（重键再降一个八度），
// 回车则弹 0/4/7/12 的大三和弦琶音。
// 每个音同时发基频与三次泛音（gain 0.06），泛音让音色更「金属/清脆」。
      // 相邻音之间隔 70ms，形成轻微的琶音感。
      const notes = isEnter ? [0, 4, 7, 12] : [PENTATONIC[Math.floor(Math.random() * PENTATONIC.length)] - (heavy ? 12 : 0)];
      const dur = isEnter ? 0.6 : 0.35;
      notes.forEach((semi, i) => {
        const f = BASE_FREQ * Math.pow(2, semi / 12);
        add(at + i * 0.07, tone, {
          f0: f,
          dur,
          gain: 0.32
        });
        add(at + i * 0.07, tone, {
          f0: f * 3,
          dur: dur * 0.4,
          gain: 0.06
        });
      });
    }
    return end;
  }
// ===== 对外接口 =====
// K.sound 是唯一暴露给外部的对象。behavior.js 只做三件事：
  //   设置 enabled / keys / volume，每帧调 purr()，键盘事件调 key()。
  K.sound = {
    enabled: false,
    keys: 'off',
    volume: 0.6,
    voice,
// purr(amount, phase)：每帧调用，驱动呼噜声。
//   amount —— 呼噜强度 0..1（由 behavior.js 按「舒服程度」算出来）；
//   phase  —— 呼吸相位 0..1，用来做音量的周期性起伏（吸气响、呼气轻）。
// 三个提前返回：
//   1. amount <= 0.01 或总开关关闭 → 把 purrGain 平滑降到 0（不是直接置 0，避免「咔」的爆音）；
//   2. start() 失败（浏览器不支持）→ 直接放弃；
    // 注意 masterGain 的音量在函数最开头就同步，即使这次不发声也要跟上设置里的音量变化。
    purr(amount, phase) {
      if (masterGain) {
        masterGain.gain.value = this.volume;
      }
      if (!this.enabled || amount <= 0.01) {
        if (purrGain) {
          purrGain.gain.setTargetAtTime(0, ctx.currentTime, 0.08);
        }
        return;
      }
      if (!start()) {
        return;
      }
      if (!purrGain) {
        buildPurr();
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
// 呼吸起伏：sin 相位 → 0.6~1.0 的系数（最低也有 0.6，避免完全断掉）。
// 最终音量 = amount × 起伏 × 0.5，乘 0.5 是留 headroom 给按键音叠加。
      // setTargetAtTime 做一阶平滑（时间常数 60ms），比直接赋值听感自然。
      const wobble = 0.6 + Math.max(0, Math.sin(phase * Math.PI * 2)) * 0.4;
      purrGain.gain.setTargetAtTime(amount * wobble * 0.5, ctx.currentTime, 0.06);
    },
// key(code, down)：键盘事件入口。code 是 KeyboardEvent.code，down 区分按下/抬起。
// 流程：开关检查 → 确保 ctx 在跑 → 同步音量 → 清理过期记录 → 并发上限检查 → 合成。
// 并发限制的意义：快速连打时如果每键都合成 3~5 个节点，CPU 会瞬间打满，
    // 所以用「还在响的音效数」做闸门，超过 MAX_VOICES 就丢弃这次（听感上几乎无感）。
    key(code, down) {
      if (this.keys === 'off' || !start()) {
        return;
      }
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      masterGain.gain.value = this.volume;
      // 先按当前时刻过滤掉已经结束的记录，再做数量判断 —— 这样 voiceEnds 不会无限增长。
      const now = ctx.currentTime;
      voiceEnds = voiceEnds.filter(t => t > now);
      if (voiceEnds.length >= MAX_VOICES) {
        return;
      }
// 真正合成。返回值是这次音效的结束时刻；若音色在抬起时不发声会返回 at，
      // 此时不登记（end > now 才登记），避免占着并发名额。
      const end = voice(ctx, masterGain, now, this.keys, code, down);
      if (end > now) {
        voiceEnds.push(end);
      }
    },
// sounding：只读属性，当前还在响的音效数量。
    // 供 behavior.js 或调试面板观察负载，也可用于更细的节流策略。
    get sounding() {
      if (ctx) {
        return voiceEnds.filter(t => t > ctx.currentTime).length;
      } else {
        return 0;
      }
    }
  };
})();