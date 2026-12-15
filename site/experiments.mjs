import { group, base, block, rod, ball, lit, ring, resistor, span, vector, clamp, V } from "./objects.mjs";
import { resistanceBands } from "./bench.mjs";

const mint = 0x64ffdb,
  amber = 0xffb145,
  sky = 0x7cc2ff;
const reading = (value) => String(+value.toFixed(3)).replace("-", "−") + " V";

// Paths show the chosen algebraic walks. A bright marker traces the path once,
// never representing charge carriers or a claim about their physical speed.
export function meshes({ root, mat, tag, kind }) {
  const lab = kind === "lab-mesh";
  base(root, mat, 9.45, 5.9, -0.16);
  const x = 3.86,
    z = 2.06,
    h = 0.16;
  const pole = (a, b) => [a, h, b];
  const west = pole(-x, -z),
    a = pole(0, -z),
    b = pole(x, -z);
  const low = pole(0, z),
    sw = pole(-x, z),
    se = pole(x, z);
  const fixed = [
    [west, a],
    [a, b],
    [a, low],
    [b, se],
  ];
  const resistors = fixed.map(([from, to], i) => {
    const r = resistor(root, mat.alloy, resistanceBands(2000), i === 2 ? 0xe8a771 : 0xf8d8a4);
    span(r, from, to, 1.55);
    return r;
  });
  const port = (x, c) => {
    const body = group(root);
    rod(body, pole(x, -z), pole(x, z), 0.055, mat.alloy);
    rod(body, pole(x, -0.75), pole(x, 0.75), 0.37, mat.plastic);
    for (const d of [-1, 1]) rod(body, pole(x, d * 0.65), pole(x, d * 0.73), 0.38, mat.brass);
    if (c) vector(body, [x, h + 0.39, -0.48], [x, h + 0.39, 0.5], amber, 0.055, 0.26);
    else {
      for (const d of [-1, 1]) block(body, [x, h + 0.38, d * 0.36], [0.32, 0.05, 0.06], lit(amber));
      block(body, [x, h + 0.38, -0.36], [0.06, 0.05, 0.32], lit(amber));
    }
    return body;
  };
  port(-x, false);
  const central = port(0, true);
  const returnWire = rod(root, b, se, 0.061, mat.alloy);
  rod(root, sw, se, 0.065, mat.alloy);
  for (const p of [west, a, b, low, sw, se]) ball(root, p, 0.123, mat.brass);
  tag(root, a, "A", "neutral", -19);
  tag(root, low, "0", "neutral", 14);
  const src = tag(root, west, "12 V", "warm", -19);
  const bLabel = tag(root, b, "B", "neutral", -19);
  const labels = fixed.map(([from, to], i) =>
    tag(root, V(from).lerp(V(to), 0.5).toArray(), "", "neutral", i < 2 ? -20 : 18),
  );
  const makeRoute = (left, right, color, special) => {
    const g = group(root),
      y = 0.58,
      front = special ? 2.38 : 1.61;
    const corners = [
      [left, y, front],
      [left, y, -front],
      [right, y, -front],
      [right, y, front],
    ];
    const trace = lit(color);
    for (let i = 0; i < 4; i++) {
      const q = corners[i],
        r = corners[(i + 1) % 4];
      rod(g, q, r, 0.025, trace, 10);
      ball(g, q, 0.035, trace);
      const part = (f) => V(q).lerp(V(r), f).toArray();
      vector(g, part(0.34), part(0.59), color, 0.044, 0.24);
    }
    const bead = ball(g, corners[0], 0.119, lit(0xffffff));
    return { g, bead, corners };
  };
  const paths = [makeRoute(-3.22, -0.59, mint, false), makeRoute(0.59, 3.22, amber, false)];
  if (lab) paths.push(makeRoute(-4.32, 4.32, sky, true));
  const i1 = tag(root, [-1.93, 0.38, 0], "I₁", "cool"),
    i2 = tag(root, [1.93, 0.38, 0], "I₂", "warm");
  const net = tag(root, [0, 0.85, 0], "", "neutral", -18);
  let since, section;
  return {
    start: [-7, 58],
    size: [9.7, 1.62, 6.4],
    min: 22,
    update({ step, vs = 12, r1 = 2, r2 = 2, mode, shared = true }, prev, now) {
      src.textContent = "S   " + vs + " V";
      bLabel.hidden = !shared;
      central.visible = returnWire.visible = !shared;
      const values = [r1, r2, 4, 2];
      resistors.forEach((r, i) => {
        const show = i < 2 || shared;
        r.visible = show;
        labels[i].hidden = !show && i === 3;
        labels[i].textContent = show ? values[i] + " kΩ" : "↓ 1 mA";
        resistanceBands(values[i] * 1000).forEach((c, j) => r.children[j + 2].material.color.set(c));
      });
      section = lab
        ? mode === 2
          ? shared
            ? 2
            : 3
          : mode
        : step >= 2 && step <= 4
          ? 0
          : step === 5 || step === 6
            ? 1
            : 2;
      paths.forEach(({ g }, i) => {
        g.visible = section === 2 ? i < 2 : i === (section === 3 ? 2 : section);
      });
      i1.hidden = !paths[0].g.visible;
      i2.hidden = !paths[1].g.visible;
      net.hidden = section !== 2 || (!lab && step === 0);
      net.textContent = step === 8 ? "↓ 1.5 mA" : "↓ I₁ − I₂";
      since = now;
    },
    advance(now, reduced) {
      const t = clamp((now - since) / 2150, 0, 1);
      for (const { g, bead, corners } of paths) {
        if (!g.visible) continue;
        const n = Math.min(3, Math.floor(4 * t));
        bead.visible = !reduced && t < 1;
        bead.position.copy(V(corners[n])).lerp(V(corners[(n + 1) % 4]), t * 4 - n);
      }
      return !reduced && t < 1;
    },
  };
}

