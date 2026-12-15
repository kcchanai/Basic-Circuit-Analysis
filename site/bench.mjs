import * as T from "three";
import {
  group,
  surface,
  m,
  lit,
  rod,
  ball,
  wire,
  block,
  vector,
  base,
  jack,
  inkFace,
  resistor,
  span,
  ring,
} from "./objects.mjs";

export function packageView({ root, tag, mat, panel }) {
  const chip = group(root);
  const shell = m(0x1e2933, 40, 0x29333b);
  // Notch cut into the end at pins 1 and 8. In plan view −z is up the page.
  const shape = new T.Shape();
  shape.moveTo(-1.65, -2.58);
  shape.lineTo(1.65, -2.58);
  shape.lineTo(1.65, 2.58);
  shape.lineTo(0.4, 2.58);
  shape.absarc(0, 2.58, 0.4, 0, -Math.PI, true);
  shape.lineTo(-1.65, 2.58);
  shape.closePath();
  const body = surface(
    chip,
    new T.ExtrudeGeometry(shape, {
      depth: 0.93,
      bevelThickness: 0.065,
      bevelSize: 0.065,
      bevelSegments: 4,
      curveSegments: 18,
    }),
    shell,
    [0, -0.25, 0],
  );
  body.rotation.x = -Math.PI / 2;
  block(chip, [0, -0.19, 0.22], [3.37, 0.38, 4.76], shell, 0.09);
  rod(chip, [-1.16, 0.741, -2.05], [-1.16, 0.75, -2.05], 0.193, m(0x090d11));
  ring(chip, [-1.16, 0.752, -2.05], 0.17, 0.016, mat.brass);
  inkFace(chip, [0, 0.757, -0.42], 2.79, 0.82, "LM741", "#dfefee", null, "bold 154px monospace");
  inkFace(chip, [0, 0.757, 0.38], 2.64, 0.48, "DIP • 8", "#aec7ce", null, "bold 72px monospace");
  const parts = [];
  const bright = m(0xffae33, 55);
  bright.emissive.set(0x713318);
  for (let n = 1; n <= 8; n++) {
    const s = n <= 4 ? -1 : 1,
      z = ((n <= 4 ? n - 1 : 8 - n) - 1.5) * 1.28;
    const lead = group(chip, [0, 0, z]);
    block(lead, [2.01 * s, 0.04, 0], [0.75, 0.105, 0.56], mat.alloy, 0.032);
    block(lead, [2.36 * s, -0.11, 0], [0.11, 0.4, 0.55], mat.alloy, 0.035);
    block(lead, [2.36 * s, -0.79, 0], [0.105, 1.02, 0.274], mat.alloy, 0.024);
    const pick = tag(chip, [s * 2.96, 0.04, z], String(n), "pin", 0, () => panel.circuitState.select(n));
    parts.push({ lead, pick });
  }
  // A removable jumper rises above the moulding and connects only pins 6 and 2.
  const jumper = group(chip);
  wire(
    jumper,
    [
      [-2.11, 0.08, -0.64],
      [-2.11, 1.22, -0.64],
      [-1.84, 1.45, -0.64],
      [-1.2, 1.45, 0.07],
      [1.2, 1.45, 1.14],
      [1.84, 1.45, 0.64],
      [2.11, 1.22, 0.64],
      [2.11, 0.08, 0.64],
    ],
    0.071,
    m(0xee5519),
  );
  for (const s of [-1, 1]) rod(jumper, [s * 2.11, 0.08, s * 0.64], [s * 2.11, 0.32, s * 0.64], 0.13, mat.brass);
  return {
    size: [7.55, 3.52, 6.1],
    start: [-14, 60],
    min: 28,
    roll: chip,
    update({ selected, wire }) {
      jumper.visible = wire;
      parts.forEach(({ lead, pick }, i) => {
        const active = selected === i + 1;
        for (const leg of lead.children) leg.material = active ? bright : mat.alloy;
        pick.setAttribute("aria-pressed", active);
      });
    },
  };
}

