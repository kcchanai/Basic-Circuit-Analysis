import * as T from "three";
import { floatingPort, meshes, outputLimits } from "./experiments.mjs";
import { meter, network } from "./bench.mjs";
import { capacitor, inductor, oscillator, plates } from "./storage.mjs";
import {
  group,
  wire,
  rod,
  block,
  vector,
  ball,
  ring,
  base,
  winding,
  resistor,
  span,
  lit,
  m,
  clamp,
  surface,
} from "./objects.mjs";
export const labModes = {
  1: [
    "voltmeter",
    meter,
    "P and ground",
    "The display reads the red lead minus the black lead. The meter shows just the two test points.",
  ],
  2: [
    "lab-laws",
    network,
    "Voltage as height",
    "The gold arrows follow the selected reference. Height represents node potential. The wire across the top of the two return resistors is one node, A.",
  ],
  3: [
    "divider",
    network,
    "Sensor port",
    "Height represents voltage. Disconnect only the sensor. The bottom resistor stays in the circuit.",
  ],
  4: [
    "lab-floating",
    floatingPort,
    "Three node voltages",
    "Height shows volts above node 0. Choose Output to see the difference between A and B. Compare that gap with the control voltage X times the gain.",
    true,
  ],
  5: [
    "lab-mesh",
    meshes,
    "Mesh paths",
    "Green traces the left walk and gold traces the right. Choose a current source case and trace the blue outer walk. Which branch did you skip?",
  ],
  8: [
    "lab-limits",
    outputLimits,
    "Amplifier limits",
    "Copper bars mark the supply limits. A white ring appears when the requested output lies beyond a limit. Match each colored marker to its trace.",
    true,
  ],
  6: [
    "load",
    network,
    "Four port models",
    "Height represents voltage. Each drawing has its own port label. The green resistor on the right is the load.",
  ],
  7: [
    "load",
    network,
    "Load-side probe",
    "Compare the height of the load terminal with ground. The 6 V source stays fixed.",
  ],
  10: [
    "lab-capacitor",
    capacitor,
    "Plate charge",
    "Plate signs show relative charge within each run. The labels give µC. Orange arrows follow conventional current. Green arrows show the field.",
    true,
  ],
  11: [
    "lab-coils",
    coils,
    "Coil drops",
    "Orange arrows follow current. Select Look inside to see the magnetic field. Voltage references run from top to bottom.",
    true,
  ],
  13: [
    "lab-parallel",
    parallelBoard,
    "Parallel branches",
    "All three branches connect A to 0. The signed readings in mA use downward references. Orange arrows show actual current direction. The source is absent during release.",
    true,
  ],
  14: [
    "lab-storage",
    oscillator,
    "Energy in the loop",
    "Follow the orange current arrow through R. The plate signs show polarity. Heat accumulates in the resistor as the capacitor and coil exchange energy.",
    true,
  ],
  16: [
    "lab-house",
    house,
    "One design change",
    "This sketch illustrates what to change. Only Aladdin calculates building performance. Rotate the house to inspect the roof and the highlighted wall cutaway.",
  ],
};

const out = (x, d = 2) => (Math.abs(x) < 0.5 * 10 ** -d ? 0 : x).toFixed(d).replace("-", "−");
const direction = 0xffb852,
  flux = 0x74ffd1;
