(() => {
  const MiB = 1024 * 1024;

  const round = (value, digits = 2) => {
    if (!Number.isFinite(value)) return null;
    const factor = 10 ** digits;
    return Math.round(value * factor) / factor;
  };

  const percentile = (sorted, p) => {
    if (!sorted.length) return null;
    const position = (sorted.length - 1) * p;
    const lower = Math.floor(position);
    const upper = Math.ceil(position);
    if (lower === upper) return sorted[lower];
    return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
  };

  const readMemory = () => {
    const memory = performance.memory;
    if (!memory) return null;
    return {
      usedMiB: round(memory.usedJSHeapSize / MiB, 1),
      totalMiB: round(memory.totalJSHeapSize / MiB, 1),
      limitMiB: round(memory.jsHeapSizeLimit / MiB, 1),
    };
  };

  const readSnapshot = () => {
    const canvases = Array.from(document.querySelectorAll('canvas'));
    const canvas = canvases.sort((a, b) => (b.width * b.height) - (a.width * a.height))[0];
    const rect = canvas ? canvas.getBoundingClientRect() : null;
    return {
      userAgent: navigator.userAgent,
      hardwareConcurrency: navigator.hardwareConcurrency || null,
      devicePixelRatio: window.devicePixelRatio,
      screen: { width: screen.width, height: screen.height, colorDepth: screen.colorDepth },
      viewport: { width: window.innerWidth, height: window.innerHeight },
      canvasCount: canvases.length,
      canvas: canvas ? {
        backingWidth: canvas.width,
        backingHeight: canvas.height,
        cssWidth: rect ? round(rect.width, 1) : null,
        cssHeight: rect ? round(rect.height, 1) : null,
      } : null,
      jsHeap: readMemory(),
      visibilityState: document.visibilityState,
    };
  };

  const api = {
    result: null,
    _active: null,

    start(label = 'scene', seconds = 60) {
      if (this._active) {
        throw new Error('Ya hay una medición en curso. Usa __h2oBench.stop() primero.');
      }
      const durationMs = Math.max(10, Math.min(600, Number(seconds) || 60)) * 1000;
      const startedAt = performance.now();
      const startedAtIso = new Date().toISOString();
      const before = readSnapshot();
      const samples = [];
      const active = { done: false, rafId: 0, finish: null };
      let previousTimestamp = null;
      this.result = null;
      this._active = active;

      const finish = (reason) => {
        if (active.done) return this.result;
        active.done = true;
        if (active.rafId) cancelAnimationFrame(active.rafId);
        document.removeEventListener('visibilitychange', onVisibilityChange);

        const endedAt = performance.now();
        const elapsedSeconds = (endedAt - startedAt) / 1000;
        const intervals = samples.map((sample) => sample.ms);
        const sorted = intervals.slice().sort((a, b) => a - b);
        const meanMs = intervals.length
          ? intervals.reduce((total, value) => total + value, 0) / intervals.length
          : null;
        const slowCount = (threshold) => intervals.filter((value) => value > threshold).length;
        const bins = new Map();
        for (const sample of samples) {
          const second = Math.floor(sample.elapsedMs / 1000);
          bins.set(second, (bins.get(second) || 0) + 1);
        }
        const fullSecondFps = Array.from(bins.entries())
          .filter(([second]) => second < Math.floor(elapsedSeconds))
          .map(([, count]) => count);
        const after = readSnapshot();
        const heapDelta = before.jsHeap && after.jsHeap
          ? round(after.jsHeap.usedMiB - before.jsHeap.usedMiB, 1)
          : null;

        const result = {
          label,
          startedAt: startedAtIso,
          reason,
          durationSeconds: round(elapsedSeconds, 2),
          frameCount: intervals.length,
          averageFps: meanMs ? round(1000 / meanMs, 2) : null,
          frameIntervalMs: {
            mean: round(meanMs),
            p50: round(percentile(sorted, 0.50)),
            p95: round(percentile(sorted, 0.95)),
            p99: round(percentile(sorted, 0.99)),
            max: sorted.length ? round(sorted[sorted.length - 1]) : null,
          },
          slowFrames: {
            over16_67ms: slowCount(16.67),
            over20ms: slowCount(20),
            over33_33ms: slowCount(33.33),
            over50ms: slowCount(50),
            over16_67msPct: intervals.length ? round(slowCount(16.67) * 100 / intervals.length, 2) : null,
          },
          perSecondFps: {
            minimum: fullSecondFps.length ? Math.min(...fullSecondFps) : null,
            maximum: fullSecondFps.length ? Math.max(...fullSecondFps) : null,
            samples: fullSecondFps,
          },
          jsHeapDeltaMiB: heapDelta,
          environmentBefore: before,
          environmentAfter: after,
          frameIntervalsMs: intervals.map((value) => round(value, 2)),
        };

        this.result = result;
        this._active = null;
        console.info('[H2O QA] Medición terminada. Copia el resultado con: copy(JSON.stringify(__h2oBench.result, null, 2))');
        console.log(JSON.stringify(result, null, 2));
        return result;
      };

      const onVisibilityChange = () => {
        if (document.hidden) finish('document-hidden');
      };
      active.finish = finish;
      document.addEventListener('visibilitychange', onVisibilityChange);

      const tick = (timestamp) => {
        if (active.done) return;
        if (document.hidden) {
          finish('document-hidden');
          return;
        }
        if (previousTimestamp !== null) {
          const delta = timestamp - previousTimestamp;
          if (delta > 0 && delta < 1000) {
            samples.push({ ms: delta, elapsedMs: timestamp - startedAt });
          }
        }
        previousTimestamp = timestamp;
        if (timestamp - startedAt >= durationMs) {
          finish('completed');
          return;
        }
        active.rafId = requestAnimationFrame(tick);
      };

      active.rafId = requestAnimationFrame(tick);
      console.info('[H2O QA] Medición iniciada:', label, '(' + (durationMs / 1000) + ' s). No cambies de pestaña.');
      return { status: 'started', label, seconds: durationMs / 1000, environment: before };
    },

    stop() {
      if (!this._active) return this.result;
      return this._active.finish('manual-stop');
    },
  };

  Object.defineProperty(api, 'running', { get() { return Boolean(api._active); } });
  window.__h2oBench = api;
  console.info('[H2O QA] Medidor cargado. Ejecuta __h2oBench.start("villa-lluvia", 60).');
  return api;
})();