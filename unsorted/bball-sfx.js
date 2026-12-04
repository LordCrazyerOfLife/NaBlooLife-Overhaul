(() => {
  "use strict";
  if (window.FL_BBSFX) return;
  let ac = null;
  const on = () => !(window.SETTINGS_UI && window.SETTINGS_UI.settings && window.SETTINGS_UI.settings.sound === false);
  const ctx = () => {
    if (!on()) return null;
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
      return ac;
    } catch (e) {
      return null;
    }
  };
  const noise = (a, dur) => {
    const b = a.createBuffer(1, Math.max(1, Math.floor(a.sampleRate * dur)), a.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource();
    s.buffer = b;
    return s;
  };
  const env = (a, g, t0, peak, dur) => {
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(peak, t0 + Math.min(0.02, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  };
  const tone = (a, type, f0, f1, t0, dur, vol) => {
    const o = a.createOscillator(),
      g = a.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f0, t0);
    if (f1) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    env(a, g, t0, vol, dur);
    o.connect(g).connect(a.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  };
  const burst = (a, t0, dur, vol, freq, q, type) => {
    const s = noise(a, dur),
      f = a.createBiquadFilter(),
      g = a.createGain();
    f.type = type || "bandpass";
    f.frequency.value = freq;
    f.Q.value = q || 1;
    env(a, g, t0, vol, dur);
    s.connect(f).connect(g).connect(a.destination);
    s.start(t0);
    s.stop(t0 + dur + 0.05);
  };
  const run = (fn) => {
    try {
      const a = ctx();
      if (a) fn(a, a.currentTime + 0.01);
    } catch (e) {}
  };
  const swish = () => run((a, t) => (burst(a, t, 0.32, 0.5, 5200, 0.8, "highpass"), burst(a, t + 0.05, 0.25, 0.25, 3200, 1.2)));
  const rim = () =>
    run((a, t) => {
      tone(a, "triangle", 620, 380, t, 0.22, 0.35);
      tone(a, "square", 1240, 760, t, 0.12, 0.1);
      burst(a, t, 0.08, 0.3, 2400, 2);
    });
  const brick = () => run((a, t) => (tone(a, "sine", 150, 70, t, 0.16, 0.6), burst(a, t, 0.06, 0.3, 900, 1.5)));
  const air = () => run((a, t) => burst(a, t, 0.5, 0.18, 700, 0.6));
  const buzzer = () =>
    run((a, t) => {
      [0, 0.02].forEach((d) => tone(a, "sawtooth", 155 + d * 100, 0, t, 0.85, 0.28));
      tone(a, "square", 310, 0, t, 0.85, 0.12);
    });
  const cheer = () =>
    run((a, t) => {
      burst(a, t, 1.8, 0.35, 1400, 0.4);
      burst(a, t + 0.2, 1.6, 0.25, 2600, 0.5);
      [523, 659, 784].forEach((f, i) => tone(a, "triangle", f, 0, t + 0.9 + i * 0.12, 0.35, 0.12));
    });
  const groan = () => run((a, t) => (burst(a, t, 1.1, 0.28, 500, 0.5), tone(a, "sawtooth", 260, 130, t, 1.0, 0.07)));
  const vol = (s, k) => Math.max(0.03, Math.min(1, (Number(s) || k) / k));
  // ball on the hardwood (s = impact speed m/s)
  const bounce = (s) => run((a, t) => (tone(a, "sine", 120, 55, t, 0.13, 0.45 * vol(s, 5)), burst(a, t, 0.05, 0.25 * vol(s, 5), 320, 1.2, "lowpass")));
  // ball against the glass
  const board = (s) => run((a, t) => (burst(a, t, 0.12, 0.35 * vol(s, 6), 650, 1.4), tone(a, "triangle", 210, 120, t, 0.14, 0.25 * vol(s, 6))));
  // power meter tick (p = 0..1)
  const charge = (p) => run((a, t) => tone(a, "triangle", 280 + 520 * Math.max(0, Math.min(1, Number(p) || 0)), 0, t, 0.045, 0.05));
  const whistle = () =>
    run((a, t) => {
      tone(a, "sine", 2950, 2880, t, 0.42, 0.13);
      tone(a, "sine", 3120, 3050, t, 0.42, 0.06);
      burst(a, t, 0.42, 0.05, 3000, 3);
    });
  window.FL_BBSFX = {
    swish,
    rim,
    brick,
    air,
    buzzer,
    cheer,
    groan,
    bounce,
    board,
    charge,
    whistle,
    shot(kind, made) {
      if (kind === "swish") return swish();
      if (made) return (rim(), setTimeout(swish, 140));
      if (kind === "air") return air();
      if (kind === "brick") return brick();
      if (kind === "late") return buzzer();
      return rim();
    },
    end(win) {
      buzzer();
      setTimeout(win === false ? groan : cheer, 650);
    },
  };
  console.log("[bball-sfx] loaded");
})();
