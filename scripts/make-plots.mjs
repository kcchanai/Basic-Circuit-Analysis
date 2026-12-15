// Generate mathematical diagrams, printable bitmaps and on-demand GIFs from the same functions.
// Run with "npm run figures" from the project root. Images live inside the downloadable Markdown.
import fs from "node:fs";
import path from "node:path";
import { Resvg } from "@resvg/resvg-js";
import gifenc from "gifenc";
import { pulse, circuitsRC, circuitsRL } from "../site/lab-math.mjs";

const ink = "#112f40",
  gray = "#415f70",
  teal = "#007269",
  blue = "#275abb",
  orange = "#ad4611",
  violet = "#7242ac";
const fmt = (v, places = 2) => String(+v.toFixed(places)).replace("-", "−");
const row = (name, unit, ticks, fn, c = teal, opts = {}) => ({ name, unit, ticks, fn, c, ...opts });
const fixed = (n) => () => n;
const point = (x, y, text, dx = 0, dy = -14, c = ink) => ({ x, y, text, dx, dy, c });
const charts = {};
function chart(id, slug, title, subtitle, xlabel, max, xticks, rows, opts = {}) {
  charts[id] = { slug, title, subtitle, xlabel, max, xticks, rows, ...opts };
}
const radio = (t) => (t <= 2 ? 20 * t : t < 5 ? 40 : 40 * (6 - t));
const charge = (t) => (t <= 2 ? 10 * t * t : t < 5 ? 40 * t - 40 : 180 - 20 * (6 - t) ** 2);
chart(
  "fig-radio-current-waveform",
  "charge",
  "How much charge has moved?",
  "The area under the current trace adds to the charge at each instant.",
  "Time (ms)",
  6,
  [0, 1, 2, 3, 4, 5, 6],
  [
    row("Current into P", "mA", [0, 20, 40], radio, teal, {
      fill: true,
      notes: [point(1.34, 8, "40 µC", 0, 0), point(3.5, 19, "120 µC", 0, 0), point(5.36, 8, "20 µC", 0, 0)],
    }),
    row("Charge since the start", "µC", [0, 90, 180], charge, blue, {
      marks: [point(2, 40, "40 µC"), point(5, 160, "160 µC", -32, -17), point(6, 180, "180 µC", -4, 31)],
    }),
  ],
  { stops: [2, 5] },
);
chart(
  "fig-cable-potential-walk",
  "drops",
  "A clockwise walk around the loop",
  "Height is potential. Count a rise as a negative drop and a fall as a positive drop.",
  "Node along the walk",
  4,
  [0.5, 1.5, 2.5, 3.5],
  [
    row(
      "Potential relative to node 0",
      "V",
      [0, 5, 10, 12],
      (t) => [0, 12, 10, 0][Math.min(3, Math.floor(t))],
      teal,
      {
        jumps: [1, 2, 3],
        notes: [
          point(0.51, 5, "Source", 0, -15),
          point(0.51, 5, "−12 V", 0, 14, blue),
          point(2.5, 6, "Lead", 0, -15),
          point(2.5, 6, "+2 V", 0, 14, orange),
          point(3.47, 5, "Sensor", 0, -15),
          point(3.47, 5, "+10 V", 0, 14, orange),
        ],
      },
    ),
  ],
  {
    stops: [1, 2, 3],
    xNames: ["0 · start", "S", "X", "0 · return"],
    read: (t) => ["0 at start", "S", "X", "0 on return"][Math.min(3, Math.floor(t))],
  },
);
chart(
  "fig-divider-loading-curve",
  "loading",
  "How strongly does the sensor load the divider?",
  "A higher input resistance brings X closer to its 6 V open-circuit value.",
  "Sensor resistance (kΩ)",
  60,
  [0, 3, 15, 30, 45, 57],
  [
    row("Voltage at X", "V", [0, 1.5, 3, 4.5, 6], (r) => (6 * r) / (r + 3), teal, {
      refs: [fixed(6)],
      marks: [point(3, 3, "3 kΩ · 3.00 V", 19, 6), point(57, 5.7, "57 kΩ · 5.70 V", -9, 36)],
    }),
  ],
  { stops: [3, 57] },
);
chart(
  "fig-thevenin-port-characteristic",
  "port",
  "Which voltage and current satisfy both circuits?",
  "The supply and the 2 kΩ load agree at the intersection.",
  "Current delivered out of P (mA)",
  3,
  [0, 0.5, 1, 1.5, 2, 2.5, 3],
  [
    row("Port voltage", "V", [0, 1.5, 3, 4.5, 6], (i) => 6 - 2 * i, teal, {
      other: (i) => 2 * i,
      marks: [
        point(0, 6, "Open · 6 V", 17, -6),
        point(1.5, 3, "1.50 mA · 3 V", 0, -38),
        point(3, 0, "Short · 3 mA", -7, -63),
      ],
      notes: [point(0.7, 5.2, "Supply", 0, 0, teal), point(2.43, 5.7, "2 kΩ load", 0, 0, blue)],
    }),
  ],
  { stops: [1.5] },
);
const sine = (t) => 2 * Math.sin(2 * Math.PI * t);
chart(
  "fig-inverting-clipped-waveform",
  "clipping",
  "Where does the amplifier clip?",
  "Compare the dashed request with the solid output. Each flat segment is a supply limit.",
  "Fraction of one cycle",
  1,
  [0, 0.25, 0.5, 0.75, 1],
  [
    row("Input", "V", [-2, -1.25, 0, 1.25, 2], sine, blue, { refs: [fixed(-1.25), fixed(1.25)] }),
    row("Output", "V", [-8, -5, 0, 5, 8], (t) => Math.max(-5, Math.min(5, -4 * sine(t))), teal, {
      refs: [(t) => -4 * sine(t)],
      marks: [point(0.25, -5, "−5 V", 0, -14), point(0.75, 5, "+5 V", 0, 30)],
    }),
  ],
  { stops: [0.25, 0.75] },
);
for (const coil of [false, true]) {
  const scale = coil ? 50 : 1,
    base = (t) => scale * (t <= 2 ? 1 + t : 4 - 0.5 * t),
    edge = (t) => (coil ? 1 : 2) * (t < 2 ? 1 : -0.5);
  const power = (t) => base(t) * edge(t),
    energy = (t) => (coil ? 0.01 : 1) * base(t) ** 2;
  chart(
    coil ? "fig-inductor-current-voltage-reversal" : "fig-capacitor-voltage-current-reversal",
    coil ? "coil" : "capacitor",
    coil ? "Inductor current stays continuous" : "Capacitor voltage stays continuous",
    coil
      ? "At 2 ms the slope changes sign. The 20 mH coil reverses its voltage."
      : "At 2 ms the slope changes sign. The 2 µF capacitor reverses its current.",
    "Time (ms)",
    6,
    [0, 1, 2, 3, 4, 5, 6],
    [
      row(
        coil ? "Current" : "Voltage",
        coil ? "mA" : "V",
        [1, 2, 3].map((n) => n * scale),
        base,
        teal,
        { marks: [point(2, 3 * scale, coil ? "150 mA" : "3 V", 14, -4)] },
      ),
      row(coil ? "Voltage" : "Current", coil ? "V" : "mA", coil ? [-0.5, 0, 1] : [-1, 0, 2], edge, blue, {
        jumps: [2],
        fill: true,
      }),
      row("Absorbed power", "mW", coil ? [-75, 0, 150] : [-3, 0, 6], power, orange, {
        fill: true,
        jumps: [2],
        notes: [point(1, 0, coil ? "+200 µJ" : "+8 µJ", 0, -6), point(4, 0, coil ? "−200 µJ" : "−8 µJ", 0, -9)],
      }),
      row("Stored energy", "µJ", coil ? [25, 125, 225] : [1, 5, 9], energy, violet, {
        marks: [point(2, energy(2), coil ? "225 µJ" : "9 µJ", 18, 1)],
      }),
    ],
    { stops: [2], limits: true },
  );
}
chart(
  "fig-time-constant-reading",
  "settling",
  "One time constant closes 63.2% of the gap",
  "The initial tangent reaches 3 V at 30 ms. The actual voltage is still rising.",
  "Time since switching (ms)",
  120,
  [0, 30, 60, 90, 120],
  [
    row("Capacitor voltage", "V", [0.6, 1.2, 1.8, 2.4, 3], (t) => 3 - 2.4 * Math.exp(-t / 30), teal, {
      refs: [fixed(3), (t) => (t <= 30 ? 0.6 + 0.08 * t : NaN)],
      marks: [point(30, 3, "3.00 V", 18, -6, orange), point(30, 3 - 2.4 / Math.E, "2.12 V", 15, 30)],
    }),
  ],
  { stops: [30] },
);
const zero = (1000 * (Math.PI - Math.atan(4 / 3))) / 160;
function rlc(t) {
  const a = 0.16 * t,
    e = Math.exp(-0.12 * t),
    v = e * (4 * Math.cos(a) + 3 * Math.sin(a)),
    i = -100 * e * Math.sin(a);
  const c = 0.05 * v * v,
    l = 0.000125 * i * i;
  return { v, c, l, h: 0.8 - c - l };
}
chart(
  "fig-rlc-energy-budget",
  "energy",
  "Follow the original 0.800 mJ",
  "At the first voltage zero, the coil still stores energy. The resistor has released heat.",
  "Time (ms)",
  35,
  [0, 5, 10, 15, 20, 25, 30, 35],
  [
    row("Capacitor voltage", "V", [-0.5, 1, 2.5, 4], (t) => rlc(t).v, teal, {
      marks: [point(zero, 0, "First zero · 13.84 ms", 18, -25)],
    }),
    row("Energy", "mJ", [0, 0.2, 0.4, 0.6, 0.8], (t) => rlc(t).c, teal, {
      stack: true,
      notes: [
        point(23, 0.4, "Heat", 0, 0, orange),
        point(3, 0.25, "C"),
        point(6, rlc(6).c + rlc(6).l / 2, "L", 0, 7, ink),
      ],
    }),
  ],
  { stops: [zero] },
);
for (const rc of [true, false]) {
  const cfg = rc ? circuitsRC[0] : circuitsRL[0],
    state = (t) => pulse(cfg, t);
  chart(
    rc ? "a10" : "a11",
    rc ? "rc-edges" : "rl-edges",
    rc ? "Two switching edges in the RC starter" : "Two switching edges in the RL starter",
    rc
      ? "The source changes at 1 and 241 ms. Compare the voltage and current at each edge."
      : "The source changes at 1 and 33 ms. Watch the current pass through zero.",
    "Simulation time (ms)",
    rc ? 350 : 50,
    rc ? [1, 60, 120, 180, 241, 300, 350] : [1, 10, 20, 33, 40, 50],
    [
      row(
        rc ? "Capacitor voltage" : "Inductor current",
        rc ? "V" : "mA",
        rc ? [0, 1, 2, 3] : [-100, 100, 300, 500],
        (t) => (rc ? state(t).volts : state(t).mA),
      ),
      row(
        rc ? "Downward current" : "Inductor voltage",
        rc ? "mA" : "V",
        rc ? [-1.5, 0, 1.2] : [-12, 0, 14.4],
        (t) => (rc ? state(t).mA : state(t).volts),
        blue,
        { jumps: [1, cfg.fall] },
      ),
    ],
    { stops: [1, cfg.fall], limits: true },
  );
}

