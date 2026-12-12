import * as T from "three";
import {
  group,
  rod,
  ring,
  block,
  vector,
  ball,
  wire,
  lit,
  resistor,
  span,
  base,
  winding,
  inkFace,
  clamp,
  tau,
} from "./objects.mjs";
const orange = 0xff9e56,
  aqua = 0x65ffce;
const out = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace("-", "−");
function chargePair(parent, x, y, z, s, lift) {
  const plus = group(parent, [x, y + lift, z]),
    minus = group(parent, [x, -y + lift, z]);
  const signs = [];
  for (const mark of [plus, minus]) {
    const mat = lit(0xffffff);
    const pad = rod(mark, [0, -0.015, 0], [0, 0.015, 0], 0.135 * s, lit(0x142f3c));
    block(mark, [0, 0.025, 0], [0.17 * s, 0.014, 0.035 * s], mat);
    const bar = block(mark, [0, 0.025, 0], [0.035 * s, 0.014, 0.17 * s], mat);
    signs.push([pad, bar]);
  }
  return (positive, fraction) => {
    for (const [i, obj] of [plus, minus].entries()) {
      const pos = i === 0 ? positive : !positive;
      obj.visible = fraction > 0.0001;
      obj.scale.setScalar(Math.max(0.001, Math.sqrt(fraction)));
      signs[i][0].material.color.set(pos ? 0x852e12 : 0x123566);
      signs[i][1].visible = pos;
    }
  };
}
export function plates(root, mat, compact) {
  const g = group(root);
  const d = compact ? 0.66 : 1.03;
  const face = compact ? [2.03, 0.105, 1.8] : [3.75, 0.14, 2.85];
  const h = face[1] * 0.5;
  for (const dir of [1, -1]) {
    const metal = dir === 1 ? mat.copper : mat.blue;
    block(g, [0, dir * d, 0], face, metal, 0.046);
    block(g, [0, dir * d, 0], [face[0] + 0.022, 0.024, face[2] + 0.022], dir > 0 ? mat.brass : mat.alloy, 0.012);
    rod(g, [0, dir * d, 0], [0, dir * (d + 0.135), 0], 0.13, mat.alloy);
    if (!compact) rod(g, [0, dir * (d + 0.1), 0], [0, dir * 2.46, 0], 0.055, mat.alloy);
  }
  const marks = [],
    fields = [];
  const sites = [
    [-1, 1],
    [1, -1],
    [1, 1],
    [-1, -1],
    [0, 1],
    [0, -1],
  ];
  for (const [x, z] of sites) {
    const a = compact ? 0.66 : 1.27,
      b = compact ? 0.57 : 0.91;
    // A transparent marker on the upper surface represents the charge
    // of the conducting plate as a whole. The field lies between the plates.
    const stamp = chargePair(g, a * x, d, b * z, compact ? 0.94 : 1.65, h + 0.025);
    marks.push(stamp);
  }
  for (const x of [-1, 0, 1])
    for (const z of [-1, 1]) {
      const dx = x * (compact ? 0.65 : 1.23),
        dz = z * (compact ? 0.45 : 0.75);
      const arrow = group(g, [dx, 0, dz]);
      vector(
        arrow,
        [0, d - h - 0.06, 0],
        [0, -d + h + 0.08, 0],
        aqua,
        compact ? 0.023 : 0.038,
        compact ? 0.145 : 0.27,
      );
      fields.push(arrow);
    }
  return {
    g,
    update(v, fullScale = compact ? 4 : 3) {
      const strength = clamp(Math.abs(v) / fullScale, 0, 1);
      for (const [i, set] of marks.entries()) set(v >= 0, clamp(6 * strength - i, 0, 1));
      for (const field of fields) {
        field.visible = strength > 1e-5;
        field.rotation.z = v >= 0 ? 0 : Math.PI;
        field.scale.set(Math.sqrt(strength), 1, Math.sqrt(strength));
      }
    },
  };
}
function arrows(root, x, y, dz) {
  const g = group(root);
  for (const sign of [1, -1]) vector(g, [x, sign * y + 0.38, dz], [x, sign * y - 0.38, dz], orange, 0.049, 0.27);
  return (i) => {
    g.visible = Math.abs(i) > 1e-5;
    g.rotation.x = i < 0 ? Math.PI : 0;
  };
}
export function capacitor({ root, mat, tag }) {
  const cap = plates(root, mat, false),
    flow = arrows(root, 0.3, 1.93, 0);
  const q = tag(root, [0, 2.55, 0], "", "warm", -8);
  const field = tag(root, [0, -2.59, 0], "", "cool", 8);
  return {
    size: [4.36, 5.65, 3.08],
    start: [-24, 21],
    side: true,
    min: 0,
    max: 60,
    update({ volts, mA, cap: microfarads = 2, high = 3 }) {
      cap.update(volts, high);
      flow(mA);
      q.textContent = "+" + out(microfarads * volts) + " µC";
      field.textContent = "−" + out(microfarads * volts) + " µC";
    },
  };
}

