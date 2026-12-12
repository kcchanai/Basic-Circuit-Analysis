// Teaching models. Resistive examples use V, kΩ, mA. Time controls use ms.
// Compute each loaded port from its own network so equivalence is a testable result.
export function portVoltage(model, load) {
  switch (model) {
    case 0: return 9 / (1 + 3 * (1 / 6 + 1 / load)); // PO, loaded divider
    case 1: return 6 / (1 + 2 / load); // PT, Thévenin
    case 2: return 3 / (1 / 2 + 1 / load); // PN, Norton
    case 3: return 3 / (1 / 3 + 1 / 6 + 1 / load); // PX, before combining shunts
    default: throw new RangeError("Unknown port model");
  }
}

export function divider(supply, feed, fixed, load) {
  const v = supply / (1 + feed * (1 / fixed + 1 / load));
  return { supply, feed, fixed, load, v, incoming: (supply - v) / feed, permanent: v / fixed, sensor: v / load };
}

export function floating(gain, x, ra, rb) {
  const drop = gain * x;
  const b = (3 - drop / ra) / (1 / ra + 1 / rb),
    a = b + drop;
  return { a, b, drop, ia: a / ra, ib: b / rb };
}

export function amplifier(input, build) {
  const rail = build ? 6 : 5;
  const clip = (x) => Math.min(rail, Math.max(-rail, x));
  const oi = clip(-4 * input),
    on = clip(5 * input),
    out = clip(3 * input);
  return { oi, on, ni: (4 * input + oi) / 5, out, n: out / 3, rail };
}

export const circuitsRC = [
  { name: "Starter · 15 µF", cap: 15, r: 2, initial: 0.6, high: 3, fall: 241, end: 421 },
  { name: "Part B · 470 nF", cap: 0.47, r: 10, initial: 0, high: 4, fall: 41, end: 70 },
  { name: "Compare · 940 nF", cap: 0.94, r: 10, initial: 0, high: 4, fall: 41, end: 70 },
];
export const circuitsRL = [
  { name: "Starter · 96 mH", L: 96, r: 24, initial: -100, high: 500, fall: 33, end: 62 },
  { name: "Two coils · 40 + 40 mH", L: 80, r: 40, initial: 0, high: 100, fall: 21, end: 35 },
];

// Return the actual state at the second edge, including any incomplete charge.
export function pulse(cfg, t, left = false) {
  const { cap, r, L, initial, high, fall } = cfg;
  const tau = cap ? cap * r : L / r;
  const atFall = high + (initial - high) * Math.exp(-(fall - 1) / tau);
  const early = t < 1 || (left && t === 1),
    late = t > fall || (!left && t === fall);
  const edge = early ? 0 : late ? fall : 1;
  const target = early ? initial : late ? 0 : high;
  const x = target + ((late ? atFall : initial) - target) * Math.exp(-(t - edge) / tau);
  const volts = cap ? x : ((target - x) * r) / 1000;
  const mA = cap ? (target - x) / r : x;
  return {
    volts,
    mA,
    tau,
    edge,
    target,
    atFall,
    cap,
    L,
    high,
    charge: cap ? cap * volts : 0,
    power: volts * mA,
    energy: cap ? 0.5 * cap * volts ** 2 : 0.0005 * L * mA ** 2,
  };
}

export const parallelCases = [
  { name: "13a · Release", R: 40, C: 100, source: 0, end: 180 },
  { name: "13b · Step", R: 50, C: 100, source: 20, end: 180 },
  { name: "Part B · Step", R: 100, C: 25, source: 8, end: 60 },
];
// The release has poles −50 and −200 per second. Both driven cases
// have repeated roots. Branch currents use the A-to-ground reference.
export function parallel(cfg, t) {
  const s = t / 1000,
    { source, R, C } = cfg;
  let v, il, ic;
  if (source === 0) {
    const a = Math.exp(-50 * s),
      b = Math.exp(-200 * s);
    v = (8 * b - 2 * a) / 3;
    il = (40 * (a - b)) / 3;
    ic = (10 * a - 160 * b) / 3;
  } else {
    const x = (s * 500000) / (R * C),
      e = Math.exp(-x);
    v = ((source * 1000) / C) * s * e;
    il = source * (1 - (1 + x) * e);
    ic = source * (1 - x) * e;
  }
  return { v, il, ic, ir: (v * 1000) / R, source, R, C };
}

export const seriesCases = [
  { name: "14a · Release", v0: 4, L: 0.25, R: 60, end: 140 },
  { name: "14b · 5 V step", drive: 5, v0: 0, L: 0.25, R: 100, end: 140 },
  { name: "Part B · Release", v0: 3, L: 0.1, R: 20, end: 35 },
];
export function series(cfg, ms) {
  const { L, R, v0, drive } = cfg,
    C = 0.0001;
  const a = R / (2 * L),
    t = ms / 1000;
  if (drive) {
    // 14b is critically damped. With an initially uncharged C, the work
    // delivered by the constant source is Vs times the charge that has flowed.
    const decay = Math.exp(-a * t);
    const v = drive * (1 - (1 + a * t) * decay),
      i = (drive * t * decay) / L;
    const eC = 500 * C * v * v,
      eL = 500 * L * i * i,
      supplied = 1000 * drive * C * v;
    return { R, L, drive, v0, v, i, eC, eL, initial: 0, supplied, heat: Math.max(0, supplied - eC - eL) };
  }
  const w = Math.sqrt(1 / (L * C) - a * a);
  const factor = v0 * Math.exp(-a * t);
  const v = factor * (Math.cos(w * t) + (a / w) * Math.sin(w * t));
  const i = (-factor * Math.sin(w * t)) / (L * w);
  const initial = 500 * C * v0 * v0,
    eC = 500 * C * v * v,
    eL = 500 * L * i * i;
  return {
    R,
    L,
    v0,
    v,
    i,
    eC,
    eL,
    initial,
    heat: Math.max(0, initial - eL - eC),
    zero: (1000 * (Math.PI - Math.atan2(w, a))) / w,
  };
}

export const sweeps = [
  { name: "15a · Series", parallel: false, L: 0.25, C: 1e-4, Rs: [20, 100, 250], final: 1, end: 140 },
  { name: "15b · Parallel", parallel: true, L: 1, C: 1e-4, Rs: [25, 50, 100], final: 20, end: 180 },
  { name: "Part B · Parallel", parallel: true, L: 0.064, C: 1e-5, Rs: [20, 40, 80], final: 12, end: 30 },
];
// Step response with zero initial energy. The output is capacitor voltage
// for series and inductor current for parallel. Keep all three root cases.
export function stepCurve(cfg, R) {
  const a = cfg.parallel ? 1 / (2 * R * cfg.C) : R / (2 * cfg.L);
  const w0 = 1 / Math.sqrt(cfg.L * cfg.C),
    w = Math.sqrt(Math.abs(w0 * w0 - a * a));
  if (Math.abs(a - w0) < w0 * 1e-9)
    return (ms) => {
      const t = ms / 1000;
      return cfg.final * (1 - (1 + a * t) * Math.exp(-a * t));
    };
  if (a < w0)
    return (ms) => {
      const t = ms / 1000;
      return cfg.final * (1 - Math.exp(-a * t) * (Math.cos(w * t) + (a * Math.sin(w * t)) / w));
    };
  return (ms) => {
    const t = ms / 1000;
    return cfg.final * (1 - ((a + w) * Math.exp((-a + w) * t) - (a - w) * Math.exp((-a - w) * t)) / (2 * w));
  };
}