// Readouts in adjacent rows always use the same instant. Dotted vertical lines denote a limit.
const W = 960,
  x0 = 97,
  x1 = 905;
function picture(cfg, time = null, left = false) {
  const { title, subtitle, rows, max, xlabel, xticks, stops, read, xNames } = cfg;
  const rh = rows.length === 1 ? 342 : rows.length === 2 ? 244 : 201;
  const H = 115 + rh * rows.length + 63;
  const t = left ? time - 1e-8 : time;
  const X = (n) => x0 + ((x1 - x0) * n) / max;
  const text = (x, y, s, c = ink, size = 21, weight = 500, anchor = "start") =>
    `<text x="${x}" y="${y}" fill="${c}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}">${s}</text>`;
  const line = (x, y, x2, y2, c, width = 1.5, dash = "") =>
    `<path d="M${x} ${y} L${x2} ${y2}" fill="none" stroke="${c}" stroke-width="${width}" stroke-dasharray="${dash || "none"}"/>`;
  const dot = (x, y, c, r = 6) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="white" stroke-width="2.5"/>`;
  const rect = (x, y, w, h, c, r = 0) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`;
  const s = [rect(0, 0, W, H, "white"), text(33, 43, title, ink, 31, 700), text(33, 80, subtitle, gray, 21)];
  const sub = read
    ? read(time)
    : fmt(time ?? 0, 2) + (left ? "⁻" : cfg.limits && stops.includes(time) ? "⁺" : "");
  const suffix = read
    ? ""
    : xlabel.endsWith("(ms)")
      ? " ms"
      : xlabel.endsWith("(mA)")
        ? " mA"
        : xlabel.endsWith("(kΩ)")
          ? " kΩ"
          : " cycle";
  for (const [k, r] of rows.entries()) {
    const y0 = 106 + rh * k,
      top = y0 + 60,
      bottom = y0 + rh - 25,
      low = r.ticks[0],
      high = r.ticks.at(-1);
    const Y = (v) => bottom - ((bottom - top) * (v - low)) / (high - low);
    const xy = (u, v) => X(u).toFixed(2) + " " + Y(v).toFixed(2);
    s.push(
      rect(23, y0, W - 46, rh - 6, k % 2 ? "#f3f7fb" : "#f2f8f7", 12),
      rect(41, y0 + 10, 6, 23, r.c, 3),
      text(59, y0 + 30, r.name + " (" + r.unit + ")", r.c, 23, 700),
    );
    if (time !== null) {
      const reading = r.stack
        ? ["C " + fmt(rlc(t).c, 3), "L " + fmt(rlc(t).l, 3), "Heat " + fmt(rlc(t).h, 3)].join("   ")
        : r.other
          ? `Supply ${fmt(r.fn(t), 2)} V    ·    Load ${fmt(r.other(t), 2)}`
          : fmt(r.fn(t), 2);
      s.push(
        text(
          914,
          y0 + 30,
          (k === 0 ? sub + suffix + "    ·    " : "") + reading + " " + r.unit,
          ink,
          22,
          700,
          "end",
        ),
      );
    } else if (r.stack)
      s.push(text(914, y0 + 30, "Capacitor + inductor + heat = 0.800 mJ", gray, 20, 600, "end"));
    for (const v of r.ticks) {
      s.push(
        line(x0, Y(v), x1, Y(v), v === 0 ? "#91a9b4" : "#cadbdf", 1.25),
        text(x0 - 13, Y(v) + 7, fmt(v), gray, 20, 500, "end"),
      );
    }
    for (const x of xticks) {
      s.push(line(X(x), top, X(x), bottom, "#cfdee3", 1.25));
      if (k === rows.length - 1)
        s.push(text(X(x), bottom + 45, xNames ? xNames[xticks.indexOf(x)] : fmt(x), gray, 21, 600, "middle"));
    }
    const spans = [0, ...(r.jumps || []), max];
    const path = (a, b, fn, n = 200) => {
      let coords = [];
      for (let i = 0; i <= n; i++) {
        let u = a + ((b - a) * i) / n,
          v = fn(i === n && b < max ? u - 1e-9 : u);
        if (Number.isFinite(v)) coords.push(xy(u, v));
      }
      return coords.join("L");
    };
    const stroke = (pts, c, dash = "", w = 4) =>
      `<path d="M${pts}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" stroke-dasharray="${dash || "none"}"/>`;
    if (r.stack) {
      s.push(rect(x0, top, x1 - x0, bottom - top, "#f9d8b1"));
      for (const [fn, tint, c] of [
        [(a) => rlc(a).c + rlc(a).l, "#a3c5fa", blue],
        [r.fn, "#80d9c8", teal],
      ]) {
        const pts = path(0, max, fn);
        s.push(`<path d="M${pts}L${x1} ${bottom}H${x0}Z" fill="${tint}"/>`, stroke(pts, c, "", 2.7));
      }
    }
    for (const ref of r.refs || []) s.push(stroke(path(0, max, ref), orange, "9 7", 3));
    if (r.other) s.push(stroke(path(0, max, r.other), blue, "12 8", 3.5));
    for (const u of stops) s.push(line(X(u), top - 5, X(u), bottom + 6, "#7f959f", 1.7, "4 6"));
    if (!r.stack)
      for (let j = 1; j < spans.length; j++) {
        const a = spans[j - 1],
          b = spans[j],
          pts = path(a, b, r.fn);
        if (r.fill) {
          const end = Math.min(time ?? max, b);
          if (end > a)
            s.push(
              `<path d="M${path(a, end, r.fn)}L${xy(end, 0)}L${xy(a, 0)}Z" fill="${r.fn((a + b) / 2) < 0 ? "#f9d0b7" : "#b9e8de"}"/>`,
            );
        }
        if (a > 0) {
          const start = Y(r.fn(a - 1e-8)),
            end = Y(r.fn(a));
          s.push(
            line(X(a), start, X(a), end, r.c, 2.3, "4 5"),
            dot(X(a), start, "white", 5),
            `<circle cx="${X(a)}" cy="${start}" r="5" fill="white" stroke="${r.c}" stroke-width="2.2"/>`,
            dot(X(a), end, r.c, 6.3),
          );
        }
        s.push(stroke(pts, r.c));
      }
    if (time === null) {
      for (const m of [...(r.marks || []), ...(r.notes || [])]) {
        if (r.marks?.includes(m)) s.push(dot(X(m.x), Y(m.y), m.c));
        s.push(
          text(
            X(m.x) + m.dx,
            Y(m.y) + m.dy,
            m.text,
            m.c,
            21,
            700,
            m.dx < 0 ? "end" : m.dx > 0 ? "start" : "middle",
          ),
        );
      }
    }
    if (time !== null) {
      s.push(line(X(time), top - 9, X(time), bottom + 8, ink, 2.6), dot(X(time), Y(r.fn(t)), r.c, 8.6));
      if (r.other) s.push(dot(X(time), Y(r.other(t)), blue, 7));
      if (r.stack) s.push(dot(X(time), Y(rlc(t).c + rlc(t).l), blue, 6));
    }
  }
  s.push(text(W / 2, H - 15, xlabel, ink, 22, 700, "middle"));
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Arial, Liberation Sans, sans-serif">${s.join("")}</svg>`;
}
const directory = "site/assets/plots";
fs.mkdirSync(directory, { recursive: true });
const manifest = {};
const mdFiles = ["Open Textbook", "LTspice Lab Guide"].flatMap((folder) =>
  fs
    .readdirSync("content/" + folder)
    .filter((f) => f.endsWith(".md"))
    .map((f) => path.join("content", folder, f)),
);
const windowsFonts = ["arial.ttf", "arialbd.ttf", "seguisym.ttf"].map((f) =>
  path.join(process.env.WINDIR || "", "Fonts", f),
);
const fonts = windowsFonts.every((f) => fs.existsSync(f))
  ? { fontFiles: windowsFonts, loadSystemFonts: false }
  : { loadSystemFonts: true };