// Field curves are direction guides, not a numerical solution for the fringe
// field. The axial arrows and return paths reverse together when i changes sign.
export function inductor({ root, mat, tag, kind }) {
  const flip = kind === "reversal",
    limit = flip ? 500 : 150;
  winding(root, mat.copper, 9, 0.93, 2.58, 0.103);
  for (const sign of [1, -1]) {
    rod(root, [0, sign * 1.77, 0], [0, sign * 2.53, 0], 0.061, mat.alloy);
    ring(root, [0, sign * 1.85, 0], 0.082, 0.038, mat.brass);
  }
  const flow = arrows(root, 0.34, 2.19, 0),
    field = group(root);
  const flux = lit(aqua);

  for (let j = 0; j < 6; j++) {
    const a = (j * tau) / 6;
    const loop = group(field);
    loop.rotation.y = a;
    const points = [
      [0.45, 0, 0],
      [0.45, -1.34, 0],
      [0.84, -1.87, 0],
      [1.54, -1.52, 0],
      [1.95, 0, 0],
      [1.54, 1.52, 0],
      [0.84, 1.87, 0],
      [0.45, 1.34, 0],
      [0.45, 0, 0],
    ];
    wire(loop, points, 0.017, flux, 76, 6);
    vector(loop, [1.93, -0.2, 0], [1.93, 0.18, 0], aqua, 0.028, 0.18);
  }
  for (const y of [1.24, -0.68]) vector(field, [0, y + 0.36, 0], [0, y - 0.82, 0], aqua, 0.061, 0.3);
  const top = tag(root, [0, 2.77, 0], "", "warm", -6),
    bottom = tag(root, [0, -2.78, 0], "", "cool", 6);
  return {
    size: [4.32, 5.45, 3.95],
    start: [-15, 17],
    side: true,
    min: 0,
    max: 66,
    inside(on) {
      const copper = mat.copper;
      copper.transparent = on;
      copper.depthWrite = !on;
      copper.opacity = on ? 0.2 : 1;
      copper.needsUpdate = true;
    },
    update({ mA, volts, high = limit }) {
      const strength = Math.sqrt(Math.min(1, Math.abs(mA) / high));
      const bright = 0.14 + 0.86 * strength;
      flow(mA);
      field.visible = Math.abs(mA) > 1e-6;
      field.rotation.x = mA < 0 ? Math.PI : 0;
      field.traverse((obj) => {
        if (obj.material) obj.material.color.set(aqua).multiplyScalar(bright);
      });
      const p = volts < 0 ? "−" : "+";
      top.textContent = (flip ? "A to 0   " : "v   ") + p + out(Math.abs(volts)) + " V";
      bottom.textContent = "i   " + (Math.abs(mA) < 1e-6 ? "0 mA" : out(mA) + " mA");
    },
  };
}

