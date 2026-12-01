// PUDDING-FORK[F030] Lightweight front-end diagnostics. Loaded before every other script so a
// later module error still reaches the host. The Rust logger drops everything when mode=off.
(function () {
  var queue = [];
  var timer = 0;
  var longTasks = 0;
  var longTaskMs = 0;
  var seq = 0;

  function text(value, limit) {
    var out;
    try {
      out = typeof value === 'string' ? value : JSON.stringify(value);
    } catch (_) {
      out = String(value);
    }
    if (out == null) out = '';
    if (out.length > limit) out = out.slice(0, limit) + '…';
    return out;
  }

  function flush() {
    if (timer) { clearTimeout(timer); timer = 0; }
    if (!queue.length) return;
    var events = queue.splice(0, queue.length);
    var invoke = window.__TAURI_INTERNALS__ && window.__TAURI_INTERNALS__.invoke;
    if (typeof invoke !== 'function') return;
    try {
      invoke('log_frontend', { events: events }).catch(function () {});
    } catch (_) {}
  }

  function push(level, cat, event, data) {
    queue.push({
      level: level,
      cat: cat || 'web',
      event: event,
      data: {
        seq: ++seq,
        page: location.pathname.split('/').pop() || 'index.html',
        href: text(location.href, 300),
        detail: text(data == null ? {} : data, 4000)
      }
    });
    if (queue.length >= 32 || level === 'error') {
      flush();
    } else if (!timer) {
      timer = setTimeout(flush, 2000);
    }
  }

  function metric(event, data) {
    push('info', 'perf', event, data);
  }

  function stats() {
    return { queued: queue.length, longTasks: longTasks, longTaskMs: Math.round(longTaskMs) };
  }

  var originalError = console.error ? console.error.bind(console) : function () {};
  console.error = function () {
    var args = Array.prototype.slice.call(arguments);
    push('error', 'web', 'console_error', { args: args.map(function (x) { return text(x, 1000); }) });
    return originalError.apply(console, args);
  };

  window.addEventListener('error', function (event) {
    push('error', 'crash', 'js_error', {
      message: text(event.message, 1000),
      source: text(event.filename, 500),
      line: event.lineno || 0,
      column: event.colno || 0,
      stack: text(event.error && event.error.stack, 3000)
    });
  }, true);

  window.addEventListener('unhandledrejection', function (event) {
    push('error', 'crash', 'unhandled_rejection', {
      reason: text(event.reason && (event.reason.stack || event.reason.message || event.reason), 3000)
    });
  });

  window.addEventListener('webglcontextlost', function (event) {
    push('error', 'crash', 'webgl_context_lost', { statusMessage: text(event.statusMessage, 500) });
  }, true);

  document.addEventListener('visibilitychange', function () {
    push('debug', 'web', 'visibility', { state: document.visibilityState });
  });

  // PUDDING-FORK[F037] 焦点/显示/尺寸变化打一条时间线：Chromium 在窗口被遮挡、失焦或
  // 被最小化时可能停掉 GPU 合成，阶跃发生前后有没有这些事件，是分「内部变慢」还是
  // 「窗口状态被改了」最直接的证据。
  ['focus', 'blur', 'pageshow', 'pagehide', 'resize'].forEach(function (name) {
    window.addEventListener(name, function () {
      push('debug', 'web', 'window_' + name, {
        state: document.visibilityState,
        hidden: !!document.hidden,
        focus: !!document.hasFocus(),
        w: window.innerWidth,
        h: window.innerHeight
      });
    }, true);
  });

  try {
    if (typeof PerformanceObserver !== 'undefined') {
      var observer = new PerformanceObserver(function (list) {
        list.getEntries().forEach(function (entry) {
          if (entry.entryType === 'longtask' || entry.name === 'longtask') {
            longTasks += 1;
            longTaskMs += entry.duration || 0;
            metric('long_task', { durationMs: Math.round(entry.duration || 0) });
          }
        });
      });
      observer.observe({ entryTypes: ['longtask'] });
    }
  } catch (_) {}

  window.addEventListener('pagehide', flush);
  window.PuddingLog = { push: push, metric: metric, stats: stats, flush: flush };
})();