const render = (svg, w) =>
  new Resvg(svg, {
    fitTo: { mode: "width", value: w },
    font: { defaultFontFamily: "Arial", ...fonts },
  }).render();
for (const [label, cfg] of Object.entries(charts)) {
  const { slug, stops, max } = cfg;
  const base = directory + "/" + slug;
  const still = picture(cfg);
  fs.writeFileSync(base + ".svg", still);
  const png = render(still, 1920).asPng().toString("base64");
  const pattern = new RegExp("^\\[" + label + "\\]:\\s*<data:image/png;base64,[^>]+>", "m");
  const files = mdFiles.filter((f) => pattern.test(fs.readFileSync(f, "utf8")));
  if (files.length !== 1) throw Error("Missing or duplicate figure " + label);
  const file = files[0],
    md = fs.readFileSync(file, "utf8");
  fs.writeFileSync(file, md.replace(pattern, "[" + label + "]: <data:image/png;base64," + png + ">"));
  const gif = gifenc.GIFEncoder();
  const timeline = [...new Set([...Array.from({ length: 41 }, (_, i) => (max * i) / 40), ...stops])]
    .sort((a, b) => a - b)
    .flatMap((t) =>
      stops.includes(t) && cfg.limits
        ? [
            [t, true],
            [t, false],
          ]
        : [[t, false]],
    );
  let palette,
    prev,
    ms = 0;
  for (const [t, left] of timeline) {
    const { pixels, width, height } = render(picture(cfg, t, left), 960);
    const data = new Uint8ClampedArray(pixels);
    if (!palette) palette = gifenc.quantize(data, 240);
    const ids = gifenc.applyPalette(data, palette);
    const delta = ids.slice();
    // Transparent unchanged pixels keep the downloads small. No timer loop or autoplay.
    if (prev) for (let i = 0; i < ids.length; i++) if (prev[i] === ids[i]) delta[i] = palette.length;
    const delay = t === max ? 1200 : stops.includes(t) ? 850 : t === 0 ? 480 : 115;
    gif.writeFrame(delta, width, height, {
      palette: prev ? null : [...palette, [0, 0, 0]],
      repeat: -1,
      dispose: 1,
      delay,
      transparent: !!prev,
      transparentIndex: palette.length,
    });
    prev = ids;
    ms += Math.round(delay / 10) * 10;
  }
  gif.finish();
  fs.writeFileSync(base + ".gif", gif.bytes());
  manifest[label] = { slug, ms, title: cfg.title };
  console.log(slug, ms, Math.round(gif.bytes().length / 1024) + " KiB");
}
fs.writeFileSync(directory + "/index.json", JSON.stringify(manifest, null, 2) + "\n");