// A level gauge, not a drawing of the internal electronics. Track the
// unconstrained request against the physical output range on the same axis.
export function outputLimits({ root, mat, tag, kind }) {
  const lab = kind === "lab-limits",
    reach = lab ? 10 : 8,
    factor = 2.54 / reach;
  base(root, mat, 5.54, 2.26, -2.97);
  const braces = [-1, 1].map((d) => {
    const g = group(root);
    block(g, [0, 0, -0.14], [4.56, 0.12, 0.33], mat.copper, 0.046);
    block(g, [0, 0.014, 0.035], [4.36, 0.045, 0.036], lit(amber));
    const label = tag(g, [-2.21, 0, 0], "", "warm");
    return { d, g, label };
  });
  for (const d of [-1, 1]) {
    rod(root, [d * 2.13, -2.96, -0.14], [d * 2.13, 2.8, -0.14], 0.063, mat.alloy);
    ball(root, [d * 2.13, 2.8, -0.14], 0.085, mat.brass);
  }
  block(root, [0, 0, -0.18], [4.48, 0.04, 0.13], lit(0x8ab2cd));
  tag(root, [-2.2, 0, 0], "0 V", "mark");
  for (let j = -reach; j <= reach; j++)
    block(root, [2.01, j * factor, -0.125], [j % 2 ? 0.19 : 0.31, 0.023, 0.076], mat.alloy);
  const gauges = [mint, sky].map((tint, i) => {
    const g = group(root),
      track = lit(tint);
    rod(g, [0, -2.92, 0.22], [0, 2.68, 0.22], 0.036, mat.alloy);
    const stop = group(g, [0, 0, 0.24]);
    rod(stop, [0, -0.084, 0], [0, 0.084, 0], 0.36, track);
    ring(stop, [0, 0.085, 0], 0.28, 0.038, mat.brass);
    const ringGhost = ring(g, [0, 0, 0.22], 0.37, 0.04, lit(0xffffff));
    const gap = rod(g, [0, 0, 0], [0, 1, 0], 0.037, lit(0xffefae));
    const label = tag(stop, [0, 0, 0.44], "", i ? "neutral" : "cool", 15);
    return { g, stop, ringGhost, gap, label };
  });
  return {
    start: [-11, 13],
    size: [6.28, 6.58, 2.63],
    min: 0,
    max: 42,
    side: true,
    update({ rail, build, input, oi, on, out, output, predicted }) {
      const values = lab
        ? build
          ? [["OUT", out, 3 * input]]
          : [
              ["OI", oi, -4 * input],
              ["ON", on, 5 * input],
            ]
        : [["O", output, predicted]];
      for (const { g, d, label } of braces) {
        g.position.y = d * rail * factor;
        label.textContent = (d === 1 ? "+" : "−") + rail + " V";
      }
      gauges.forEach(({ g, stop, ringGhost, gap, label }, i) => {
        g.visible = !!values[i];
        label.hidden = !g.visible;
        if (!g.visible) return;
        const [name, actual, requested] = values[i];
        g.position.x = values.length === 1 ? 0 : i ? 1.02 : -0.94;
        stop.position.y = factor * actual;
        label.textContent = name + " " + reading(actual);
        ringGhost.visible = gap.visible = Math.abs(requested - actual) > 1e-8;
        ringGhost.position.y = factor * requested;
        if (gap.visible) span(gap, [0, stop.position.y, 0.24], [0, ringGhost.position.y, 0.24]);
      });
    },
  };
}

