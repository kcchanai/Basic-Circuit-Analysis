// Geometry is in local model units. No textures or geometry are fetched at runtime.
import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export const V = (p) => new T.Vector3(...p);
export const tau = Math.PI * 2;
export const clamp = (a, lo, hi) => Math.max(lo, Math.min(hi, a));
export const m = (color, shine = 52, specular = 0x43515a) =>
  new T.MeshPhongMaterial({ color, shininess: shine, specular });
export const lit = (color) => new T.MeshBasicMaterial({ color });
export const mount = (parent, obj, p = [0, 0, 0]) => {
  parent.add(obj);
  obj.position.set(...p);
  return obj;
};
export const group = (parent, p) => mount(parent, new T.Group(), p);
export function surface(parent, geo, mat, pos) {
  const mesh = new T.Mesh(geo, mat.isMaterial ? mat : m(mat));
  mesh.castShadow = mesh.receiveShadow = !mesh.material.isMeshBasicMaterial;
  return mount(parent, mesh, pos);
}
export function block(parent, p, size, mat, bevel = 0) {
  const geo = bevel ? new RoundedBoxGeometry(...size, 2, bevel) : new T.BoxGeometry(...size);
  return surface(parent, geo, mat, p);
}
const Y = new T.Vector3(0, 1, 0);
export function span(mesh, start, end, r = 1) {
  const a = V(start),
    b = V(end),
    delta = b.clone().sub(a);
  mesh.position.lerpVectors(a, b, 0.5);
  mesh.scale.set(r, delta.length(), r);
  if (delta.lengthSq() > 0) mesh.quaternion.setFromUnitVectors(Y, delta.normalize());
  return mesh;
}
export function rod(parent, a, b, r, mat, sides = 28) {
  const mesh = surface(parent, new T.CylinderGeometry(r, r, 1, sides), mat);
  return span(mesh, a, b);
}
export function ball(parent, p, r, mat) {
  return surface(parent, new T.SphereGeometry(r, 20, 14), mat, p);
}
export function wire(parent, points, r, mat, segments = 60, sides = 10, smooth = true) {
  const curve = smooth ? new T.CatmullRomCurve3(points.map(V)) : new T.CurvePath();
  if (!smooth) for (let i = 1; i < points.length; i++) curve.add(new T.LineCurve3(V(points[i - 1]), V(points[i])));
  return surface(parent, new T.TubeGeometry(curve, segments, r, sides, false), mat);
}
export function vector(parent, base, tip, color, r = 0.035, head = 0.21) {
  const arrow = group(parent, base);
  arrow.quaternion.setFromUnitVectors(Y, V(tip).sub(V(base)).normalize());
  const length = V(tip).distanceTo(V(base)),
    mat = lit(color);
  rod(arrow, [0, 0, 0], [0, length - head * 0.76, 0], r, mat, 12);
  surface(arrow, new T.ConeGeometry(r * 2.8, head, 18), mat, [0, length - head / 2, 0]);
  return arrow;
}