export function meter({ root, mat, tag }) {
  const desk = base(root, mat, 8, 5, -0.8);
  // The external load is omitted, as in the two-terminal drawing.
  block(desk, [0, 0.44, 1.12], [5.7, 0.86, 1.58], mat.plastic, 0.17);
  block(desk, [0, 0.87, 1.12], [5.5, 0.08, 1.45], m(0x38515b), 0.04);
  const meter = group(desk, [0, 0.29, -1.17]);
  meter.rotation.x = 0.27;
  block(meter, [0, 0.16, 0], [4.87, 0.82, 2.4], m(0xf49d34), 0.21);
  block(meter, [0, 0.575, 0], [4.49, 0.12, 2.06], mat.plastic, 0.061);
  block(meter, [0, 0.64, -0.23], [3.91, 0.08, 1.27], m(0x152b35), 0.04);
  const screen = inkFace(
    meter,
    [0, 0.686, -0.23],
    3.72,
    1.15,
    "+6.00 V",
    "#c6ffe2",
    "#0e2928",
    "bold 111px monospace",
  );
  const red = m(0xf03523),
    black = m(0x132332);
  jack(meter, [-1.55, 0.63, 0.68], mat, red);
  jack(meter, [1.55, 0.63, 0.68], mat, black);
  inkFace(meter, [0, 0.64, 0.68], 2.32, 0.42, "V       COM", "#f2fdfc", null, "bold 69px monospace");
  const a = tag(desk, [-2.09, 1, 2.02], "A  +", "warm", 9),
    b = tag(desk, [2.09, 1, 2.02], "B  −", "cool", 9);
  const refs = [1, -1].map((s) => vector(desk, [-1.48 * s, 1, 1.06], [1.48 * s, 1, 1.06], 0x85caff, 0.054, 0.31));
  const reading = tag(desk, [0, 1.1, 1.06], "", "neutral", 18);
  const leads = [];
  for (const side of [-1, 1]) {
    jack(desk, [2.09 * side, 0.91, 1.13], mat, mat.plastic);
    const l = group(desk);
    for (const probe of [-1, 1]) {
      const x = 2.09 * side * probe,
        rubber = probe < 0 ? red : black;
      rod(l, [x, 1.08, 1.13], [x, 1.39, 1.13], 0.082, mat.alloy);
      rod(l, [x, 1.3, 1.13], [x, 1.75, 1.13], 0.134, rubber);
      ring(l, [x, 1.39, 1.13], 0.17, 0.035, rubber);
      const h = probe < 0 ? 1.72 : 1.49;
      const leadPath =
        side < 0
          ? [
              [x, 1.7, 1.13],
              [x, 1.83, 0.92],
              [x * 0.89, h, 0.58],
              [x * 0.55, h - 0.08, 0.39],
              [0, h - 0.09, 0.32],
              [probe * 1.17, h - 0.12, 0.21],
              [probe * 1.51, h - 0.12, 0.05],
              [probe * 1.55, 1.22, -0.39],
              [probe * 1.55, 1, -0.68],
            ]
          : [
              [x, 1.7, 1.13],
              [x, 1.86, 1.08],
              [x * 1.18, 1.78, 0.61],
              [x * 1.27, 1.64, 0.13],
              [probe * 2.67, 1.44, -0.08],
              [probe * 1.63, 1.3, -0.14],
              [probe * 1.55, 1, -0.68],
            ];
      wire(l, leadPath, 0.065, rubber);
    }
    leads.push(l);
  }
  return {
    size: [8.34, 2.91, 5.17],
    center: [0, 0.06, 0],
    start: [-7, 55],
    min: 23,
    update({ plusAtA, towardB, supply }) {
      if (supply) {
        screen.userData.set((plusAtA ? "+" : "−") + supply + ".00 V");
        leads[0].visible = !plusAtA;
        leads[1].visible = plusAtA;
        refs[0].visible = refs[1].visible = false;
        reading.textContent = plusAtA ? "P − 0" : "0 − P";
        a.textContent = plusAtA ? "P   +" : "P   −";
        b.textContent = plusAtA ? "0   −" : "0   +";
        a.className = "model-label " + (plusAtA ? "warm" : "cool");
        b.className = "model-label " + (plusAtA ? "cool" : "warm");
        return;
      }
      screen.userData.set(plusAtA ? "+6.00 V" : "−6.00 V");
      leads[0].visible = !plusAtA;
      leads[1].visible = plusAtA;
      refs[0].visible = towardB;
      refs[1].visible = !towardB;
      reading.textContent = "i  " + (towardB ? "−2" : "+2") + " mA";
      a.textContent = plusAtA ? "A  +" : "A  −";
      b.textContent = plusAtA ? "B  −" : "B  +";
      a.className = "model-label " + (plusAtA ? "warm" : "cool");
      b.className = "model-label " + (plusAtA ? "cool" : "warm");
    },
  };
}