// Read the control and output on one voltage scale. Only the output
// terminals share a voltage constraint. The base marks the reference.
export function floatingPort({ root, mat, tag }) {
  const level = (v) => -2.1 + v * 0.85;
  base(root, mat, 7, 2.4, level(0) - 0.1);
  const xs = [-2.48, 0, 2.48];
  for (let n = 0; n <= 5; n++) {
    block(root, [0, level(n), -0.43], [5.82, 0.025, 0.06], lit(n === 0 ? 0xf5fbff : 0x71a6b8));
  }
  const bars = xs.map((x, i) => {
    const post = group(root, [x, 0, 0]);
    rod(post, [0, level(0), 0], [0, level(5.34), 0], 0.047, mat.alloy);
    const fill = rod(post, [0, level(0), 0], [0, 0, 0], 0.29, lit([sky, mint, amber][i]));
    const collar = group(post);
    rod(collar, [0, -0.045, 0], [0, 0.045, 0], 0.35, mat.brass);
    const label = tag(collar, [0, 0, 0.03], "", ["neutral", "cool", "warm"][i], -17);
    return { fill, collar, label };
  });
  const diff = group(root);
  const bracket = rod(diff, [0, 0, 0], [0, 1, 0], 0.043, lit(0xffffff));
  const ticks = [0, 1].map(() => block(diff, [0, 0, 0], [1.29, 0.045, 0.06], lit(0xffffff)));
  const delta = tag(bracket, [0, 0, 0.08], "", "neutral");
  const zero = tag(root, [0, level(0), 0.24], "0 V", "neutral", 13);
  return {
    start: [-10, 10],
    size: [7.2, 6.1, 2.65],
    min: 0,
    max: 45,
    side: true,
    update({ x, a, b, ia, ib, mode }) {
      zero.textContent = mode === 2 ? "mA   +3 − " + +ia.toFixed(3) + " − " + +ib.toFixed(3) + " = 0" : "0 V";
      bars.forEach(({ fill, collar, label }, i) => {
        const v = [x, a, b][i];
        collar.position.y = level(v);
        span(fill, [0, level(0), 0], [0, level(v), 0], (mode === 0) === (i === 0) ? 1 : 0.57);
        label.textContent = ["X", "A", "B"][i] + " " + reading(v);
      });
      diff.visible = mode === 1;
      delta.hidden = !diff.visible;
      span(bracket, [1.24, level(a), 0], [1.24, level(b), 0]);
      ticks[0].position.set(0.62, level(a), 0);
      ticks[1].position.set(1.86, level(b), 0);
      delta.textContent = "A − B   " + reading(a - b);
    },
  };
}