// Lathed ceramic body with tinned leads and resistance bands. Local y spans −0.5…0.5.
export function resistor(parent, alloy, bands = [0x9c3525, 0x171723, 0xb32822, 0xbd8c32], body = 0xe9c991) {
  const g = group(parent);
  rod(g, [0, -0.5, 0], [0, 0.5, 0], 0.045, alloy);
  const profile = [
    [0, -0.245],
    [0.105, -0.245],
    [0.138, -0.239],
    [0.162, -0.215],
    [0.162, -0.158],
    [0.141, -0.126],
    [0.141, 0.126],
    [0.162, 0.158],
    [0.162, 0.215],
    [0.138, 0.239],
    [0.105, 0.245],
    [0, 0.245],
  ];
  const ceramic = surface(
    g,
    new T.LatheGeometry(
      profile.map((p) => new T.Vector2(...p)),
      36,
    ),
    m(body, 32, 0x333333),
  );
  [-0.183, -0.092, -0.017, 0.161].forEach((y, i) => {
    const radius = i === 0 || i === 3 ? 0.164 : 0.143;
    rod(g, [0, y - 0.016, 0], [0, y + 0.016, 0], radius, m(bands[i], 60, 0x494949));
  });
  g.userData.body = ceramic.material;
  return g;
}
export function ring(parent, p, major, minor, mat) {
  const t = surface(parent, new T.TorusGeometry(major, minor, 12, 48), mat, p);
  t.rotation.x = Math.PI / 2;
  return t;
}
// Copper winding with the two ends brought out on the rear side. A positive
// top-to-bottom current advances from −z toward +x, giving a −y axial field.
export function winding(parent, metal, turns = 9, r = 0.88, h = 2.9, gauge = 0.095, phase = -Math.PI / 2) {
  const g = group(parent);
  const points = Array.from({ length: turns * 24 + 1 }, (_, j) => {
    const a = phase + (j * tau) / 24;
    return [r * Math.cos(a), h * (0.5 - j / (24 * turns)), r * Math.sin(a)];
  });
  wire(g, points, gauge, metal, turns * 36, 14);
  for (const end of [points[0], points.at(-1)]) {
    const s = Math.sign(end[1]);
    wire(
      g,
      [end, [end[0], s * (h / 2 + 0.15), end[2]], [0, s * (h / 2 + 0.3), 0], [0, s * (h / 2 + 0.5), 0]],
      gauge,
      metal,
      28,
      12,
    );
  }
  return g;
}
export function inkFace(parent, pos, w, d, text, fg, bg, font = "bold 104px monospace") {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = Math.round((512 * d) / w);
  const ctx = c.getContext("2d");
  const texture = new T.CanvasTexture(c);
  texture.colorSpace = T.SRGBColorSpace;
  texture.anisotropy = 4;
  const mat = new T.MeshBasicMaterial({ transparent: true, map: texture, depthWrite: false });
  const mesh = surface(parent, new T.PlaneGeometry(w, d), mat, pos);
  mesh.rotation.x = -Math.PI / 2;
  mesh.userData.set = (txt) => {
    ctx.clearRect(0, 0, c.width, c.height);
    if (bg) {
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, c.width, c.height);
    }
    ctx.font = font;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = fg;
    ctx.fillText(txt, 256, c.height * 0.53, 498);
    texture.needsUpdate = true;
  };
  mesh.userData.set(text);
  return mesh;
}

// A small procedural softbox environment gives polished metals broad, smooth
// reflections even with local file access and no HDR image downloads.
function studio() {
  const maps = Array.from({ length: 6 }, (_, i) => {
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext("2d");
    const stripe = ctx.createLinearGradient(0, 0, 0, 128);
    [
      [0, "#abb7c5"],
      [0.12, "#465f77"],
      [0.18, "#e5f6ff"],
      [0.31, "#fff6e0"],
      [0.34, "#7892a4"],
      [0.54, "#1c263d"],
      [0.59, "#a6c1cf"],
      [0.63, "#f8e6d1"],
      [0.82, "#566675"],
      [1, "#192a37"],
    ].forEach(([off, color]) => stripe.addColorStop(off, color));
    ctx.fillStyle = i === 2 ? "#f3fbff" : i === 3 ? "#293a45" : stripe;
    ctx.fillRect(0, 0, 128, 128);
    return canvas;
  });
  const env = new T.CubeTexture(maps);
  env.colorSpace = T.SRGBColorSpace;
  env.needsUpdate = true;
  return env;
}
export function materials() {
  const env = studio();
  function metal(color, k) {
    const mat = m(color, 84, 0x9f9689);
    mat.envMap = env;
    mat.reflectivity = k;
    return mat;
  }
  return {
    copper: metal(0xf38344, 0.69),
    brass: metal(0xffc566, 0.61),
    alloy: metal(0xd7e6ef, 0.74),
    blue: metal(0x78b3ff, 0.54),
    plastic: m(0x0b2731, 40, 0x23333a),
    board: m(0x075457, 30, 0x223238),
  };
}
export function base(parent, mat, w, d, y) {
  const g = group(parent, [0, y, 0]);
  block(g, [0, -0.22, 0], [w, 0.35, d], mat.plastic, 0.17);
  block(g, [0, -0.078, 0], [w - 0.06, 0.14, d - 0.06], mat.board, 0.065);
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const p = [x * (w / 2 - 0.34), 0.012, z * (d / 2 - 0.34)];
      ring(g, p, 0.112, 0.027, mat.brass);
      rod(g, [p[0], -0.03, p[2]], p, 0.079, mat.plastic);
    }
  return g;
}
export function jack(parent, p, mat, tint) {
  const g = group(parent, p);
  rod(g, [0, -0.02, 0], [0, 0.125, 0], 0.24, tint);
  rod(g, [0, 0.125, 0], [0, 0.2, 0], 0.175, mat.brass);
  ring(g, [0, 0.2, 0], 0.13, 0.028, mat.brass);
  rod(g, [0, 0.19, 0], [0, 0.21, 0], 0.103, mat.plastic);
  return g;
}