export const resistanceBands = (value) => {
  const digits = [
    0x141414, 0x6c351e, 0xbb2219, 0xef6a0b, 0xf6c939, 0x04744b, 0x15449b, 0x6c3393, 0x676767, 0xffffff,
  ];
  const exponent = Math.floor(Math.log10(value)) - 1;
  const n = Math.round(value / 10 ** exponent);
  return [digits[Math.floor(n / 10)], digits[n % 10], digits[exponent], 0xbb8d35];
};
export function network({ root, tag, probe, mat, kind }) {
  const check = kind === "nodes",
    laws = kind === "lab-laws",
    loop = kind === "loop",
    swap = ["load", "transform", "thevenin"].includes(kind);
  const floor = -1.73,
    back = -1.29,
    front = 1.28;
  const level = (v) => floor + v * (swap ? 0.41 : 0.311);
  const deck = base(root, mat, 8.6, 4.16, floor - 0.18);
  const point = (x, v, z = back) => [x, level(v), z];
  const gold = m(0xffbf4f);
  gold.emissive.set(0x744408);
  const lead = mat.alloy;
  const [left, mid, right] = [-3.32, 0.05, 3.3];
  const lower = point(left, 0, front);
  const upper = point(left, 0);
  const source = group(root);
  rod(source, [0, 0, 0], [0, 1, 0], 0.44, mat.plastic);
  for (const y of [0.035, 0.92]) {
    rod(source, [0, y, 0], [0, y + 0.044, 0], 0.458, mat.brass);
  }
  rod(source, [0, 0.964, 0], [0, 1, 0], 0.224, mat.alloy);
  const plus = group(root);
  block(plus, [0, 0, 0], [0.34, 0.057, 0.03], lit(0xfbd28e));
  block(plus, [0, 0, 0], [0.057, 0.34, 0.03], lit(0xfbd28e));
  const minus = block(root, [0, 0, 0], [0.34, 0.057, 0.03], lit(0xfbd28e));
  const direction = vector(root, [left, 0, back + 0.5], [left, 1, back + 0.5], 0x78fbd1, 0.055, 0.24);
  const elements = [2000, 4000, 2000, 2000].map((ohm, i) =>
    resistor(root, lead, resistanceBands(ohm), i === 3 ? 0x91dbce : 0xf1d09c),
  );
  const jumper = rod(root, [0, 0, 0], [1, 0, 0], 0.063, lead);
  const pins = Array.from({ length: 6 }, () => ball(root, [0, 0, 0], 0.125, mat.brass));
  const [s, a, b, g, d] = pins;
  rod(root, lower, upper, 0.067, lead);
  const bottom = rod(root, lower, point(right, 0, front), 0.067, lead);
  const shortWire = rod(root, [0,0,0], [1,0,0], 0.082, gold);
  const offWire = rod(root, [0,0,0], [1,0,0], 0.082, gold);
  const shortLabel = tag(shortWire,[0,0,0],"↓ 3 mA","warm");
  shortLabel.dataset.dx = -40;
  for (const x of [left, mid, right]) {
    if (!loop || x !== mid) rod(root, [x, floor - 0.2, front], [x, floor, front], 0.124, mat.brass);
  }
  inkFace(deck, [0, 0.012, 1.74], 2.55, 0.4, "0 V   RETURN", "#b9fff3", null, "bold 58px monospace");
  const src = tag(s, [0, 0, 0], "", "warm", -18);
  const middle = tag(a, [0, 0, 0], "", "cool", -19);
  const load = tag(b, [0, 0, 0], "", "cool", -19);
  tag(g, [0, 0, 0], "0 V", "neutral", 18);
  const measurements = [];
  const tags = elements.map((obj, i) => probe(obj, [0, 0, 0], "", "neutral", 0, () => measurements[i]));
  function measure(index, from, to, startV, endV, ohms) {
    const drop = startV - endV;
    const val = (x) => Number(x.toFixed(3));
    const amps = (drop * 1000) / ohms;
    const r = ohms >= 1000 ? ohms / 1000 + " kΩ" : ohms + " Ω";
    measurements[index] =
      from +
      " (+) → " +
      to +
      " (−)   ·   (" +
      val(startV) +
      " − " +
      val(endV) +
      ") V = " +
      (drop > 0 ? "+" : "") +
      val(drop) +
      " V.   " +
      val(drop) +
      " V / " +
      r +
      " = " +
      val(amps) +
      " mA.";
  }
  // Potential-height ruler, electrically separate from all branches.
  const ruler = group(root, [3.9, floor, back]);
  const light = lit(0x77c8cb);
  const tickInterval = level(1) - floor;
  rod(ruler, [0, 0, 0], [0, tickInterval * (swap ? 9 : 12), 0], 0.01, light, 6);
  for (let j = 0; j <= (swap ? 9 : 12); j++) {
    const y = j * tickInterval;
    rod(ruler, [0, y, 0], [j % 3 ? 0.09 : 0.19, y, 0], 0.011, light, 6);
  }
  tag(ruler, [0.41, 6 * tickInterval, 0], "6 V", "mark");
  const guide = group(root);
  const cursor = ball(guide, [0, 0, 0], 0.14, lit(0xfff0a1));
  const loopArrows = [];
  // Clockwise paths with a separate offset for the arrow alongside each part.
  if (loop) {
    const arrowColor = 0xffb954;
    const entries = [
      [
        [-2.62, floor + 0.46, back],
        [-2.62, level(12) - 0.46, back],
      ],
      [
        [-2.35, level(12) - 0.58, back],
        [2.35, level(10) - 0.58, back],
      ],
      [
        [2.73, level(10) - 0.24, back + 0.16],
        [2.73, floor + 0.24, front - 0.16],
      ],
      [
        [2.51, floor + 0.17, front],
        [-2.47, floor + 0.17, front],
      ],
    ];
    for (const [from, to] of entries) loopArrows.push(vector(root, from, to, arrowColor, 0.032, 0.24));
  }
  let animationStart = 0,
    whichStep = -1;
  let walk;
  const pointers = laws
    ? Array.from({ length: 5 }, () => vector(root, [0, 0, 0], [0, 1, 0], 0xffbf4f, 0.038, 0.24))
    : [];
  function pointer(n, start, end, shown) {
    const obj = pointers[n],
      delta = new T.Vector3(...end).sub(new T.Vector3(...start));
    obj.visible = shown;
    obj.position.set(...start);
    obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), delta.clone().normalize());
    obj.scale.y = delta.length();
  }
  // A label follows each component even when the voltage-height scale changes.
  function part(index, path, ohms, active) {
    const r = elements[index],
      label = tags[index];
    r.visible = !!path;
    label.hidden = !path;
    if (!path) return;
    const [start, end] = path;
    span(r, start, end, 1.48);
    const colors = resistanceBands(ohms);
    for (let j = 0; j < 4; j++) r.children[j + 2].material.color.set(colors[j]);
    r.children[0].material = active ? gold : lead;
    r.userData.body.emissive.set(active ? 0xa8560a : 0);
    label.classList.toggle("active", !!active);
    const top = index === 0 || index === 2;
    label.dataset.dy = top ? -30 : 0;
    label.dataset.dx = top ? 0 : loop ? -59 : -40;
    label.textContent = ohms >= 1000 ? ohms / 1000 + " kΩ" : ohms + " Ω";
  }
  return {
    start: [5, 22],
    size: [9.46, 4.78, 4.52],
    center: [0, 0.03, 0],
    min: 0,
    max: 68,
    side: true,
    advance(now, reduced) {
      if (!(loop || laws) || !whichStep || reduced) {
        guide.visible = false;
        return false;
      }
      const duration = whichStep === 4 ? 3800 : 1550;
      const t = Math.min(1, Math.max(0, (now - animationStart) / duration));
      guide.visible = t < 1;
      const path = walk ?? [
        lower,
        point(left, 0, back + 0.53),
        point(left, 12, back + 0.53),
        point(right - 0.29, 10, back + 0.3),
        point(right - 0.29, 0, front),
        lower,
      ];
      const range = [
        [0, 0],
        [0, 2],
        [2, 3],
        [3, 5],
        [0, 5],
      ][whichStep];
      const u = range[0] + (range[1] - range[0]) * t;
      const n = Math.min(4, Math.floor(u));
      cursor.position.fromArray(path[n]).lerp(new T.Vector3(...path[n + 1]), u - n);
      cursor.position.y += 0.105;
      if (n === 2) cursor.position.z += 0.16 * Math.sin(Math.PI * (u - n));
      return t < 1;
    },
    update({ v, load: res, model, step, supply, feed, fixed, node, inspect, form }, previous, now) {
      const off = form === "off", short = res === 0;
      if (form) {
        model = {original:0, off:0, thevenin:1, norton:2, parallel:3}[form];
        v = off || short ? 0 : res === Infinity ? 6 : 6 * res / (res + 2);
      }
      if (loop) {
        whichStep = step;
        animationStart = now;
        loopArrows.forEach((arrow, index) => {
          arrow.visible = !step || step === 4 || index === step - 1 || (step === 3 && index === 3);
        });
      }
      const th = swap && model === 1,
        transformed = swap && model === 3,
        no = swap && (model === 2 || transformed);
      const voltage = off ? 0 : swap ? (no ? v : th ? 6 : 9) : (supply ?? 12);
      const va = loop ? 10 : check ? 6 : v;
      const vb = check ? 3 : va;
      const p = point(left, voltage),
        q = point(mid, va),
        r = point(right, vb);
      const bottomA = point(mid, 0, front),
        bottomB = point(right, 0, front);
      const h = p[1] - floor;
      if (laws) {
        const trace = inspect === 1,
          probe = inspect === 2;
        const sourceTop = point(-2.64, voltage - 0.93),
          sourceBase = point(-2.64, 1);
        pointer(0, probe ? sourceTop : sourceBase, probe ? sourceBase : sourceTop, trace || probe);
        pointer(1, point(-2.17, voltage - 1.68), point(-0.64, va - 0.73), !probe);
        pointer(2, point(0.49, va - 0.48, back + 0.31), point(0.49, 0.48, front - 0.31), !probe);
        pointer(3, point(2.86, va - 0.48, back + 0.31), point(2.86, 0.48, front - 0.31), inspect === 0);
        pointer(4, point(-0.45, 0.61, front), point(-2.41, 0.61, front), trace);
        whichStep = trace ? 4 : 0;
        animationStart = now;
        walk = [lower, point(left, 0, back + 0.52), point(left, voltage, back + 0.52), q, bottomA, lower];
      }
      source.position.set(...upper);
      source.scale.y = h;
      plus.position.set(left, p[1] - 0.46, back + 0.45);
      minus.position.set(left, floor + 0.46, back + 0.45);
      source.visible = !off;
      plus.visible = minus.visible = !no && !off;
      shortWire.visible = short;
      shortLabel.hidden = !short;
      offWire.visible = off;
      // Both terminals of a bypassed element sit at the same height.
      if (short) span(shortWire, r, bottomB);
      if (off) span(offWire, p, lower);
      direction.visible = no;
      direction.position.y = floor + 0.18 * h;
      direction.scale.y = 0.64 * h;
      source.children[0].material = (loop && step === 1) || (kind === "transform" && step <= 1) ? gold : mat.plastic;
      [p, q, r, lower, bottomA, bottomB].forEach((pos, i) => pins[i].position.set(...pos));
      a.visible = d.visible = !loop && !th;
      a.material = check && [1, 2, 3].includes(step) ? gold : mat.brass;
      b.material = check && [1, 4].includes(step) ? gold : mat.brass;
      bottom.material = check && step === 0 ? gold : lead;
      const ohms = [
        loop ? 20 : check || th ? 2000 : swap ? 3000 : 1000 * (feed ?? 6),
        check ? 4000 : transformed ? 6000 : no ? 2000 : 1000 * (fixed ?? 6),
        transformed ? 3000 : 2000,
        loop ? 100 : check ? 2000 : 1000 * res,
      ];
      const junction = node ?? (check ? "A" : swap ? "P" : "X");
      const paths = [
        [
          !no && [p, loop || th ? r : q],
          (loop && step === 2) || (check && [2, 3].includes(step)) || (laws && inspect === 1) || (kind === "transform" && [0, 4, 5].includes(step)),
          "S",
          junction,
          voltage,
          va,
        ],
        [
          !loop && !th && [q, bottomA],
          (check && [2, 3].includes(step)) || (laws && inspect === 1) || (kind === "transform" && [2, 3].includes(step)),
          junction,
          "0",
          va,
          0,
        ],
        transformed
          ? [[point(-1.72, va), point(-1.72, 0, front)], true, junction, "0", va, 0]
          : [check && [q, r], check && [2, 3, 4].includes(step), "A", "B", va, vb],
        [
          (loop || check || (Number.isFinite(res) && !short)) && [r, bottomB],
          (loop && step === 3) || (check && step === 4),
          check ? "B" : junction,
          "0",
          vb,
          0,
        ],
      ];
      paths.forEach(([ends, active, tail, head, v1, v2], j) => {
        part(j, ends, ohms[j], active);
        if (ends) measure(j, tail, head, v1, v2, ohms[j]);
      });
      if (transformed) {
        tags[2].dataset.dx = -27;
        tags[2].dataset.dy = 14;
        tags[1].dataset.dx = 28;
        tags[1].dataset.dy = 12;
      }
      jumper.visible = !loop && !check && !th;
      if (jumper.visible) span(jumper, no ? p : q, r);
      src.textContent = off ? "S = 0 V · wire" : no ? "↑ 3 mA" : "S  " + voltage + " V";
      middle.hidden = !check;
      middle.textContent = "A  6 V";
      load.textContent =
        loop && step < 4
          ? "X"
          : (node ?? (loop ? "X" : check ? "B" : swap ? "P" : "X")) +
            "  " +
            Number(vb.toFixed(2)) +
            " V" +
            (short ? " · short" : res === Infinity ? " · open" : "");
    },
  };
}
