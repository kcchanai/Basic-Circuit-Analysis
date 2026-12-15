import * as T from "three";
import { V, clamp, materials, mount, group } from "./objects.mjs";
import { capacitor, inductor, oscillator } from "./storage.mjs";
import { packageView, network, meter } from "./bench.mjs";
import { meshes, outputLimits } from "./experiments.mjs";
import { labModes } from "./lab-scenes.mjs";

// Keep a complete HTML + SVG reading path. Initializing near the viewport
// avoids allocating every WebGL context just to read the chapter introduction.
const modes = {
  preview: [oscillator, "Energy in a series RLC loop", ""],
  signs: [
    meter,
    "Probe polarity",
    "The voltmeter reads red minus black. The blue arrow sets the reference. Actual current stays at 2 mA from B to A. The external load is out of view.",
  ],
  loop: [
    network,
    "Voltage as height",
    "Trace the arrows clockwise. Height represents potential above 0 V. A climb is a negative drop. Each gold arrow points along the walk.",
  ],
  divider: [
    network,
    "Voltage as height",
    "Height represents potential. Try 3 kΩ, then disconnect the sensor. Both ends of the X wire move together. Compare X with the 6 V mark on the scale.",
  ],
  nodes: [
    network,
    "Solved node voltages",
    "Check your solution. Each wire stays level. Both paths from A to the return lose 6 V. The height represents potential above node 0.",
  ],
  meshes: [
    meshes,
    "Clockwise mesh paths",
    "Follow the green left walk and gold right walk. They pass through the middle resistor in opposite directions. The white dots trace the walks you use to write KVL.",
  ],
  transform: [
    network,
    "Change the source",
    "Height shows voltage above node 0. Watch P as you exchange a voltage source and series resistance for a current source and parallel resistance.",
  ],
  thevenin: [
    network,
    "Open and short the port",
    "Watch the height of P above 0. An open port allows a voltage with no load current. A short forces the voltage to zero while carrying current.",
  ],
  rails: [
    outputLimits,
    "Output limits",
    "Copper bars mark the supplies. Move the input slider. When the output reaches a limit, a white ring shows where the gain formula alone would put it.",
    true,
  ],
  settling: [
    capacitor,
    "Charge during the step",
    "Compare charge on the plates with the voltage trace. As the voltage approaches its final value, the charging current approaches zero.",
    true,
  ],
  load: [
    network,
    "Terminal voltage",
    "Height represents voltage. Change the sensor to move P, then switch supplies. Why does P stay at the same height when the supply changes?",
  ],
  pinout: [
    packageView,
    "LM741 · 8-pin DIP",
    "Select a pin on the part or use the numbers below. Flip the package and follow pin 1. The wire shows only the feedback connection.",
  ],
  plates: [
    capacitor,
    "Electric field",
    "The signs on the plate faces show separated charge. The field points from + to −. No charge carriers cross the gap.",
  ],
  coil: [
    inductor,
    "Magnetic field",
    "Orange arrows follow conventional current. Choose Look inside to see the green magnetic field arrows. Brighter lines mean a stronger field. Voltage and current references both run from top to bottom.",
  ],
  reversal: [
    inductor,
    "Magnetic field",
    "Follow the orange current arrows and the green magnetic field through zero. A is the upper lead. The winding direction stays fixed.",
  ],
  energy: [
    oscillator,
    "Series RLC",
    "The orange arrow follows current through the resistor. C and L show stored energy. Heat counts energy lost in R. At First zero, which component can still return energy?",
  ],
};
function el(type, cls, parent, text) {
  const node = document.createElement(type);
  node.className = cls;
  if (text) node.textContent = text;
  if (parent) parent.append(node);
  return node;
}
function button(parent, name, action, title = name) {
  const b = el("button", "", parent, name);
  b.type = "button";
  b.setAttribute("aria-label", title);
  b.onclick = action;
  return b;
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
function prepare(panel, kind, config = modes[kind]) {
  const [init, name, note, paired] = config;
  const home = kind === "preview";
  const beside = paired ?? ["plates", "coil", "reversal", "energy"].includes(kind);
  const stage = panel.querySelector(".walk-stage");
  const layout = el("div", "model-frame" + (beside ? " paired" : ""));
  const toolbar = el("div", "model-switch");
  const world = el("div", "model-world", layout);
  const screen = el("div", "model-screen", world);
  const tools = el("div", "model-tools", world);
  const caption = el("div", "model-caption", null, note);
  const original = home ? document.querySelector(".cover-static") : null;
  const onByDefault = kind !== "nodes";
  let enabled = onByDefault,
    visible = false,
    renderer,
    demo,
    canvas,
    scene,
    camera,
    root;
  let yaw,
    tilt,
    zoom = 1,
    flip = 0,
    raf,
    tween,
    dirty = true,
    previous;
  const stamps = [];
  const options = [];
  let selected = null;
  const hasReadings = [network, oscillator].includes(init);
  const reading = hasReadings ? el("div", "model-reading", world) : null;
  const hint =
    init === network
      ? "Select a resistor to measure its drop and current."
      : "Select C, L or Heat to check the energy.";
  const status = hasReadings ? el("span", "", reading, hint) : null;
  const clear = hasReadings ? button(reading, "×", () => select(null), "Close measurement") : null;
  if (clear) clear.hidden = true;
  function readout() {
    if (!hasReadings) return;
    if (selected?.label.hidden) selected = null;
    const playing = panel.querySelector('[data-action="play"]')?.textContent === "Pause";
    status.setAttribute("aria-live", playing ? "off" : "polite");
    const text = selected ? selected.describe() : hint;
    if (status.textContent !== text) status.textContent = text;
    clear.hidden = !selected;
    for (const o of options) o.label.setAttribute("aria-pressed", o === selected);
  }
  function select(option) {
    if (option === null) selected?.label.focus({ preventScroll: true });
    selected = selected === option ? null : option;
    readout();
    refresh();
  }
  function probe(object, point, labelText, style, offset, describe) {
    const option = { describe };
    const label = tag(object, point, labelText, style, offset, () => select(option));
    option.label = label;
    label.classList.remove("pin");
    label.classList.add("probe");
    label.removeAttribute("aria-label");
    label.setAttribute("aria-pressed", "false");
    options.push(option);
    return label;
  }
  let last;
  function setMode(use3d) {
    enabled = use3d;
    layout.classList.toggle("model-on", enabled);
    panel.classList.toggle("show-scene", enabled);
    world.hidden = !enabled;
    caption.hidden = !enabled;
    stage.hidden = enabled && !beside;
    for (const b of toolbar.querySelectorAll("button"))
      b.setAttribute("aria-pressed", b === (enabled ? show : flat));
    if (!enabled) stopMotion();
    else if (visible) refresh();
  }
  function fallback() {
    stopMotion();
    if (home) {
      panel.hidden = true;
      original.hidden = false;
    }
    panel.classList.remove("show-scene");
    link?.classList.remove("has-model");
    stage.hidden = false;
    layout.before(stage);
    layout.remove();
    toolbar.remove();
    caption.remove();
    panel.refreshModel = null;
    sizeObserver.disconnect();
    near?.disconnect();
    renderer?.dispose();
  }
  const plotOnly = beside && !["plates", "lab-floating"].includes(kind);
  let show, flat;
  const link = document.querySelector('.walk-links a[href="#walk-' + kind + '"]');
  if (link && !link.textContent.includes("3D")) link.classList.add("has-model");
  if (!home) {
    el("span", "", toolbar, name);
    show = button(
      toolbar,
      kind === "nodes" ? "3D check" : "3D view",
      () => setMode(true),
      "Show 3D view of " + name,
    );
    flat = button(
      toolbar,
      plotOnly ? "Plot only" : "Diagram",
      () => setMode(false),
      "Show " + (plotOnly ? "graph only" : "diagram") + " for " + name,
    );
    stage.before(toolbar);
  } else {
    original.hidden = true;
    panel.hidden = false;
  }
  stage.before(layout);
  layout.append(stage);
  if (note) layout.after(caption);
  const sizeObserver = new ResizeObserver(() => refresh());
  const near =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
          ([entry]) => {
            visible = entry.isIntersecting;
            if (visible) refresh();
            else stopMotion();
          },
          { rootMargin: "240px 0px" },
        )
      : null;
  function stopMotion() {
    if (tween) {
      tween(1);
      tween = null;
    }
    cancelAnimationFrame(raf);
    raf = undefined;
  }
  function refresh() {
    dirty = true;
    if (!enabled || !visible || !screen.clientWidth || raf != null) return;
    if (!renderer) {
      try {
        setup();
      } catch (e) {
        console.warn("Using the diagram for " + kind, e);
        fallback();
        return;
      }
    }
    raf = requestAnimationFrame(render);
  }
  function render(now) {
    raf = undefined;
    if (!enabled || !visible || !renderer) return;
    try {
      if (tween) {
        const t = clamp((now - last) / 440, 0, 1);
        tween(t * t * (3 - 2 * t));
        if (t === 1) tween = null;
      }
      const state = panel.circuitState;
      if (dirty && state !== previous) {
        demo.update(state, previous, now);
        previous = state;
        readout();
      }
      dirty = false;
      const animating = demo.advance?.(now, reduced.matches);
      if (demo.roll) demo.roll.rotation.z = flip * Math.PI;
      const w = screen.clientWidth,
        h = screen.clientHeight;
      if (!w || !h) return;
      if (
        canvas.clientWidth !== w ||
        canvas.width !== Math.floor(w * renderer.getPixelRatio()) ||
        canvas.height !== Math.floor(h * renderer.getPixelRatio())
      )
        renderer.setSize(w, h, false);
      position(w, h);
      renderer.render(scene, camera);
      placeLabels(w, h);
      if (tween || animating) raf = requestAnimationFrame(render);
    } catch (e) {
      console.warn("Model unavailable", e);
      fallback();
    }
  }
  function position(w, h) {
    const a = T.MathUtils.degToRad(yaw),
      e = T.MathUtils.degToRad(tilt);
    const target = V(demo.center || [0, 0, 0]);
    camera.position
      .set(24 * Math.sin(a) * Math.cos(e), 24 * Math.sin(e), 24 * Math.cos(a) * Math.cos(e))
      .add(target);
    camera.up.set(-Math.sin(a) * Math.sin(e), Math.cos(e), -Math.cos(a) * Math.sin(e));
    camera.lookAt(target);
    camera.updateMatrixWorld();
    // Fit the projected model in both dimensions without distorting the geometry.
    const [x, y, z] = demo.size;
    const v = camera.matrixWorldInverse.elements;
    const extent = (i) => Math.abs(v[i]) * x + Math.abs(v[i + 4]) * y + Math.abs(v[i + 8]) * z;
    const scale = Math.max(extent(0) / w, extent(1) / h) / (2 * zoom);
    camera.left = -w * scale;
    camera.right = w * scale;
    camera.top = h * scale;
    camera.bottom = -h * scale;
    camera.updateProjectionMatrix();
  }
  function tag(object, point, value, style = "", offset = 0, handler = null) {
    const label = handler ? button(screen, value, handler, "Select pin " + value) : el("span", "", screen, value);
    label.className = "model-label " + style;
    if (!handler) label.setAttribute("aria-hidden", "true");
    stamps.push({ object, point, label, offset });
    return label;
  }
  function placeLabels(w, h) {
    const occupied = [];
    for (const { object, point, label, offset } of stamps) {
      if (label.hidden) continue;
      const q = object.localToWorld(V(point)).project(camera);
      const rw = label.offsetWidth / 2,
        rh = label.offsetHeight / 2;
      const x = clamp(((q.x + 1) * w) / 2 + (+label.dataset.dx || 0), rw + 3, w - rw - 3);
      const y0 = clamp(
        ((1 - q.y) * h) / 2 + (label.dataset.dy == null ? offset : +label.dataset.dy),
        rh + 3,
        h - rh - 3,
      );
      const y =
        [0, -1, 1, -2, 2, -3, 3]
          .map((j) => y0 + j * (2 * rh + 3))
          .find(
            (v) =>
              v >= rh &&
              v <= h - rh &&
              !occupied.some((b) => Math.abs(x - b.x) < rw + b.rw + 3 && Math.abs(v - b.y) < rh + b.rh + 1),
          ) ?? y0;
      occupied.push({ x, y, rw, rh });
      label.style.left = x + "px";
      label.style.top = y + "px";
    }
  }
  function setup() {
    canvas = el("canvas", "", screen);
    canvas.setAttribute("aria-label", name + ". Drag to rotate or use arrow keys. Home resets the view.");
    canvas.tabIndex = 0;
    renderer = new T.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
    canvas.addEventListener("webglcontextlost", fallback, { once: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene();
    scene.add(new T.HemisphereLight(0xe9f9ff, 0x74818f, 1.12));
    const key = mount(scene, new T.DirectionalLight(0xfff4e1, 2.1), [-5, 10, 6]);
    key.castShadow = true;
    const shadow = key.shadow;
    shadow.mapSize.set(1024, 1024);
    Object.assign(shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 30 });
    shadow.camera.updateProjectionMatrix();
    shadow.normalBias = 0.018;
    shadow.bias = -0.00025;
    mount(scene, new T.DirectionalLight(0x9deaff, 1.86), [4, 3, -5]);
    mount(scene, new T.DirectionalLight(0xffc389, 0.59), [5, -2, 3]);
    root = group(scene);
    camera = new T.OrthographicCamera(-5, 5, 5, -5, 0.1, 55);
    demo = init({ root, kind, tag, probe, mat: materials(), panel, home });
    [yaw, tilt] = demo.start;
    if (home) el("span", "", tools, "Drag to turn");
    else el("span", "", tools, "Drag to rotate");
    let view;
    if (demo.inside) {
      view = button(tools, "Look inside", () => {
        const on = view.getAttribute("aria-pressed") !== "true";
        view.setAttribute("aria-pressed", on);
        demo.inside(on);
        refresh();
      });
      view.setAttribute("aria-pressed", "false");
    }
    const reset = () => {
      if (view) {
        demo.inside(false);
        view.setAttribute("aria-pressed", "false");
      }
      move(...demo.start, 1, 0);
    };
    button(tools, "↶", () => move(yaw - 25, tilt), "Rotate view left");
    button(tools, "↷", () => move(yaw + 25, tilt), "Rotate view right");
    if (demo.roll) button(tools, "Flip", () => move(0, 82, 1, flip >= 0.5 ? 0 : 1), "Flip package");
    if (!home)
      button(
        tools,
        demo.side ? "Side" : "Top",
        () => move(0, demo.side ? 0 : 90, 1, 0),
        "View from " + (demo.side ? "the side" : "above"),
      );
    button(tools, "Reset", reset, "Reset 3D view");
    if (!home) {
      button(tools, "−", () => move(yaw, tilt, zoom / 1.15), "Zoom out");
      button(tools, "+", () => move(yaw, tilt, zoom * 1.15), "Zoom in");
    }
    let drag;
    canvas.addEventListener("pointerdown", (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      if (tween) {
        tween(1);
        tween = null;
      }
      drag = { x: e.clientX, y: e.clientY, yaw, tilt };
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag || !canvas.hasPointerCapture(e.pointerId)) return;
      move(drag.yaw - (e.clientX - drag.x) * 0.5, drag.tilt + (e.clientY - drag.y) * 0.4, zoom, flip, false);
    });
    canvas.addEventListener("lostpointercapture", () => {
      drag = null;
    });
    canvas.addEventListener("keydown", (e) => {
      const key = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[e.key];
      if (key) {
        e.preventDefault();
        move(yaw + key[0], tilt + key[1]);
      }
      if (e.key === "Home") {
        e.preventDefault();
        reset();
      }
    });
    function move(a, b, z = zoom, f = flip, smooth = true) {
      const y0 = yaw,
        t0 = tilt,
        z0 = zoom,
        f0 = flip;
      const da = T.MathUtils.euclideanModulo(a - y0 + 180, 360) - 180;
      const target = clamp(b, demo.min ?? 8, demo.max ?? 90);
      tween = (u) => {
        yaw = y0 + da * u;
        tilt = t0 + (target - t0) * u;
        zoom = z0 + (clamp(z, 0.8, 1.65) - z0) * u;
        flip = f0 + (f - f0) * u;
      };
      if (!smooth || reduced.matches) {
        tween(1);
        tween = null;
      }
      last = performance.now();
      refresh();
    }
  }
  panel.refreshModel = refresh;
  sizeObserver.observe(screen);
  setMode(onByDefault);
  if (near) near.observe(panel);
  else {
    visible = true;
    refresh();
  }
}

let available;
try {
  available = document.createElement("canvas").getContext("webgl2");
} catch {
  /* Browser privacy settings may block canvas contexts. */
}
if (available && "ResizeObserver" in window) {
  available.getExtension("WEBGL_lose_context")?.loseContext();
  const lab = document.getElementById("lab-visual");
  const definition = labModes[lab?.dataset.week];
  if (lab?.circuitState && definition) prepare(lab, definition[0], definition.slice(1));
  for (const kind of Object.keys(modes)) {
    const panel = document.getElementById("walk-" + kind);
    if (panel?.circuitState) prepare(panel, kind);
  }
}