function currentArrow(parent, x, y, z, size = 1) {
  const g = group(parent, [x, y, z]);
  vector(g, [0, 0.36 * size, 0], [0, -0.36 * size, 0], direction, 0.052 * size, 0.24 * size);
  return (i) => {
    g.visible = Math.abs(i) > 1e-6;
    g.rotation.z = i < 0 ? Math.PI : 0;
  };
}
function coils({ root, mat, tag }) {
  const single = group(root),
    pair = group(root);
  const make = (obj) => inductor({ root: obj, mat, kind: "reversal", tag: () => ({}) });
  const starter = make(single);
  const twins = [1, -1].map((s) => {
    const g = group(pair, [0, s * 1.265, 0]);
    g.scale.set(0.73, 0.5, 0.73);
    return make(g);
  });
  ball(pair, [0, 0, 0], 0.103, mat.brass);
  const a = tag(root, [0, 2.8, 0], "", "warm", -8);
  const mid = tag(root, [1.56, 0, 0], "", "neutral");
  tag(root, [0, -2.8, 0], "0 · ground", "cool", 8);
  return {
    start: [-17, 14],
    size: [5.1, 6.25, 4],
    min: 0,
    max: 62,
    side: true,
    inside: starter.inside,
    update({ L, volts, mA, high }) {
      const two = L === 80;
      single.visible = !two;
      pair.visible = two;
      mid.hidden = !two;
      a.textContent = "A  " + out(volts) + " V";
      mid.textContent = "M  " + out(volts / 2) + " V";
      if (two) twins.forEach((t) => t.update({ volts: volts / 2, mA, high }));
      else starter.update({ volts, mA, high });
    },
  };
}
function parallelBoard({ root, mat, tag }) {
  const X = [-3.35, -1.47, 0.56, 2.87],
    h = 1.78;
  base(root, mat, 9.25, 2.47, -1.98);
  const drive = group(root);
  for (const s of [-1, 1]) {
    rod(root, [X[1], s * h, 0], [X[3], s * h, 0], 0.061, mat.alloy);
    rod(drive, [X[0], s * h, 0], [X[1], s * h, 0], 0.061, mat.alloy);
    X.forEach((x, i) => ball(i ? root : drive, [x, s * h, 0], 0.115, mat.brass));
  }
  rod(drive, [X[0], h, 0], [X[0], -h, 0], 0.061, mat.alloy);
  rod(drive, [X[0], 0.84, 0], [X[0], -0.84, 0], 0.39, mat.plastic);
  for (const y of [-0.75, 0.75]) ring(drive, [X[0], y, 0], 0.38, 0.055, mat.brass);
  vector(drive, [X[0], -0.54, 0.41], [X[0], 0.54, 0.41], flux, 0.068, 0.31);
  const r = resistor(root, mat.alloy);
  span(r, [X[1], h, 0], [X[1], -h, 0], 1.82);
  const coil = winding(root, mat.copper, 8, 0.61, 2.55, 0.091);
  coil.position.x = X[2];
  const cap = plates(root, mat, true);
  cap.g.position.x = X[3];
  cap.g.scale.set(0.76, 1.12, 0.8);
  for (const s of [-1, 1]) rod(root, [X[3], s * h, 0], [X[3], s * 0.82, 0], 0.055, mat.alloy);
  const currents = [
    currentArrow(root, X[1] + 0.45, 0, 0.23),
    currentArrow(root, X[2] + 0.79, 0, 0.23),
    currentArrow(root, X[3] + 1, 0, 0.22),
  ];
  const source = tag(root, [X[0], h, 0], "", "warm", -17);
  const read = X.slice(1).map((x) => tag(root, [x, -h, 0], "", "neutral", 22));
  const title = tag(root, [X[2], h, 0], "", "cool", -20);
  const field = vector(coil, [0, 1.39, 0], [0, -1.39, 0], flux, 0.069, 0.34);
  return {
    size: [9.96, 5.76, 3.4],
    start: [-8, 17],
    side: true,
    min: 0,
    max: 68,
    update({ v, source: input, ir, ic, il, R }) {
      drive.visible = !!input;
      source.textContent = input ? "↑ " + input + " mA" : "Open";
      title.textContent = "A   " + out(v, 3) + " V";
      cap.update(v, input === 20 ? 0.74 : input === 8 ? 0.59 : 2);
      field.visible = Math.abs(il) > 1e-6;
      field.rotation.x = il < 0 ? Math.PI : 0;
      const codes =
        R === 40
          ? [0xfde047, 0x141414, 0x141414]
          : R === 50
            ? [0x04744b, 0x141414, 0x141414]
            : [0x6c351e, 0x141414, 0x6c351e];
      codes.forEach((c, j) => r.children[j + 2].material.color.set(c));
      [ir, il, ic].forEach((value, j) => {
        currents[j](value);
        read[j].textContent = ["R ", "L ", "C "][j] + out(value, 2);
      });
    },
  };
}

