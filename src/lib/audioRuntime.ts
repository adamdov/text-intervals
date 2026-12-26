/* Self-contained Web Audio & keyboard click runtime.
   Keep zero references to outer module scope so runtime.toString() works standalone in exported HTML. */
export function runtime(): void {
  let ctx: AudioContext | undefined;

  interface VoiceHandle {
    hold?: () => void;
    release: (d: number, lin?: boolean) => void;
  }

  interface PluckConfig {
    d: number;
    B: number;
    dec: number;
    det: number;
    P: number[][];
  }

  type KbFigure = HTMLElement & {
    _snd?: string;
    _v?: Record<number, { v: VoiceHandle; hold: boolean; t?: ReturnType<typeof setTimeout> }>;
  };

  type KeyButton = HTMLElement & {
    _stopT?: number;
  };

  const TIM: Record<string, number[][]> = {
    tone: [
      [1, 1],
      [2, 0.35],
      [3, 0.15],
      [4, 0.06],
    ],
    sine: [[1, 1]],
    organ: [
      [1, 1],
      [2, 0.8],
      [3, 0.5],
      [4, 0.4],
      [6, 0.25],
      [8, 0.15],
    ],
  };

  const PL: Record<string, PluckConfig> = {
    piano: {
      d: 3,
      B: 0.0005,
      dec: 3,
      det: 0,
      P: [
        [1, 1],
        [2, 0.6],
        [3, 0.35],
        [4, 0.3],
        [5, 0.18],
        [6, 0.12],
        [7, 0.08],
        [8, 0.05],
      ],
    },
    qanun: {
      d: 3,
      B: 0,
      dec: 2.6,
      det: 1.5,
      P: [
        [1, 1],
        [2, 0.8],
        [3, 0.6],
        [4, 0.5],
        [5, 0.35],
        [6, 0.25],
        [7, 0.15],
        [8, 0.1],
      ],
    },
    oud: {
      d: 2.2,
      B: 0,
      dec: 1.7,
      det: 0,
      P: [
        [1, 1],
        [2, 0.75],
        [3, 0.5],
        [4, 0.35],
        [5, 0.22],
        [6, 0.14],
        [7, 0.09],
        [8, 0.05],
      ],
    },
  };

  let snd: string | null = null;
  (window as unknown as { ipResetSound?: () => void }).ipResetSound = function () {
    snd = null;
  };

  function valid(s: string | null): boolean {
    return !!(s && (PL[s] || TIM[s] || s === 'strings' || s === 'bowed'));
  }

  function sndNow(): string {
    if (snd) return snd;
    let s: string | null = null;
    try {
      s = localStorage.getItem('ipSound');
    } catch {
      // ignore storage errors
    }
    if (!valid(s)) s = 'piano';
    if (!s || (!PL[s] && !TIM[s] && s !== 'strings' && s !== 'bowed')) s = 'piano';
    return (snd = s);
  }

  function fsnd(fig: KbFigure): string {
    return fig.dataset.sound ? fig._snd || fig.dataset.sound : sndNow();
  }

  function mark(fig: KbFigure, i: number, on: boolean): void {
    fig.querySelectorAll('.k[data-i="' + i + '"],.im-spot[data-i="' + i + '"],[data-c="' + i + '"]').forEach(function (e) {
      e.classList.toggle('on', on);
    });
  }

  function pluck(f: number, k: string): VoiceHandle {
    const c = PL[k];
    const audio = ctx!;
    const now = audio.currentTime;
    const t = now + 0.02;
    const end = t + c.d;
    const out = audio.createGain();
    const os: OscillatorNode[] = [];
    const hs: GainNode[] = [];
    out.gain.setValueAtTime(0.1, now);
    out.gain.setValueAtTime(0.1, end - 0.4);
    out.gain.linearRampToValueAtTime(0, end);
    out.connect(audio.destination);

    c.P.forEach(function (p) {
      const m = p[0];
      const fr = f * m * Math.sqrt(1 + c.B * m * m);
      if (fr > 16000) return;
      (c.det && m === 1 ? [-c.det, c.det] : [0]).forEach(function (dt) {
        const o = audio.createOscillator();
        const h = audio.createGain();
        const a = p[1] * (c.det && m === 1 ? 0.5 : 1);
        o.frequency.value = fr;
        o.detune.value = dt;
        h.gain.setValueAtTime(0, now);
        h.gain.setValueAtTime(0, t);
        h.gain.linearRampToValueAtTime(a, t + 0.004);
        h.gain.exponentialRampToValueAtTime(0.0005, t + (2.2 * c.dec) / Math.pow(m, 0.7));
        o.connect(h);
        h.connect(out);
        o.start(t);
        os.push(o);
        hs.push(h);
      });
    });

    let held = false;
    let released = false;
    const stopAll = function () {
      os.forEach(function (o) {
        try {
          o.stop();
        } catch {
          // ignore already stopped
        }
      });
    };
    const to = setTimeout(stopAll, (c.d + 0.15) * 1000);
    return {
      hold: function () {
        held = true;
        clearTimeout(to);
        const n = audio.currentTime;
        out.gain.cancelScheduledValues(n);
        out.gain.setValueAtTime(0.1, n);
        hs.forEach(function (h) {
          const v = Math.max(h.gain.value, 0.0002);
          h.gain.cancelScheduledValues(n);
          h.gain.setValueAtTime(v, n);
        });
      },
      release: function (d: number) {
        if (released) return;
        released = true;
        clearTimeout(to);
        const n = audio.currentTime;
        const curOut = held || n <= end - 0.4 ? 0.1 : n >= end ? 0 : 0.1 * ((end - n) / 0.4);
        out.gain.cancelScheduledValues(n);
        out.gain.setValueAtTime(curOut, n);
        out.gain.linearRampToValueAtTime(0, n + d);
        setTimeout(stopAll, d * 1000 + 80);
      },
    };
  }

  function voice(f: number, kind: string): VoiceHandle {
    if (PL[kind]) return pluck(f, kind);
    const audio = ctx!;
    const now = audio.currentTime;
    const t = now + 0.02;
    const g = audio.createGain();
    const os: OscillatorNode[] = [];
    const peak = kind === 'organ' ? 0.12 : 0.2;
    const atk = kind === 'strings' ? 0.12 : kind === 'bowed' ? 0.09 : 0.03;
    g.connect(audio.destination);
    g.gain.setValueAtTime(0, now);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + atk);
    if (kind === 'strings' || kind === 'bowed') {
      const bw = kind === 'bowed';
      const lp = audio.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = bw ? Math.min(7000, Math.max(1200, f * 7)) : Math.min(6000, f * 5);
      lp.connect(g);
      (bw ? [0] : [-6, 6]).forEach(function (d) {
        const o = audio.createOscillator();
        const h = audio.createGain();
        o.type = 'sawtooth';
        o.frequency.value = f;
        o.detune.value = d;
        h.gain.value = bw ? 1 : 0.5;
        o.connect(h);
        h.connect(lp);
        o.start(t);
        os.push(o);
      });
    } else {
      (TIM[kind] || TIM.tone).forEach(function (p) {
        const o = audio.createOscillator();
        const h = audio.createGain();
        o.frequency.value = f * p[0];
        h.gain.value = p[1];
        o.connect(h);
        h.connect(g);
        o.start(t);
        os.push(o);
      });
    }
    let released = false;
    return {
      release: function (d: number, lin?: boolean) {
        if (released) return;
        released = true;
        const n = audio.currentTime;
        const curGain = n <= t ? 0 : n < t + atk ? peak * ((n - t) / atk) : peak;
        g.gain.cancelScheduledValues(n);
        g.gain.setValueAtTime(curGain, n);
        if (lin || curGain <= 0.0001) {
          g.gain.linearRampToValueAtTime(0, n + d);
        } else {
          g.gain.exponentialRampToValueAtTime(0.0001, n + d);
        }
        os.forEach(function (o) {
          try {
            o.stop(n + d + 0.05);
          } catch {
            // ignore already stopped
          }
        });
      },
    };
  }

  let wasHidden = false;
  let interrupted = false;
  let wakeTime = 0;
  let wakeWall = 0;

  function hasHeld(): boolean {
    let held = false;
    document.querySelectorAll('.kb,.im').forEach(function (el) {
      const fig = el as KbFigure;
      if (!fig._v) return;
      Object.keys(fig._v).forEach(function (k) {
        if (fig._v![+k]?.hold) held = true;
      });
    });
    return held;
  }

  function clearAllVoices(): void {
    document.querySelectorAll('.kb,.im').forEach(function (el) {
      const fig = el as KbFigure;
      if (fig._v) {
        Object.keys(fig._v).forEach(function (k) {
          const rec = fig._v![+k];
          if (rec?.t) clearTimeout(rec.t);
        });
        fig._v = {};
      }
      fig.querySelectorAll('.k.on,.im-spot.on,[data-c].on').forEach(function (k) {
        k.classList.remove('on');
      });
    });
  }

  function releaseAllHeldOnImages(exceptFig: KbFigure | null): void {
    document.querySelectorAll('.im').forEach(function (el) {
      const imFig = el as KbFigure;
      if (exceptFig && imFig === exceptFig) return;
      if (!imFig._v) return;
      Object.keys(imFig._v).forEach(function (k) {
        const idx = +k;
        const rec = imFig._v![idx];
        if (!rec || !rec.hold) return;
        if (rec.t) clearTimeout(rec.t);
        rec.v.release(0.3);
        delete imFig._v![idx];
        mark(imFig, idx, false);
      });
    });
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      wasHidden = true;
    } else if (document.visibilityState === 'visible' && ctx) {
      wakeTime = ctx.currentTime;
      wakeWall = Date.now();
      const st = ctx.state as string;
      if (st === 'interrupted' || st === 'closed') {
        interrupted = true;
      } else if (st === 'suspended') {
        try {
          ctx.resume().catch(function () {
            // ignore resume errors outside user gesture
          });
        } catch {
          // ignore resume errors outside user gesture
        }
      }
    }
  });

  window.addEventListener('pagehide', function () {
    wasHidden = true;
  });

  window.addEventListener('pageshow', function (e: PageTransitionEvent) {
    if (e.persisted) wasHidden = true;
    if (ctx) {
      wakeTime = ctx.currentTime;
      wakeWall = Date.now();
      const st = ctx.state as string;
      if (st === 'interrupted' || st === 'closed') {
        interrupted = true;
      }
    }
  });

  document.addEventListener('click', function (e: MouseEvent) {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    const b = target.closest('.k,.im-spot,[data-act]') as KeyButton | null;
    const fig = b ? (b.closest('.kb,.im') as KbFigure | null) : null;
    const keepImFig =
      b && fig && fig.classList.contains('im') && (b.classList.contains('im-spot') || b.classList.contains('k'))
        ? fig
        : null;
    releaseAllHeldOnImages(keepImFig);
    const it = target.closest('.smenu [data-snd]') as HTMLElement | null;
    if (it) {
      const f2 = it.closest('.kb,.im') as KbFigure | null;
      if (f2) {
        if (f2.dataset.sound) f2._snd = it.dataset.snd;
        else {
          snd = it.dataset.snd || 'piano';
          try {
            localStorage.setItem('ipSound', snd);
          } catch {
            // ignore storage errors
          }
        }
      }
      document.querySelectorAll('.smenu').forEach(function (m) {
        (m as HTMLElement).hidden = true;
      });
      return;
    }
    if (!target.closest('[data-act=snd]')) {
      document.querySelectorAll('.smenu').forEach(function (m) {
        (m as HTMLElement).hidden = true;
      });
    }
    if (!b || !fig) return;
    const F: number[] = JSON.parse(fig.dataset.f || '[]');
    if (b.dataset.act === 'snd') {
      const m = fig.querySelector('.smenu') as HTMLElement;
      const open = m.hidden;
      document.querySelectorAll('.smenu').forEach(function (x) {
        (x as HTMLElement).hidden = true;
      });
      m.hidden = !open;
      m.querySelectorAll('[data-snd]').forEach(function (x) {
        x.classList.toggle('sel', (x as HTMLElement).dataset.snd === fsnd(fig));
      });
      return;
    }
    if (b.dataset.act === 'grid') {
      const g = fig.querySelector('.grid') as HTMLElement;
      g.hidden = !g.hidden;
      b.classList.toggle('open', !g.hidden);
      b.setAttribute('aria-expanded', String(!g.hidden));
      return;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (ctx) {
      const st = ctx.state as string;
      const clockFrozen =
        wasHidden &&
        st === 'running' &&
        Date.now() - wakeWall > 150 &&
        ctx.currentTime <= wakeTime + 0.001;
      const stale =
        interrupted ||
        st === 'interrupted' ||
        st === 'closed' ||
        (wasHidden && (st !== 'running' || clockFrozen || !hasHeld()));
      if (stale) {
        clearAllVoices();
        try {
          ctx.close().catch(function () {
            // ignore close errors
          });
        } catch {
          // ignore close errors
        }
        ctx = undefined;
      }
    }
    wasHidden = false;
    interrupted = false;

    if (!ctx) {
      ctx = new AC();
      const created = ctx;
      created.addEventListener('statechange', function () {
        if (created === ctx && ((created.state as string) === 'interrupted' || created.state === 'closed')) {
          interrupted = true;
        }
      });
    }

    const i = +(b.dataset.i || 0);
    const freq = b.dataset.hz ? +b.dataset.hz : F[i];
    if (!freq || !isFinite(freq)) return;
    const kind = b.dataset.sound || fsnd(fig);
    const detail = e.detail;

    const trigger = function () {
      fig._v = fig._v || {};
      const cur = fig._v[i];
      if (detail > 1) {
        if (b._stopT && Date.now() - b._stopT < 600) return;
        if (cur && !cur.hold) {
          if (cur.t) clearTimeout(cur.t);
          if (cur.v.hold) cur.v.hold();
          cur.hold = true;
          mark(fig, i, true);
          return;
        }
        if (cur) return;
        const hv = voice(freq, kind);
        if (hv.hold) hv.hold();
        fig._v[i] = { v: hv, hold: true };
        mark(fig, i, true);
        return;
      }
      if (cur && cur.hold) {
        cur.v.release(0.3);
        delete fig._v[i];
        mark(fig, i, false);
        b._stopT = Date.now();
        return;
      }
      Object.keys(fig._v).forEach(function (key) {
        const idx = +key;
        const prev = fig._v![idx];
        if (!prev || prev.hold) return;
        if (prev.t) clearTimeout(prev.t);
        prev.v.release(idx === i ? 0.05 : PL[kind] ? 0.08 : 0.06, true);
        delete fig._v![idx];
        if (idx !== i) mark(fig, idx, false);
      });
      const rec: { v: VoiceHandle; hold: boolean; t?: ReturnType<typeof setTimeout> } = {
        v: voice(freq, kind),
        hold: false,
      };
      rec.t = setTimeout(
        function () {
          if (!PL[kind]) rec.v.release(0.11, true);
          if (fig._v && fig._v[i] === rec) delete fig._v[i];
          setTimeout(function () {
            if (!fig._v || !fig._v[i]) mark(fig, i, false);
          }, 130);
        },
        PL[kind] ? 600 : 640
      );
      fig._v[i] = rec;
      mark(fig, i, true);
    };

    if (ctx.state !== 'running') {
      let done = false;
      const go = function () {
        if (done) return;
        done = true;
        clearTimeout(guard);
        if (ctx && (ctx.state as string) !== 'running') interrupted = true;
        trigger();
      };
      const guard = setTimeout(go, 120);
      try {
        ctx.resume().then(go, function () {
          interrupted = true;
          go();
        });
      } catch {
        interrupted = true;
        go();
      }
    } else {
      trigger();
    }
  });
}

export function initAudioRuntime(): void {
  const w = window as unknown as { __ipRuntimeInit?: boolean; ipResetSound?: () => void };
  if (w.__ipRuntimeInit) return;
  w.__ipRuntimeInit = true;
  runtime();
}

export function resetAudioSound(): void {
  const w = window as unknown as { ipResetSound?: () => void };
  if (w.ipResetSound) w.ipResetSound();
}
