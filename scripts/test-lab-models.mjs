import assert from "node:assert/strict";
import {
  portVoltage,
  divider,
  floating,
  amplifier,
  circuitsRC,
  circuitsRL,
  pulse,
  parallel,
  parallelCases,
  series,
  seriesCases,
  sweeps,
  stepCurve,
} from "../site/lab-math.mjs";

function near(measured, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(measured - expected) <= tolerance, measured + " differs from " + expected);
}

for (const model of [0, 1, 2, 3]) {
  for (const [load, voltage] of [[1, 2], [2, 3], [4, 4], [6, 4.5], [Infinity, 6]]) {
    const v = portVoltage(model, load);
    near(v, voltage);
    // Current into the original port is positive. Units are mA.
    near((9 - v) / 3 - v / 6 - v / load, 0);
  }
}

// The 9 V starter has three branch currents. Only the selected return enters KVL.
for (const [supply, feed, shunt, sensor, expected] of [
  [9, 1, 3, 6, 6],
  [10, 1, 2, 2, 5],
  [12, 6, 6, Infinity, 6],
  [12, 6, 6, 3, 3],
  [9, 3, 3, 6, 3.6],
  [9, 1.5, 1.5, 6, 4],
]) {
  const s = divider(supply, feed, shunt, sensor);
  near(s.v, expected);
  near(s.incoming - s.permanent - s.sensor, 0);
  near(-supply + feed * s.incoming + s.v, 0);
}
for (const [gain, x, ra, rb] of [
  [2, 1.5, 2, 1],
  [3, 1, 3, 1.5],
  [3, 0.5, 3, 1.5],
]) {
  const { a, b, ia, ib } = floating(gain, x, ra, rb);
  near(3 - ia - ib, 0);
  near(a - b, gain * x);
}
for (const load of [1, 2, 4, 6]) {
  const port = divider(9, 3, 6, load).v;
  near(port, (6 * load) / (2 + load));
  near(3 - port / 2 - port / load, 0);
  near(3 - port / 3 - port / 6 - port / load, 0);
}
near(amplifier(0.36, false).oi, -1.44);
near(amplifier(0.36, false).on, 1.8);
near(amplifier(1.8, false).ni, 0.44);
near(amplifier(-2.5, true).out, -6);
near(amplifier(2.5, true).n, 2);

// Evaluate left and right limits at the exact same time. A small voltage
// (or current) residual at turn-off matters with the slower filters.
for (const cfg of [...circuitsRC, ...circuitsRL]) {
  const state = cfg.cap ? "volts" : "mA",
    jump = cfg.cap ? "mA" : "volts";
  for (const t of [1, cfg.fall]) {
    const before = pulse(cfg, t, true),
      after = pulse(cfg, t);
    near(before[state], after[state]);
    assert.ok(Math.abs(before[jump] - after[jump]) > 0.01);
    const atTau = pulse(cfg, t + after.tau);
    near(atTau[state] - after.target, (before[state] - after.target) / Math.E);
  }
  near(pulse(cfg, 0)[state], cfg.initial);
}
near(pulse(circuitsRC[0], 1).tau, 30);
near(pulse(circuitsRL[0], 1).volts, 14.4);
near(pulse(circuitsRL[1], 21).volts, -4 * (1 - Math.exp(-10)));
for (const c of circuitsRC.slice(1)) near(pulse(c, 1 + c.r * c.cap * Math.log(2)).energy, 2 * c.cap);

// Times are in ms. The parallel currents are in mA, the series current in A.
const h = 0.0001;
for (const cfg of parallelCases) {
  const read = (t) => parallel(cfg, t);
  const L = 1; // Every Week 13 coil is 1 H.
  for (let k = 1; k < 160; k++) {
    const t = (k * cfg.end) / 160;
    const { source, v, ir, ic, il } = read(t);
    near(source - ir - ic - il, 0);
    near((cfg.C * (read(t + h).v - read(t - h).v)) / (2 * h), ic, 1e-6);
    near((L * (read(t + h).il - read(t - h).il)) / (2 * h), v, 1e-6);
  }
  if (cfg.source) near(read((cfg.C * cfg.R) / 500).ic, 0);
  else near(read(Math.log(4) / 0.15).v, 0);
}

for (const cfg of seriesCases) {
  const read = (t) => series(cfg, t);
  near(read(0).v, cfg.v0);
  near(read(0).i, 0);
  let loss = 0;
  for (let k = 1; k < 250; k++) {
    const t = (k * cfg.end) / 250;
    const { initial, supplied = 0, eC, eL, heat, v, i } = read(t);
    const dI = (read(t + h).i - read(t - h).i) / (2 * h);
    near(-(cfg.drive ?? 0) + cfg.R * i + cfg.L * 1000 * dI + v, 0, 1e-6);
    near(initial + supplied, eC + eL + heat);
    assert.ok(heat + 1e-10 >= loss);
    loss = heat;
  }
  if (cfg.drive) near(read(5).v, 5 * (1 - 2 / Math.E));
  else {
    const atZero = read(read(0).zero);
    near(atZero.v, 0);
    assert.ok(atZero.i < 0);
    near(atZero.eL, cfg.R === 60 ? 0.029 : 0.127, 0.0006);
  }
}

for (const cfg of sweeps) {
  for (const [j, R] of cfg.Rs.entries()) {
    const response = stepCurve(cfg, R);
    near(response(0), 0);
    near(response(5000), cfg.final);
    const samples = Array.from({ length: 500 }, (_, k) => response((cfg.end * k) / 500));
    assert.equal(Math.max(...samples) > cfg.final * 1.01, j === (cfg.parallel ? 2 : 0));
  }
}
console.log("Lab models passed KCL, KVL, source equivalence, gain, continuity, energy and damping checks.");