// A small architectural model for the one-variable comparison. The changing
// geometry is deliberately independent of the student's annual simulation.
function house({ root, mat, tag }) {
  const grass = m(0x689657, 22, 0x101916),
    render = m(0xffe3b4, 25, 0x252323);
  const wood = m(0xae6341),
    siding = m(0xeee4ce),
    tile = m(0x294859),
    trim = m(0xf6faf3);
  const pane = m(0x45869a, 90),
    pv = m(0x164984, 85),
    edge = m(0x94c6dd);
  const pad = block(root, [0, -1.58, 0], [10.1, 0.46, 7.83], m(0x3f514d), 0.23);
  block(root, [0, -1.36, 0], [10.07, 0.18, 7.78], grass, 0.088);
  block(root, [0, -1.18, 0], [6.49, 0.25, 4.75], m(0xb6b6a2), 0.06);
  const walls = block(root, [0, 0.02, 0], [6, 2.28, 4.4], render, 0.045);
  for (let i = 0; i < 13; i++) block(root, [0, -0.97 + i * 0.17, 0], [6.055, 0.135, 4.415], siding, 0.016);
  const angle = Math.atan(1.32 / 2.55);
  const ridge = 2.48;
  const shape = new T.Shape();
  shape.moveTo(-2.2, 1.12);
  shape.lineTo(0, ridge);
  shape.lineTo(2.2, 1.12);
  shape.closePath();
  const top = surface(root, new T.ExtrudeGeometry(shape, { depth: 6, bevelEnabled: false }), render, [3, 0, 0]);
  top.rotation.y = -Math.PI / 2;
  for (const s of [-1, 1]) {
    const roof = group(root, [0, ridge - 0.66, 1.275 * s]);
    roof.rotation.x = angle * s;
    block(roof, [0, 0, 0], [6.92, 0.16, 2.91], tile, 0.035);
    for (let i = -9; i <= 9; i++) block(roof, [i * 0.36, 0.079, 0], [0.027, 0.042, 2.9], tile, 0.014);
    block(roof, [0, -0.085, s * 1.41], [6.92, 0.16, 0.115], trim, 0.025);
    for (const x of [-3.4, 3.4]) block(roof, [x, -0.029, 0], [0.1, 0.18, 2.91], trim, 0.019);
  }
  rod(root, [-3.47, ridge + 0.04, 0], [3.47, ridge + 0.04, 0], 0.095, tile);
  const array = group(root, [0, ridge - 0.66, 1.275]);
  array.rotation.x = angle;
  const extras = group(array);
  for (let i = 0; i < 6; i++) {
    const frame = group(i < 3 ? array : extras, [(i - 2.5) * 0.986, 0.16, 0]);
    block(frame, [0, 0, 0], [0.95, 0.115, 2.08], edge, 0.024);
    block(frame, [0, 0.056, 0], [0.881, 0.03, 2.01], pv);
    for (let j = -3; j <= 3; j++) block(frame, [0, 0.074, j * 0.249], [0.87, 0.01, 0.015], edge);
    for (const x of [-0.22, 0, 0.22]) block(frame, [x, 0.075, 0], [0.013, 0.01, 2], edge);
  }
  const windowAt = (x, z, rot) => {
    const win = group(root, [x, 0.08, z]);
    win.rotation.y = rot;
    block(win, [0, 0, 0], [1.24, 1.21, 0.12], trim, 0.027);
    block(win, [0, 0, 0.06], [1.08, 1.055, 0.056], pane, 0.008);
    block(win, [0, 0, 0.096], [0.04, 1.08, 0.04], trim);
    block(win, [0, 0.13, 0.098], [1.1, 0.045, 0.04], trim);
    block(win, [0, -0.61, 0.03], [1.37, 0.079, 0.28], wood, 0.016);
  };
  for (const x of [-1.77, 1.77]) {
    windowAt(x, 2.22, 0);
    windowAt(x, -2.22, Math.PI);
  }
  for (const z of [-1, 1]) windowAt(-3.02, z, -Math.PI / 2);
  block(root, [0, -0.15, 2.242], [1.02, 1.91, 0.129], wood, 0.028);
  block(root, [0, 0.218, 2.317], [0.715, 0.85, 0.041], pane);
  ball(root, [0.343, -0.365, 2.35], 0.057, mat.brass);
  for (let i = 0; i < 3; i++)
    block(root, [0, -1.095 - i * 0.062, 2.57 + i * 0.49], [1.65, 0.12, 0.495], m(0xcebc98), 0.044);
  const wall = group(root, [3.044, 0.035, 0]);
  block(wall, [0, 0, 0], [0.06, 1.97, 3.91], wood);
  const bats = group(wall);
  for (let i = 0; i < 5; i++) {
    const z = (i - 2) * 0.74;
    block(bats, [0.12, 0, z], [0.22, 1.76, 0.665], m(0xffbb47), 0.07);
    block(wall, [0.142, 0, z - 0.37], [0.25, 1.93, 0.06], wood, 0.02);
  }
  const cover = block(wall, [0.291, 0, 0], [0.066, 1.975, 3.91], siding, 0.02);
  for (const [x, z, h] of [
    [-4.03, -2.41, 1.14],
    [-3.94, -0.97, 0.84],
    [4.09, -2.86, 0.82],
    [-3.62, 2.74, 0.45],
    [2.71, 3.08, 0.43],
    [-2.52, 2.96, 0.43],
  ]) {
    const tree = group(root, [x, -1.28, z]);
    tree.scale.setScalar(h);
    rod(tree, [0, 0, 0], [0.04, 1.25, 0], 0.111, wood);
    for (const [dx, y, dz, s, col] of [
      [0, 1.65, 0, 0.77, 0x398965],
      [-0.33, 1.28, 0.14, 0.53, 0x387557],
      [0.28, 1.38, 0.21, 0.52, 0x71a551],
    ]) {
      surface(tree, new T.DodecahedronGeometry(s, 0), m(col, 12, 0x1b2412), [dx, y, dz]).scale.y = 1.2;
    }
  }
  const roofLabel = tag(array, [0, 0.4, -0.94], "", "cool", -13);
  const wallLabel = tag(wall, [0.72, 0.56, 0], "Wall cutaway", "warm", -3);
  let start = 0,
    design = 0;
  return {
    size: [11.2, 5.94, 8.55],
    center: [0, 0.34, 0],
    start: [32, 24],
    min: 5,
    update(state, prev, now) {
      design = state.design;
      start = prev ? now : now - 1000;
      roofLabel.textContent = design === 1 ? "Expanded array" : "Base array";
      extras.visible = design === 1;
      wallLabel.hidden = design !== 2;
      cover.visible = design !== 2;
    },
    advance(now, reduced) {
      const t = reduced ? 1 : clamp((now - start) / 660, 0, 1);
      const eased = 1 - (1 - t) ** 3;
      extras.position.y = 0.76 * (1 - eased);
      bats.scale.x = design === 2 ? 1 + 1.7 * eased : 1;
      return design !== 0 && t < 1;
    },
  };
}