export function oscillator({ root, mat, probe, panel, tag, kind }) {
  const deck = base(root, mat, 8.8, 4.9, -1.22);
  const cap = plates(root, mat, true);
  cap.g.position.set(-2.4, 0.06, 0.12);
  const coil = winding(root, mat.copper, 10, 0.81, 2.46, 0.095);
  coil.children[0].material = mat.copper.clone();
  coil.position.set(1.46, -0.06, -1.03);
  coil.rotation.z = -Math.PI / 2;
  const res = resistor(root, mat.alloy, [0x1556af, 0x161925, 0x161925, 0xdfa34b], 0x9bc5de);
  span(res, [-0.56, -0.64, 1.39], [3.19, -0.64, 1.39], 2.25);
  const heat = res.userData.body;
  const cold = heat.color.clone(),
    hot = new T.Color(0xffac55);
  wire(
    root,
    [
      [-2.4, 0.82, 0.12],
      [-2.4, 1.02, 0.07],
      [-2.4, 1.09, -0.23],
      [-2.4, 1.09, -0.97],
      [-2.23, 1.09, -1.18],
      [-1.34, 1.09, -1.18],
      [-1.01, 0.95, -1.18],
      [-0.84, 0.04, -1.03],
      [-0.67, -0.06, -1.03],
      [-0.26, -0.06, -1.03],
    ],
    0.059,
    mat.alloy,
  );
  for (const [x, z, top] of [
    [-2.4, 0.12, -0.72],
    [-0.56, 1.39, -0.64],
    [3.19, 1.39, -0.64],
    [3.19, -1.03, -0.06],
  ]) {
    rod(root, [x, -1.21, z], [x, top, z], 0.063, mat.alloy);
    ball(root, [x, top, z], 0.067, mat.alloy);
    rod(root, [x, -1.22, z], [x, -1.172, z], 0.158, mat.brass);
    ring(root, [x, -1.16, z], 0.17, 0.016, mat.alloy);
  }
  const track = (x, z, w, d) => block(deck, [x, 0.02, z], [w, 0.035, d], mat.brass, 0.009);
  track(3.19, 0.18, 0.16, 2.42);
  track(-2.4, 0.755, 0.16, 1.27);
  const returnWire = track(-1.48, 1.39, 1.88, 0.16);
  let cell, cellLabel;
  if (kind === "lab-storage") {
    cell = group(root, [-1.48, -0.73, 1.39]);
    rod(cell, [-0.92, -0.47, 0], [-0.92, 0, 0], 0.06, mat.alloy);
    rod(cell, [-0.92, 0, 0], [0.92, 0, 0], 0.06, mat.alloy);
    rod(cell, [-0.71, 0, 0], [0.64, 0, 0], 0.31, mat.plastic);
    rod(cell, [0.46, 0, 0], [0.64, 0, 0], 0.316, mat.brass);
    rod(cell, [0.64, 0, 0], [0.77, 0, 0], 0.16, mat.alloy);
    rod(cell, [-0.73, 0, 0], [-0.67, 0, 0], 0.31, mat.alloy);
    const white = lit(0xf6fcfc);
    for (const x of [-0.39, 0.25]) block(cell, [x, 0.046, 0.306], [0.21, 0.041, 0.034], white);
    block(cell, [0.25, 0.046, 0.306], [0.041, 0.21, 0.034], white);
    cellLabel = tag(root, [-1.48, -1.32, 2.23], "5 V step", "warm", 8);
  }
  const printR = inkFace(
    deck,
    [1.34, 0.024, 2.04],
    1.48,
    0.43,
    "R   60 Ω",
    "#d6fff9",
    null,
    "bold 102px monospace",
  );
  let lastR = 60;
  const magnet = group(coil);
  for (const k of [0, 1, 2]) {
    const a = (k * tau) / 3;
    const x = 0.43 * Math.cos(a),
      z = 0.43 * Math.sin(a);
    vector(magnet, [x, 1.26, z], [x, -1.26, z], aqua, 0.047, 0.26);
  }
  const c = probe(root, [-2.4, 1.43, 0], "", "cool", -7, () => {
    const { v, eC } = panel.circuitState;
    return "½ C v² · 100 µF at " + out(v, 3) + " V stores " + out(eC, 3) + " mJ.";
  });
  const l = probe(root, [1.56, 1.26, -1.09], "", "cool", -3, () => {
    const { i, eL, L = 0.25 } = panel.circuitState;
    return "½ L i² · " + L + " H at " + out(i * 1000, 2) + " mA stores " + out(eL, 3) + " mJ.";
  });
  const r = probe(root, [1.32, -1.32, 2.23], "", "warm", 8, () => {
    const { eC, eL, heat, supplied } = panel.circuitState;
    return (
      (supplied != null ? "Heat = source work − stored energy.  " : "Heat = initial energy − stored energy.  ") +
      out(heat, 3) +
      " mJ lost, " +
      out(eC + eL, 3) +
      " mJ stored."
    );
  });
  const reference = vector(root, [0.5, 0.08, 1.39], [2.14, 0.08, 1.39], orange, 0.04, 0.23);
  const reverse = vector(root, [2.14, 0.08, 1.39], [0.5, 0.08, 1.39], orange, 0.04, 0.23);
  return {
    size: [9.32, 3.84, 5.18],
    center: [0, 0, 0],
    start: [-13, 24],
    min: 7,
    update({ v, i, eC, eL, heat: loss, R = 60, v0 = 4, initial = 0.8, drive }) {
      if (cell) {
        cell.visible = !!drive;
        cellLabel.hidden = returnWire.visible = !drive;
      }
      if (lastR !== R) {
        printR.userData.set("R   " + R + " Ω");
        res.children[2].material.color.set(R === 20 ? 0xb5261e : R === 100 ? 0x6c351e : 0x1556af);
        res.children[4].material.color.set(R === 100 ? 0x6c351e : 0x161925);
        lastR = R;
      }
      cap.update(v, drive || v0);
      magnet.visible = Math.abs(i) > 1e-6;
      magnet.rotation.z = i < 0 ? Math.PI : 0;
      const s = Math.min(1, Math.abs(i) / 0.035);
      magnet.traverse((obj) => {
        if (obj.material) obj.material.color.set(aqua).multiplyScalar(0.14 + 0.86 * s);
      });
      coil.children[0].material.emissive.set(0x1a805f).multiplyScalar(s);
      const fraction = loss / (drive ? 0.05 * drive ** 2 : initial);
      heat.color.copy(cold).lerp(hot, fraction);
      heat.emissive.set(0x86220c).multiplyScalar(fraction);
      reference.visible = i > 1e-6;
      reverse.visible = i < -1e-6;
      c.textContent = "C  " + out(eC, 3) + " mJ";
      l.textContent = "L  " + out(eL, 3) + " mJ";
      r.textContent = "Heat  " + out(loss, 3) + " mJ";
    },
  };
}
