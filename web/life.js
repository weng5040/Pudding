'use strict';
// ============================================================================
// 猫咪记忆模块（life）
// ----------------------------------------------------------------------------
// 记录「猫与人之间」跨次运行的长期记忆：
//   · 第一次见面是哪天、总共认识了多少天；
//   · 亲密度（bond）以及由亲密度决定的等级称号；
//   · 每天的行为计数（今日小结卡片用的那几个数字）；
//   · 今天是不是节日（圣诞 / 春节 / 万圣节 / 相识纪念日）。
//
// 隐私约定（CONTRIBUTING.md 明确要求）：只存「次数」，绝不记录按了哪些键。
//
// 数据流：
//   页面把整个记忆对象通过 `post({ memory })` 交给宿主（Rust / Swift 外壳）落盘；
//   下次启动时宿主再通过 `cat.memory(...)` 调回 `K.life.load(saved)`。
//   在这条链路走通之前，`loaded` 一直是 false，因此不会用空记忆覆盖真实存档。
//
// 模块对外只暴露一个对象：`K.life`。
// ============================================================================
(() => {
  // 每日计数的字段清单。新增字段必须加在这里，否则不会被持久化。
  // 顺序同时决定了 `Object.fromEntries` 生成的键顺序，改动会影响存档 diff。
  const DAY_FIELDS = ['keys', 'pets', 'petSec', 'napSec', 'pushes', 'breaks', 'focus', 'blinks'];
  // 每日明细只保留最近 35 天，超出的按日期升序淘汰。
  const KEEP_DAYS = 35;
  // 等级表：[累计亲密度阈值, 称号]。数组按阈值升序，查表时从后往前找。
  const LEVELS = [[0, '刚认识'], [15, '混熟了'], [50, '亲近'], [120, '黏你'], [300, '家人']];
  // 春节（农历新年）对应的公历日期表，围巾会在前后几天出现。
  // 只列到 2035 年；超出范围时节日判断会退化为「没有春节」。
  const CNY = ['2026-02-17', '2027-02-06', '2028-01-26', '2029-02-13', '2030-02-03', '2031-01-23', '2032-02-11', '2033-01-31', '2034-02-19', '2035-02-08'];

  // 两位补零，用于拼 `YYYY-MM-DD`。
  const pad = n => String(n).padStart(2, '0');
  // 把 Date 转成本地时区的日期键 `YYYY-MM-DD`。用本地时间而非 UTC，
  // 保证「今天」与用户看到的日历一致。
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  // 全新记忆对象。`v` 是存档版本号，将来结构变更时用于迁移。
  const fresh = () => ({
    v: 1,
    firstMet: dayKey(),
    lastSeen: Date.now(),
    bond: 0,
    days: {}
  });
  // 当前记忆（唯一可变实例，外部只能通过 `get mem` 只读访问）。
  let mem = fresh();
  // 是否已经从宿主拿到了真实存档。false 期间禁止落盘，避免覆盖真实记忆。
  let loaded = false;
  // 是否有未保存的改动。
  let dirty = false;
  // 上次落盘的时间戳，用于限流（最快一分钟一次）。
  let lastSave = 0;
  // 是否允许写存档。PUDDING-FORK[F045] 上游靠它让第二只猫不写盘；Pudding 只有一只猫，
  // 这个开关保留为接口（`setPersist(false)` 仍然生效），由宿主按需下发。
  let persist = true;

  // 数值清洗：只接受「非负有限数」，其余一律归零。
  // 存档来自磁盘，可能被手工改坏或是旧版本格式，必须逐字段过滤。
  const num = v => typeof v === 'number' && isFinite(v) && v >= 0 ? v : 0;

  // 取「今天」的计数对象，不存在就新建一个全零的。
  // 顺带做旧数据裁剪：超过 KEEP_DAYS 天的日期键会被删除。
  function today() {
    const k = dayKey();
    if (!mem.days[k]) {
      mem.days[k] = Object.fromEntries(DAY_FIELDS.map(f => [f, 0]));
      // 日期键是 `YYYY-MM-DD`，字典序即时间序，可直接 sort 后从头淘汰。
      const old = Object.keys(mem.days).sort();
      while (old.length > KEEP_DAYS) {
        delete mem.days[old.shift()];
      }
    }
    return mem.days[k];
  }

  // 把消息发给宿主。macOS 走 WKWebView 的 messageHandlers，
  // 其它平台没有这个对象，可选链会静默跳过（宿主另有 IPC 通道）。
  function post(message) {
    window.webkit?.messageHandlers?.cat?.postMessage(message);
  }

  K.life = {
    // 供外部把任意 Date 转成日期键（今日小结、统计页会用到）。
    dayKey,
    // 只读暴露当前记忆，调用方不能直接替换整个对象。
    get mem() {
      return mem;
    },
    // 载入宿主交回的存档。逐字段校验类型，非法值一律回落为默认值。
    load(saved) {
      const m = fresh();
      if (saved && typeof saved === 'object') {
        // firstMet 必须是合法日期键，否则保持「今天」。
        if (/^\d{4}-\d\d-\d\d$/.test(saved.firstMet)) {
          m.firstMet = saved.firstMet;
        }
        // lastSeen 为 0 / 非法时保留默认值（现在），避免变成 1970。
        m.lastSeen = num(saved.lastSeen) || m.lastSeen;
        m.bond = num(saved.bond);
        // 逐日还原：键必须是日期格式，值必须是对象，字段逐个 num 清洗。
        // 缺失字段补 0，多余字段直接丢弃——这样旧存档也能安全读入。
        for (const [k, d] of Object.entries(saved.days || {})) {
          if (!/^\d{4}-\d\d-\d\d$/.test(k) || !d || typeof d !== 'object') {
            continue;
          }
          m.days[k] = Object.fromEntries(DAY_FIELDS.map(f => [f, num(d[f])]));
        }
      }
      // 只有「首次载入」才需要合并：此时存档到达之前可能已经累计了计数
      //（页面先跑起来、宿主后把数据递过来），这些计数不能丢。
      const previous = loaded ? null : mem;
      mem = m;
      if (previous) {
        for (const [k, d] of Object.entries(previous.days)) {
          // 存档里没有这一天就新建；`||=` 保证只在缺失时初始化。
          const into = mem.days[k] ||= Object.fromEntries(DAY_FIELDS.map(f => [f, 0]));
          for (const f of DAY_FIELDS) {
            into[f] += d[f];
          }
        }
      }
      loaded = true;
      return m;
    },
    // 开关写盘权限。宿主可以调用 setPersist(false) 关掉落盘。
    setPersist(on) {
      persist = on;
    },
    // 给今天的某个计数字段加 n（默认 1），并标记待保存。
    add(field, n = 1) {
      today()[field] += n;
      dirty = true;
    },
    // 增加亲密度。所有提升亲密的入口最终都走这里。
    addBond(points) {
      mem.bond += points;
      dirty = true;
    },
    today,
    // 计算当前等级：返回等级序号（从 1 开始）、称号、
    // 到下一级的进度（0~1，满级恒为 1）、以及下一级的阈值。
    level() {
      let i = 0;
      // 阈值升序排列，线性推进到第一个「还没达到」的档位。
      while (i + 1 < LEVELS.length && mem.bond >= LEVELS[i + 1][0]) {
        i++;
      }
      const [from, name] = LEVELS[i];
      // 满级时没有下一档，`?.` 得到 undefined。
      const next = LEVELS[i + 1]?.[0];
      return {
        level: i + 1,
        name,
        progress: next ? (mem.bond - from) / (next - from) : 1,
        next
      };
    },
    // 认识了多少天（含今天）。用本地日期算差值，避免时区导致的 ±1 天误差。
    daysTogether() {
      const [y, m, d] = mem.firstMet.split('-').map(Number);
      // `m - 1` 是因为 Date 的月份从 0 开始；最少返回 1（当天即第 1 天）。
      return Math.max(1, Math.floor((Date.now() - new Date(y, m - 1, d).getTime()) / 86400000) + 1);
    },
    // 落盘节流：默认最快一分钟一次；`force` 用于退出前强制写盘。
    tick(force = false) {
      const now = Date.now();
      // 四个放弃条件：不允许写 / 存档还没到 / 没有改动 / 距上次不足一分钟。
      if (!persist || !loaded || !dirty && !force || !force && now - lastSave < 60000) {
        return;
      }
      mem.lastSeen = now;
      lastSave = now;
      dirty = false;
      // 整块记忆交给宿主，由宿主决定存储位置与格式。
      post({
        memory: mem
      });
    },
    // 判断指定日期属于哪个节日，没有则返回 null。
    // 优先级：圣诞 > 万圣节 > 春节 > 相识纪念日。
    festival(date = new Date()) {
      const m = date.getMonth() + 1;
      const d = date.getDate();
      const key = dayKey(date);
      // 圣诞季：12 月 18~26 日。
      if (m === 12 && d >= 18 && d <= 26) {
        return 'xmas';
      }
      // 万圣节：10 月 29 日起到 11 月 1 日。
      if (m === 10 && d >= 29 || m === 11 && d === 1) {
        return 'halloween';
      }
      // 春节：以除夕前 3 天到初七为窗口（diff ∈ [-3, 8)）。
      for (const c of CNY) {
        const [y, cm, cd] = c.split('-').map(Number);
        const diff = (date - new Date(y, cm - 1, cd)) / 86400000;
        if (diff >= -3 && diff < 8) {
          return 'cny';
        }
      }
      // 相识纪念日：月日相同且不是相识当天本身（当天不算「周年」）。
      if (key.slice(5) === mem.firstMet.slice(5) && key !== mem.firstMet) {
        return 'birthday';
      }
      return null;
    },
    // 是否处于冬季（12、1、2 月），决定猫要不要缩成一团、场景要不要下雪。
    winter(date = new Date()) {
      return [12, 1, 2].includes(date.getMonth() + 1);
    }
  };
})();
