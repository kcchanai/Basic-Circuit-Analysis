(() => {
  // site/lab-math.mjs
  function portVoltage(model, load) {
    switch (model) {
      case 0:
        return 9 / (1 + 3 * (1 / 6 + 1 / load));
      // PO, loaded divider
      case 1:
        return 6 / (1 + 2 / load);
      // PT, Thévenin
      case 2:
        return 3 / (1 / 2 + 1 / load);
      // PN, Norton
      case 3:
        return 3 / (1 / 3 + 1 / 6 + 1 / load);
      // PX, before combining shunts
      default:
        throw new RangeError("Unknown port model");
    }
  }
  function divider(supply, feed, fixed, load) {
    const v = supply / (1 + feed * (1 / fixed + 1 / load));
    return { supply, feed, fixed, load, v, incoming: (supply - v) / feed, permanent: v / fixed, sensor: v / load };
  }
  function floating(gain, x, ra, rb) {
    const drop = gain * x;
    const b = (3 - drop / ra) / (1 / ra + 1 / rb), a = b + drop;
    return { a, b, drop, ia: a / ra, ib: b / rb };
  }
  function amplifier(input, build) {
    const rail = build ? 6 : 5;
    const clip = (x) => Math.min(rail, Math.max(-rail, x));
    const oi = clip(-4 * input), on = clip(5 * input), out = clip(3 * input);
    return { oi, on, ni: (4 * input + oi) / 5, out, n: out / 3, rail };
  }
  var circuitsRC = [
    { name: "Starter · 15 µF", cap: 15, r: 2, initial: 0.6, high: 3, fall: 241, end: 421 },
    { name: "Part B · 470 nF", cap: 0.47, r: 10, initial: 0, high: 4, fall: 41, end: 70 },
    { name: "Compare · 940 nF", cap: 0.94, r: 10, initial: 0, high: 4, fall: 41, end: 70 }
  ];
  var circuitsRL = [
    { name: "Starter · 96 mH", L: 96, r: 24, initial: -100, high: 500, fall: 33, end: 62 },
    { name: "Two coils · 40 + 40 mH", L: 80, r: 40, initial: 0, high: 100, fall: 21, end: 35 }
  ];
  function pulse(cfg, t, left = false) {
    const { cap, r, L, initial, high, fall } = cfg;
    const tau = cap ? cap * r : L / r;
    const atFall = high + (initial - high) * Math.exp(-(fall - 1) / tau);
    const early = t < 1 || left && t === 1, late = t > fall || !left && t === fall;
    const edge = early ? 0 : late ? fall : 1;
    const target = early ? initial : late ? 0 : high;
    const x = target + ((late ? atFall : initial) - target) * Math.exp(-(t - edge) / tau);
    const volts = cap ? x : (target - x) * r / 1e3;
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
      energy: cap ? 0.5 * cap * volts ** 2 : 5e-4 * L * mA ** 2
    };
  }
  var parallelCases = [
    { name: "13a · Release", R: 40, C: 100, source: 0, end: 180 },
    { name: "13b · Step", R: 50, C: 100, source: 20, end: 180 },
    { name: "Part B · Step", R: 100, C: 25, source: 8, end: 60 }
  ];
  function parallel(cfg, t) {
    const s = t / 1e3, { source: source2, R, C } = cfg;
    let v, il, ic;
    if (source2 === 0) {
      const a = Math.exp(-50 * s), b = Math.exp(-200 * s);
      v = (8 * b - 2 * a) / 3;
      il = 40 * (a - b) / 3;
      ic = (10 * a - 160 * b) / 3;
    } else {
      const x = s * 5e5 / (R * C), e = Math.exp(-x);
      v = source2 * 1e3 / C * s * e;
      il = source2 * (1 - (1 + x) * e);
      ic = source2 * (1 - x) * e;
    }
    return { v, il, ic, ir: v * 1e3 / R, source: source2, R, C };
  }
  var seriesCases = [
    { name: "14a · Release", v0: 4, L: 0.25, R: 60, end: 140 },
    { name: "14b · 5 V step", drive: 5, v0: 0, L: 0.25, R: 100, end: 140 },
    { name: "Part B · Release", v0: 3, L: 0.1, R: 20, end: 35 }
  ];
  function series(cfg, ms) {
    const { L, R, v0, drive } = cfg, C = 1e-4;
    const a = R / (2 * L), t = ms / 1e3;
    if (drive) {
      const decay = Math.exp(-a * t);
      const v2 = drive * (1 - (1 + a * t) * decay), i2 = drive * t * decay / L;
      const eC2 = 500 * C * v2 * v2, eL2 = 500 * L * i2 * i2, supplied = 1e3 * drive * C * v2;
      return { R, L, drive, v0, v: v2, i: i2, eC: eC2, eL: eL2, initial: 0, supplied, heat: Math.max(0, supplied - eC2 - eL2) };
    }
    const w = Math.sqrt(1 / (L * C) - a * a);
    const factor = v0 * Math.exp(-a * t);
    const v = factor * (Math.cos(w * t) + a / w * Math.sin(w * t));
    const i = -factor * Math.sin(w * t) / (L * w);
    const initial = 500 * C * v0 * v0, eC = 500 * C * v * v, eL = 500 * L * i * i;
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
      zero: 1e3 * (Math.PI - Math.atan2(w, a)) / w
    };
  }
  var sweeps = [
    { name: "15a · Series", parallel: false, L: 0.25, C: 1e-4, Rs: [20, 100, 250], final: 1, end: 140 },
    { name: "15b · Parallel", parallel: true, L: 1, C: 1e-4, Rs: [25, 50, 100], final: 20, end: 180 },
    { name: "Part B · Parallel", parallel: true, L: 0.064, C: 1e-5, Rs: [20, 40, 80], final: 12, end: 30 }
  ];
  function stepCurve(cfg, R) {
    const a = cfg.parallel ? 1 / (2 * R * cfg.C) : R / (2 * cfg.L);
    const w0 = 1 / Math.sqrt(cfg.L * cfg.C), w = Math.sqrt(Math.abs(w0 * w0 - a * a));
    if (Math.abs(a - w0) < w0 * 1e-9)
      return (ms) => {
        const t = ms / 1e3;
        return cfg.final * (1 - (1 + a * t) * Math.exp(-a * t));
      };
    if (a < w0)
      return (ms) => {
        const t = ms / 1e3;
        return cfg.final * (1 - Math.exp(-a * t) * (Math.cos(w * t) + a * Math.sin(w * t) / w));
      };
    return (ms) => {
      const t = ms / 1e3;
      return cfg.final * (1 - ((a + w) * Math.exp((-a + w) * t) - (a - w) * Math.exp((-a - w) * t)) / (2 * w));
    };
  }

  // site/lab-tools.mjs
  var panel = document.querySelector("#lab-visual");
  var week = +panel.dataset.week;
  for (const block of document.querySelectorAll(".prose pre:has(code.language-text)")) {
    const report = block.matches("#pdf-lab-report ~ pre");
    const controls2 = document.createElement("div");
    controls2.className = "lab-copy";
    const copy = document.createElement("button");
    copy.type = "button";
    copy.textContent = report ? "Copy report template" : "Copy LTspice directives";
    const status = document.createElement("span");
    status.setAttribute("role", "status");
    controls2.append(copy, status);
    block.before(controls2);
    copy.addEventListener("click", async () => {
      const text = block.textContent.trimEnd();
      try {
        await navigator.clipboard.writeText(text);
        status.textContent = report ? "Copied. Paste into your document." : "Copied. Paste into a SPICE directive.";
      } catch {
        const range = document.createRange();
        range.selectNodeContents(block);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = "Text selected. Use Copy on your device.";
      }
    });
  }
  var ink = "#133843";
  var teal = "#006961";
  var blue = "#295aaf";
  var orange = "#b74714";
  var gray = "#476371";
  var violet = "#793d9a";
  var colors = [teal, blue, orange, violet];
  var header = panel.querySelector("header");
  function element(tag, cls, parent, content = "") {
    const e = document.createElement(tag);
    e.className = cls;
    parent.append(e);
    if (content) e.textContent = content;
    return e;
  }
  var question = element("p", "", header);
  var options = element("div", "lab-options", panel);
  var stage = element("div", "walk-stage", panel);
  var controls = element("div", "walk-tools", panel);
  var answer = element("div", "walk-answer", panel);
  answer.setAttribute("aria-live", "polite");
  element(
    "div",
    "lab-note",
    panel,
    week === 16 ? "Use your own Aladdin totals in the workbook. Entries here stay on this page." : week === 1 ? "Use the starter reading or your LTspice run as directed above." : "Use this ideal model to check a prediction. Use LTspice for your readings and Part B screenshot."
  );
  function btn(parent, text, fn) {
    const b = element("button", "", parent, text);
    b.type = "button";
    b.onclick = fn;
    return b;
  }
  function choice(parent, label2, names, change, start = 0) {
    const group = element("div", "walk-choice", parent);
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", label2);
    const set = (i) => Array.from(group.children).forEach((b, j) => b.setAttribute("aria-pressed", i === j));
    names.forEach(
      (name, i) => btn(group, name, () => {
        set(i);
        change(i);
      })
    );
    set(start);
    return group;
  }
  function draw(state, image, title, explanation) {
    panel.circuitState = state;
    panel.refreshModel?.();
    if (image !== null) stage.innerHTML = image;
    answer.innerHTML = `<strong>${title}</strong><p>${explanation}</p>`;
  }
  var f = (x, k = 2) => (Math.abs(x) < 0.5 * 10 ** -k ? 0 : x).toFixed(k).replace("-", "−");
  var sign = (x, k = 2) => (x >= 0.5 * 10 ** -k ? "+" : "") + f(x, k);
  var num = (x) => String(Number(x.toFixed(3))).replace("-", "−");
  var svg = (w, h, title, body) => `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${title}">${body}</svg>`;
  var line = (d, c = ink, sw = 3, style = "") => `<path d="${d}" stroke="${c}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round" fill="none" ${style}/>`;
  var dot = (x, y, r = 4, c = ink) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
  var rect = (x, y, w, h, c, r = 8, style = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${style}/>`;
  var label = (x, y, text, c = ink, s = 17, a = "middle") => `<text x="${x}" y="${y}" fill="${c}" font-size="${s}" font-weight="650" text-anchor="${a}">${text}</text>`;
  var dash = 'stroke-dasharray="6 6"';
  function arrow(x, y, X, Y, c = teal) {
    const t = Math.atan2(Y - y, X - x) * 180 / Math.PI;
    return `<g transform="translate(${X} ${Y}) rotate(${t})"><path fill="${c}" d="M0 0l-11 -5v10Z"/></g>` + line(`M${x} ${y}L${X} ${Y}`, c, 2.6);
  }
  function resistor(x, y, X, Y, c = ink) {
    const len = Math.hypot(X - x, Y - y), a = Math.atan2(Y - y, X - x) * 180 / Math.PI;
    return `<g transform="translate(${x} ${y}) rotate(${a})">${line(`M0 0H${len / 2 - 24}l4 -9 8 18 8 -18 8 18 8 -18 8 18 4 -9H${len}`, c)}</g>`;
  }
  function source(x, y, Y, current = false, rev = false) {
    const center = (y + Y) / 2;
    return line(`M${x} ${y}V${Y}`) + dot(x, center, 22) + dot(x, center, 19, "white") + (current ? arrow(x, center + (rev ? -12 : 12), x, center + (rev ? 12 : -12), ink) : label(x, center - 3, "+") + label(x, center + 14, "−"));
  }
  function cursor({
    min = 0,
    max,
    start = min,
    unit = "ms",
    stops = [],
    show,
    rate = 11e3,
    play = true,
    places = 2
  }) {
    if (panel.stopLab) panel.stopLab();
    controls.replaceChildren();
    let current = start, left = false, raf, playing = false;
    const toggle = play ? btn(controls, "Play", () => {
      if (playing) return pause();
      if (current >= max) current = min;
      playing = true;
      left = false;
      answer.setAttribute("aria-live", "off");
      toggle.textContent = "Pause";
      const begin = performance.now() - rate * (current - min) / (max - min);
      const tick = (now) => {
        if (!playing) return;
        current = Math.max(min, Math.min(max, min + (now - begin) * (max - min) / rate));
        paint();
        if (current < max) raf = requestAnimationFrame(tick);
        else pause();
      };
      raf = requestAnimationFrame(tick);
    }) : null;
    if (toggle) toggle.dataset.action = "play";
    const name = element("label", "", controls, unit === "ms" ? "Time" : "Input");
    const slider = element("input", "", name);
    Object.assign(slider, { type: "range", min: String(min), max: String(max), step: "any" });
    const clock = element("output", "walk-time", controls);
    clock.setAttribute("aria-live", "off");
    function pause() {
      cancelAnimationFrame(raf);
      playing = false;
      if (toggle) toggle.textContent = "Play";
      answer.setAttribute("aria-live", "polite");
    }
    function paint() {
      slider.value = current;
      clock.textContent = f(current, places) + " " + unit + (left ? "⁻" : "");
      slider.setAttribute("aria-valuetext", clock.textContent);
      show(current, left);
    }
    function seek(value, before = false) {
      pause();
      current = Math.max(min, Math.min(max, value));
      left = before;
      paint();
    }
    slider.oninput = () => seek(+slider.value);
    slider.onkeydown = (e) => {
      const inc = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
      if (inc) {
        e.preventDefault();
        seek(current + inc * (max - min) / 200);
      }
    };
    const bar = element("div", "walk-stops", controls);
    for (const [text, value, before] of stops) btn(bar, text, () => seek(value, before));
    panel.stopLab = pause;
    panel.moveLab = seek;
    paint();
  }
  if ("IntersectionObserver" in window)
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) panel.stopLab?.();
    }).observe(panel);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) panel.stopLab?.();
  });
  function graph({ min = 0, max, unit = "ms", rows, corners = [], wide = false }) {
    const W = wide ? 458 : 400, x0 = 52, x1 = W - 21, H = rows.length === 1 ? 227 : 145, axis = rows.length * H;
    const x = (t) => x0 + (t - min) * (x1 - x0) / (max - min);
    let body = "", track = "";
    const marks = [];
    const dashed = ["", 'stroke-dasharray="9 4"', 'stroke-dasharray="3 4"'];
    for (let n = 0; n < rows.length; n++) {
      const { traces, lo, hi, ticks, band, ref } = rows[n];
      const base = H * n;
      const y = (v) => base + H - 12 - (H - 49) * (v - lo) / (hi - lo);
      let tx = x0;
      traces.forEach(([text, fn, color], j) => {
        body += line(`M${tx} ${base + 15}h17`, color, 3.4, dashed[j]) + label(tx + 21, base + 20, text, color, 15, "start");
        tx += text.length * 8.8 + 34;
      });
      if (band) body += rect(x0, y(band[1]), x1 - x0, y(band[0]) - y(band[1]), "#b5decc", 0);
      for (const v of ticks)
        body += line(`M${x0} ${y(v)}H${x1}`, v === 0 ? "#98acb5" : "#d8e4e3", 1.2) + label(x0 - 7, y(v) + 5, num(v), gray, 14, "end");
      for (let k = 0; k <= 4; k++) {
        const t = min + (max - min) * k / 4;
        body += line(`M${x(t)} ${base + 35}V${base + H - 12}`, "#d9e6e6", 1);
        if (n === rows.length - 1) body += label(x(t), axis + 9, num(t), gray, 14);
      }
      for (const edge of corners) body += line(`M${x(edge)} ${base + 33}V${base + H - 12}`, "#708c96", 1.1, dash);
      if (ref != null) body += line(`M${x0} ${y(ref)}H${x1}`, "#627787", 1.5, dash);
      traces.forEach(([text, fn, color], j) => {
        let d = "";
        const pts = Array.from({ length: 461 }, (_, k) => min + k * (max - min) / 460);
        for (const t of [.../* @__PURE__ */ new Set([...pts, ...corners])].sort((a, b) => a - b)) {
          if (corners.includes(t)) d += `L${x(t).toFixed(2)} ${y(fn(t, true)).toFixed(2)}`;
          d += (d ? "L" : "M") + x(t).toFixed(2) + " " + y(fn(t, false)).toFixed(2);
        }
        body += line(d, color, 2.8, dashed[j]);
        track += `<circle r="5.2" stroke="#fff" stroke-width="1.7" fill="${color}"/>`;
        marks.push((t, b) => y(fn(t, b)));
      });
    }
    body += label((x0 + x1) / 2, axis + 31, unit === "ms" ? "Simulation time (ms)" : "Input voltage (V)", gray, 14);
    const title = rows.map((r) => r.traces.map((t) => t[0]).join(", ")).join(" and ");
    stage.innerHTML = svg(
      W,
      axis + 40,
      title + " against " + (unit === "ms" ? "time" : "input voltage"),
      body + `<g class="cursor">${line(`M0 32V${axis - 11}`, orange, 1.9, dash) + track}</g>`
    );
    const marker = stage.querySelector(".cursor");
    const circles = Array.from(marker.querySelectorAll("circle"));
    const plot = stage.querySelector("svg");
    plot.classList.add("lab-plot");
    function at(e) {
      const local = new DOMPoint(e.clientX, e.clientY).matrixTransform(plot.getScreenCTM().inverse());
      panel.moveLab?.(min + (max - min) * (local.x - x0) / (x1 - x0));
    }
    plot.onpointerdown = (e) => {
      if (e.button === 0) {
        plot.setPointerCapture(e.pointerId);
        at(e);
      }
    };
    plot.onpointermove = (e) => {
      if (plot.hasPointerCapture(e.pointerId)) at(e);
    };
    return (t, b = false) => {
      marker.setAttribute("transform", `translate(${x(t)} 0)`);
      marks.forEach((fn, i) => circles[i].setAttribute("cy", fn(t, b)));
    };
  }
  function tabs(names, build, first = 0) {
    choice(options, "Circuit", names, build, first);
    build(first);
  }
  function meterLab() {
    question.textContent = "Put the red lead at P. Predict what changes on the display if you exchange the leads without turning the source around.";
    let supply = 5, plusAtA = true;
    function update() {
      const v = plusAtA ? supply : -supply;
      const ref = plusAtA ? "P − 0" : "0 − P";
      const wire = (left) => line(
        left ? "M182 91C126 114 94 126 94 186" : "M282 91C340 114 370 126 370 186",
        left === plusAtA ? "#cc3526" : ink,
        5
      );
      const fig = rect(144, 7, 176, 88, ink) + rect(158, 17, 148, 47, "#c9f9ec") + label(232, 49, sign(v) + " V", ink, 25) + wire(true) + wire(false) + label(94, 213, "P", ink, 21) + label(370, 213, "0", ink, 21) + dot(94, 186, 7) + dot(370, 186, 7) + label(230, 157, "Red − black", teal, 19) + label(230, 188, ref, teal, 17);
      draw(
        { plusAtA, supply },
        svg(464, 233, "Meter with the red lead at " + (plusAtA ? "P" : "ground"), fig),
        `${ref} reads ${sign(v)} V`,
        `V(p) always uses node 0 as the reference. ${plusAtA ? "These leads match V(p)." : "These leads measure the negative of V(p)."} The source is still +${supply} V at P.`
      );
    }
    choice(options, "Source", ["5 V starter", "3 V build"], (i) => {
      supply = i ? 3 : 5;
      update();
    });
    btn(controls, "Swap leads", () => {
      plusAtA = !plusAtA;
      update();
    });
    update();
  }
  function dcDrawing(s) {
    const { model, node, supply, v, load, feed, fixed, inspect } = s;
    const sourceCurrent = model === 2 || model === 3, open = !isFinite(load);
    const k = (r) => num(r) + " kΩ";
    const Y = 55, B = 217, X = 438;
    let fig = source(50, Y, B, sourceCurrent) + line(`M50 ${B}H${X}`) + dot(50, B) + label(50, 244, "0") + label(50, 29, sourceCurrent ? "3 mA" : supply + " V") + label(X, 28, node + " · " + num(v) + " V", teal);
    if (sourceCurrent) fig += line("M50 55H438");
    else
      fig += resistor(50, Y, 252, Y) + line("M252 55H438") + label(151, 32, k(feed)) + (inspect === 2 ? "" : arrow(92, 85, 176, 85, blue));
    for (const [x, r] of model === 3 ? [
      [182, 3],
      [303, 6]
    ] : [[252, fixed]]) {
      if (isFinite(r))
        fig += resistor(x, Y, x, B) + dot(x, Y) + dot(x, B) + label(x - 17, 143, k(r), ink, 17, "end") + (inspect === 2 ? "" : arrow(x + 22, 96, x + 22, 172, blue));
    }
    fig += dot(X, Y, 5, teal) + dot(X, B, 5, teal);
    if (open) fig += label(X, 141, "Open", teal);
    else
      fig += resistor(X, Y, X, B, teal) + label(X - 21, 143, k(load), teal, 17, "end") + (inspect ? "" : arrow(X + 22, 96, X + 22, 172, teal));
    if (inspect === 1) fig += arrow(87, 172, 87, 103, blue) + arrow(206, 189, 126, 189, blue);
    if (inspect === 2)
      fig += arrow(89, 98, 89, 176, orange) + label(139, 141, supply === 9 ? "I(VS)" : "I(V1)", orange);
    return svg(
      500,
      255,
      `${sourceCurrent ? "3 milliamp" : supply + " volt"} source, ${node} at ${num(v)} volts`,
      fig
    );
  }
  function branchLab() {
    if (week === 2) {
      let show = function() {
        const a = !caseIndex;
        const s = divider(a ? 9 : 10, 1, a ? 3 : 2, a ? 6 : 2);
        const { incoming: i, permanent: j, sensor: k, supply, v } = s;
        const responses = [
          [
            `At A in mA, +${num(i)} − ${num(j)} − ${num(k)} = 0`,
            `Current arrives from S. The two lower resistors share V(A) and carry current toward 0. Compare the return currents with the branch resistances.`
          ],
          [
            `Clockwise in V, −${supply} + ${num(supply - v)} + ${num(v)} = 0`,
            `Start at 0. Cross the source from − to +, then enter each resistor at +. The other return has the same drop.`
          ],
          [
            `Supply current reference ${sign(-i)} mA`,
            `LTspice points the reference into the positive supply terminal. The supply delivers power. The feed resistor carries ${num(i)} mA away from S.`
          ]
        ];
        const state = { ...s, node: "A", inspect };
        draw(state, dcDrawing(state), ...responses[inspect]);
      };
      question.textContent = "Which return carries more current? Check the same three measurements at A, then walk clockwise through the left return.";
      let caseIndex = 0, inspect = 0;
      choice(options, "Circuit", ["9 V starter", "10 V equal split"], (i) => {
        caseIndex = i;
        show();
      });
      choice(controls, "Check", ["KCL at A", "KVL loop", "Source sign"], (i) => {
        inspect = i;
        show();
      });
      show();
    } else if (week === 3) {
      let show = function() {
        const [supply, r, sensor] = [
          [12, 6, 3],
          [9, 3, 6],
          [9, 1.5, 6]
        ][index];
        const node = index ? "OUT" : connected ? "LOAD" : "OPEN";
        const s = { ...divider(supply, r, r, connected ? sensor : Infinity), node };
        draw(
          s,
          dcDrawing(s),
          `V(${node}) = ${f(s.v)} V · Draw ${f(s.incoming, 3)} mA`,
          connected ? `The ${sensor} kΩ sensor shares both endpoints with the bottom resistor. Compare ${f(s.v)} V with ${f(supply / 2)} V unloaded. Use the total draw for the energy comparison.` : `The bottom resistor stays in place. Connect the ${sensor} kΩ sensor from this midpoint to 0, and predict whether the supply draw increases or decreases.`
        );
      };
      question.textContent = "Predict how much the midpoint will fall when the sensor is connected. Try the same load with a different divider pair.";
      let index = 0, connected = false;
      choice(options, "Divider pair", ["12 V · 6 kΩ", "9 V · 3 kΩ", "9 V · 1.5 kΩ"], (i) => {
        index = i;
        show();
      });
      choice(controls, "Sensor", ["Disconnected", "Connected"], (i) => {
        connected = !!i;
        show();
      });
      show();
    } else {
      let show = function() {
        const v = portVoltage(model, load), node = review2 ? load === 4 ? "PT" : "T" : ["PO", "PT", "PN", "PX"][model];
        const s = {
          model,
          load,
          v,
          node,
          supply: model === 1 ? 6 : 9,
          feed: model === 1 ? 2 : 3,
          fixed: [6, Infinity, 2, 6][model]
        };
        const fact = [
          `The 6 kΩ permanent return carries ${f(v / 6, 3)} mA. The load current is only part of the supply current.`,
          "The series resistor carries exactly the load current. Probe the load side of that resistor.",
          `The internal 2 kΩ return carries ${f(v / 2, 3)} mA. It shares both terminals with the load.`,
          "The transformed 3 kΩ shunt remains in parallel with the permanent 6 kΩ return. Combine them to obtain the Norton resistance."
        ][model];
        draw(
          s,
          dcDrawing(s),
          `V(${node}) = ${f(v)} V · Load current ${f(v / load, 3)} mA`,
          review2 ? `Read ${node} relative to 0. ${load === 4 ? "The original’s port is PO on the separate drawing." : "Changing only the load changes the fraction of the 6 V that appears at T."}` : fact
        );
      };
      const review2 = week === 7;
      question.textContent = review2 ? "Keep the black lead at ground. Choose the smaller load. Which voltage changes, the supply or the junction?" : "Keep the same sensor connected and switch between the four drawings from 06b. Then try a second load. Which readings stay the same across all four?";
      let model = review2 ? 1 : 0, load = review2 ? 4 : 2;
      if (!review2)
        choice(options, "Drawing", ["PO · Original", "PX · Transformed", "PT · Thévenin", "PN · Norton"], (i) => {
          model = [0, 3, 1, 2][i];
          show();
        });
      const choices = review2 ? [4, 1] : [2, 4, 6];
      choice(
        controls,
        "Load",
        choices.map((v) => v + " kΩ load"),
        (i) => {
          load = choices[i];
          show();
        }
      );
      show();
    }
  }
  function supernode() {
    question.textContent = "Which pair senses a voltage, and which pair sets one? Trace the control pins first. Then count only currents that cross the dashed boundary.";
    let circuit = 0, mode = 0;
    function show() {
      const [x, gain, ra, rb] = [
        [1.5, 2, 2, 1],
        [1, 3, 3, 1.5],
        [0.5, 3, 3, 1.5]
      ][circuit];
      const { a, b, ia, ib, drop } = floating(gain, x, ra, rb);
      const sense = mode === 0 ? blue : gray, output = mode === 1 ? orange : ink;
      const outer = mode === 2 ? teal : ink;
      const fig = rect(163, 31, 324, 109, "#e3f6ef", 17, `stroke="${teal}" stroke-width="2.3" ${dash}`) + label(322, 19, "Supernode", teal, 15) + line("M212 86H450", output) + line("M302 86L335 52L368 86L335 120Z", output, 3, 'style="fill:white"') + label(317, 92, "+", output) + label(352, 92, "−", output) + label(335, 48, `Eab · ${gain}X`, output, 14) + dot(212, 86) + dot(450, 86) + label(212, 64, "A") + label(450, 64, "B") + resistor(212, 86, 212, 270, outer) + resistor(450, 86, 450, 270, outer) + line("M212 86H148V154", outer) + source(148, 154, 270, true) + label(116, 220, "3 mA", outer, 16, "end") + label(229, 188, ra + " kΩ", ink, 16, "start") + label(433, 188, rb + " kΩ", ink, 16, "end") + line("M148 270H450") + dot(212, 270) + label(292, 293, "0") + source(30, 61, 145) + label(46, 41, `X  ${x} V`, blue, 16) + label(30, 169, "0") + rect(69, 49, 64, 108, "#edf4ff", 7, `stroke="${sense}" stroke-width="1.6"`) + line("M30 61H69", sense) + line("M30 145H69", sense) + dot(69, 61, 4, sense) + dot(69, 145, 4, sense) + dot(30, 145) + label(83, 69, "+", sense, 19) + label(83, 150, "−", sense, 19) + label(101, 98, "Eab", sense, 16) + label(101, 117, "input", sense, 16) + (mode === 2 ? arrow(138, 102, 192, 102) + arrow(238, 116, 238, 157) + arrow(425, 116, 425, 157) : "") + label(327, 228, `A − B = ${f(drop)} V`, orange, 16) + label(327, 248, `X − 0 = ${f(x)} V`, blue, 15);
      const cases = [
        [
          `Control pair · X (+) and 0 (−)`,
          `Wire the two sensing leads to the ${f(x)} V control. An ideal sensing input draws no current. The matching X and 0 labels complete these connections.`
        ],
        [
          `Output pair · A (+) and B (−)`,
          `The gain fixes A − B at ${gain} × ${f(x)} V = ${f(drop)} V. Neither output terminal is the control ground. Keep A and B distinct.`
        ],
        [
          `Boundary in mA, +3 − ${f(ia, 3)} − ${f(ib, 3)} = 0`,
          `A is ${f(a)} V and B is ${f(b)} V. Current through Eab leaves one enclosed node and enters the other. Its two contributions cancel.`
        ]
      ];
      draw(
        { a, b, x, ia, ib, ra, rb, gain, mode },
        svg(506, 303, "Sensing pins at X and 0, Eab output between A and B with both inside one supernode", fig),
        ...cases[mode]
      );
    }
    choice(options, "Control", ["04b · 1.50 V", "Build · 1.00 V", "Build · 0.50 V"], (i) => {
      circuit = i;
      show();
    });
    choice(controls, "Trace", ["1 · Sense", "2 · Output", "3 · Boundary"], (i) => {
      mode = i;
      show();
    });
    show();
  }
  function mesh() {
    question.textContent = "Walk one clockwise mesh at a time. Which way does each arrow cross the center? Switch to a center current source and trace the outside.";
    let k = 0, mode = 0;
    function show() {
      const [vs, r1, r2] = [
        [12, 2, 2],
        [9, 1, 2],
        [14, 2, 4]
      ][k], shared = !k;
      const l = mode === 0, r = mode === 1, both = mode === 2;
      const left = l ? teal : ink, right = r ? blue : ink;
      const route = shared || !both ? "" : line("M75 197V79H419V197H75", orange, 4, 'class="walk-trace" pathLength="100"');
      const fig = source(43, 47, 226) + resistor(43, 47, 246, 47, left) + resistor(246, 47, 452, 47, right) + label(140, 28, r1 + " kΩ", left) + label(349, 28, r2 + " kΩ", right) + (shared ? resistor(246, 47, 246, 226, orange) + resistor(452, 47, 452, 226) + label(464, 184, "2 kΩ", ink, 16) : source(246, 47, 226, true, true) + line("M452 47V226")) + line("M452 226H43") + dot(246, 47) + dot(246, 226) + label(246, 26, "A") + label(246, 249, "0") + label(43, 27, vs + " V", ink, 17) + label(234, 186, shared ? "4 kΩ" : "1 mA", orange, 16, "end") + route + (l || both && shared ? line("M104 165A48 48 0 1 1 172 165", teal, 3) + arrow(186, 142, 172, 166) + arrow(209, 95, 209, 168) + label(138, 137, "I₁", teal, 22) : "") + (r || both && shared ? line("M314 165A48 48 0 1 1 382 165", blue, 3) + arrow(396, 142, 382, 166, blue) + arrow(285, 168, 285, 95, blue) + label(348, 137, "I₂", blue, 22) : "") + (both && !shared ? arrow(130, 79, 177, 79, orange) + arrow(377, 197, 338, 197, orange) + label(144, 140, "Outer", orange) + label(347, 140, "walk", orange) : "");
      draw(
        { vs, r1, r2, shared, mode },
        svg(500, 261, "Two clockwise meshes meeting at a central " + (shared ? "resistor" : "downward source"), fig),
        l ? "Left mesh · downward at A" : r ? "Right mesh · upward to A" : shared ? "Downward probe · I₁ − I₂" : `Outer KVL in V, −${vs} + ${r1 === 1 ? "" : r1}I₁ + ${r2}I₂ = 0`,
        l ? "The left mesh contributes +I₁ to a downward probe. It moves from S toward A across the left resistor." : r ? "The right mesh contributes −I₂ to the same probe. Keep the probe reference fixed." : shared ? "Read I(Rfeed) minus I(Rright). Compare that difference with I(Rshared), then multiply by 4 kΩ to check V(a)." : "Walk around both windows to bypass the unknown source voltage. The downward source imposes I₁ − I₂ = 1 mA. Use mA with kΩ."
      );
    }
    choice(options, "Circuit", ["04a · Shared resistor", "05 · Supermesh", "14 V build"], (i) => {
      k = i;
      show();
    });
    choice(controls, "Trace", ["Left", "Right", "Combine"], (i) => {
      mode = i;
      show();
    });
    show();
  }
  function gainLab() {
    question.textContent = "Predict which amplifier clips first. Move along the input axis, then check the voltage at the inverting pin.";
    tabs(["08 · Two stages", "Part B · Gain of 3"], (build) => {
      const span = build ? 3 : 2;
      const tracks = build ? [
        ["OUT", (u) => amplifier(u, true).out, teal],
        ["N", (u) => amplifier(u, true).n, blue],
        ["IN", (u) => u, orange]
      ] : [
        ["OI", (u) => amplifier(u, false).oi, teal],
        ["ON", (u) => amplifier(u, false).on, blue],
        ["NI", (u) => amplifier(u, false).ni, orange]
      ];
      const update = graph({
        wide: true,
        min: -span,
        max: span,
        unit: "V",
        rows: [
          {
            lo: -7,
            hi: 7,
            ticks: build ? [-6, -3, 0, 3, 6] : [-5, 0, 5],
            traces: tracks.map(([name, fn, c]) => [name + " (V)", fn, c])
          }
        ]
      });
      cursor({
        min: -span,
        max: span,
        unit: "V",
        start: build ? 1 : 0.36,
        stops: (build ? [0, 1, 2, 2.5] : [0, 0.36, 1, 1.25, 1.8]).map((x) => [num(x) + " V", x]),
        show(input) {
          const s = amplifier(input, build);
          update(input);
          draw(
            { ...s, input, build },
            null,
            build ? `OUT ${sign(s.out)} V · N ${sign(s.n)} V · IN ${sign(input)} V` : `OI ${sign(s.oi)} V · ON ${sign(s.on)} V · NI ${sign(s.ni)} V`,
            build ? Math.abs(input) > 2 ? "The output has reached a supply rail. N still follows the feedback divider. Compare N with IN." : "In the linear range, N follows IN. The feedback divider gives N = OUT/3." : Math.abs(input) > 1.25 ? "The inverting stage has clipped. NI is now set by the 12 kΩ and 48 kΩ resistors. Compare it with ground." : Math.abs(input) >= 1 ? "The noninverting stage has reached a rail. Check the slope of OI near this input." : "Near zero, use two points on each line. Divide the output change by the input change to check the signed gain."
          );
        }
      });
    });
  }
  function twoInputs() {
    question.textContent = "Hold one input still, then move both. Predict which output notices a common shift. The colored bars show signed node voltages.";
    tabs(["09 · Raise IN2", "Part B · Raise both"], (build) => {
      cursor({
        min: build ? 0 : -0.1,
        max: build ? 0.2 : 0,
        unit: "V",
        play: false,
        places: 3,
        stops: build ? [
          ["Original pair", 0],
          ["Both +0.20 V", 0.2]
        ] : [
          ["IN2 = −0.10 V", -0.1],
          ["IN2 = 0 V", 0]
        ],
        show(u) {
          const x = build ? 0.25 + u : 0.6, y = build ? 0.55 + u : u, p = y * 2 / 3, b = build ? 2 * (y - x) : 3 * (y - x), s = -2 * x - 4 * y;
          const rows = [["IN1", x], ["IN2", y], build ? ["P", p] : ["OS", s], build ? ["OUT", b] : ["OD", b]];
          const zero = build ? 91 : 305, scale = build ? 342 : 98;
          const bars = rows.map(([k, v], i) => {
            const end = zero + v * scale, h = 53 * i + 47;
            return label(9, h + 5, k, ink, 17, "start") + rect(Math.min(zero, end), h - 10, Math.abs(v) * scale, 20, colors[i], 4) + label(486, h + 6, sign(v, 3) + " V", colors[i], 16, "end");
          }).join("");
          draw(
            { x, y, p, b, s },
            svg(
              500,
              240,
              "Input and output voltages",
              line(`M${zero} 26V233`, gray, 1.6) + label(zero, 18, "0 V", gray, 14) + bars
            ),
            build ? `Input difference ${sign(y - x)} V · OUT ${sign(b)} V` : `OS ${sign(s)} V · OD ${sign(b)} V`,
            build ? "P follows two thirds of IN2. OUT follows twice the difference IN2 − IN1. Compare the bar that moves with the bar that stays put." : "The two inverting weights are −2 and −4. The difference stage uses 3(IN2 − IN1). With IN2 below ground, current in the second input resistor flows away from NS."
          );
        }
      });
      controls.querySelector("label").firstChild.nodeValue = build ? "Shift" : "IN2";
    });
  }
  function transientLab(rc) {
    question.textContent = rc ? "At turn-off, which changes sign first? Pause just before the edge and just after it. Then compare the clock with the elapsed interval." : "Keep the downward current reference. Compare the signs just before and after the drive turns off. What do they tell you about power?";
    const configs = rc ? circuitsRC : circuitsRL;
    tabs(
      configs.map((c) => c.name),
      (i) => {
        const cfg = configs[i], { fall, end } = cfg, tau = pulse(cfg, 1).tau;
        const read = (field, scale = 1) => (t, b) => pulse(cfg, t, b)[field] * scale;
        const vRow = rc ? { lo: -0.2, hi: 4.2, ticks: [0, 2, 4], traces: [["V(A) · V", read("volts"), teal]] } : i ? {
          lo: -4.5,
          hi: 4.5,
          ticks: [-4, 0, 4],
          traces: [
            ["A (V)", read("volts"), teal],
            ["A,M and M (V)", read("volts", 0.5), orange]
          ]
        } : { lo: -15, hi: 16, ticks: [-12, 0, 14], traces: [["V(A) · V", read("volts"), teal]] };
        const iRow = rc ? {
          lo: i ? -0.5 : -1.65,
          hi: i ? 0.5 : 1.65,
          ticks: i ? [-0.4, 0, 0.4] : [-1.5, 0, 1.5],
          traces: [["I(C1) · mA", read("mA"), blue]]
        } : {
          lo: i ? -10 : -150,
          hi: i ? 110 : 550,
          ticks: i ? [0, 50, 100] : [-100, 0, 500],
          traces: [[i ? "I(L2) · mA" : "I(L1) · mA", read("mA"), blue]]
        };
        const update = graph({ max: end, corners: [1, fall], rows: rc ? [vRow, iRow] : [iRow, vRow] });
        const half = rc && i ? [["2 V rising", 1 + tau * Math.log(2)]] : [];
        cursor({
          max: end,
          stops: [
            ["Rise⁻", 1, true],
            ["Rise⁺", 1],
            ["Rise + τ", 1 + tau],
            ["Off⁻", fall, true],
            ["Off⁺", fall],
            ["Off + τ", fall + tau],
            ...half
          ],
          show(t, b) {
            update(t, b);
            const state = pulse(cfg, t, b), { volts, mA, edge } = state;
            const elapsed = edge ? `${f(t - edge)} ms since the ${edge} ms edge.` : "The drive is still at its initial level.";
            const details = rc ? ` ${mA > 0 ? "Positive current raises V(A)." : mA < 0 ? "Negative current lowers V(A)." : "The capacitor is at equilibrium."} Charge on the upper plate is ${f(state.charge, 3)} µC.` : i ? ` Each coil carries the same current. V(A,M) and V(M) are each ${sign(volts / 2, 3)} V.` : ` Coil power is ${sign(state.power / 1e3, 3)} W. ${state.power < 0 ? "The coil returns energy." : state.power > 0 ? "The field gains energy." : "The instantaneous power is zero."}`;
            const compare = half.length ? ` Stored energy is ${f(state.energy, 3)} µJ. Compare both capacitors at 2 V.` : "";
            draw(
              state,
              null,
              `V(A) ${sign(volts, 3)} V · ${rc ? "I(C1)" : i ? "I(L2)" : "I(L1)"} ${sign(mA, 3)} mA`,
              elapsed + details + compare
            );
          }
        });
      }
    );
  }
  function review() {
    question.textContent = "Read the horizontal axis before placing a cursor. Is the distance you need an input voltage or an elapsed time?";
    tabs(["Clipping", "Starter RC", "1 V build"], (k) => {
      const amp = k === 0, min = 0, max = [2, 81, 5][k], edge = k === 1 ? 1 : 0;
      const value = (t) => amp ? Math.max(-5, -4 * t) : k === 1 ? 3 - 2.4 * Math.exp(-Math.max(0, t - 1) / 30) : 1 - Math.exp(-t);
      const update = graph({
        max,
        unit: amp ? "V" : "ms",
        wide: true,
        rows: [
          {
            lo: amp ? -5.4 : -0.05,
            hi: amp ? 0.45 : k === 1 ? 3.2 : 1.1,
            ticks: amp ? [-5, -2.5, 0] : k === 1 ? [0, 1, 2, 3] : [0, 0.5, 1],
            traces: [[amp ? "OI (V)" : "V(A) · V", value, teal]],
            ref: amp ? -5 : k === 1 ? 3 - 2.4 / Math.E : 1 - 1 / Math.E
          }
        ]
      });
      const stops = [
        [1.2, 1.25, 1.3],
        [1, 21, 31, 41],
        [0, 1, 2]
      ][k];
      cursor({
        min,
        max,
        start: stops[0],
        play: false,
        unit: amp ? "V" : "ms",
        stops: stops.map((x) => [x + (amp ? " V" : " ms"), x]),
        show(t) {
          update(t);
          draw(
            {},
            null,
            amp ? `Input ${f(t)} V · OI ${sign(value(t))} V` : `V(A) ${f(value(t), 3)} V · ${t >= edge ? f(t - edge) + " ms since the edge" : "Before the edge"}`,
            amp ? "Find the smallest positive input that reaches the flat part." : "The dashed line marks 63.2% of the change. Measure the interval from " + edge + " ms."
          );
        }
      });
    });
  }
  function parallelLab() {
    question.textContent = "Find a point where V(A) is nearly zero. Can you tell whether the source is still on? Check the coil current at the same instant.";
    tabs(
      parallelCases.map((c) => c.name),
      (index) => {
        const cfg = parallelCases[index];
        const read = (k) => (t) => parallel(cfg, t)[k];
        const voltage = index === 0 ? 2 : index === 1 ? 0.8 : 0.6;
        const current = index === 0 ? 50 : cfg.source;
        const update = graph({
          max: cfg.end,
          rows: [
            {
              lo: -voltage * 0.15,
              hi: voltage * 1.12,
              ticks: [0, voltage / 2, voltage],
              traces: [["V(A) · V", read("v"), teal]]
            },
            {
              lo: -current * (index === 0 ? 1.1 : 0.28),
              hi: current * 1.14,
              ticks: index ? [0, current / 2, current] : [-50, 0, 50],
              traces: [
                ["R (mA)", read("ir"), orange],
                ["L (mA)", read("il"), blue],
                ["C (mA)", read("ic"), teal]
              ]
            }
          ]
        });
        const event = index === 0 ? Math.log(4) / 0.15 : index === 1 ? 10 : 5;
        cursor({
          max: cfg.end,
          stops: [
            ["Start", 0],
            [index ? "Voltage peak" : "First zero", event],
            ["After", 2 * event],
            [index === 2 ? "60 ms" : "170 ms", index === 2 ? 60 : 170]
          ],
          show(t) {
            const s = parallel(cfg, t);
            update(t);
            draw(
              s,
              null,
              `V(A) ${sign(s.v, 3)} V · iR ${sign(s.ir)} mA · iL ${sign(s.il)} mA · iC ${sign(s.ic)} mA`,
              (t === event && index ? "The voltage slope is zero. Compare I(C1) with the two other currents. " : t === event ? "V(A) crosses zero while the coil still carries current. " : "") + (index ? `Check in mA with ${cfg.source} − iR − iL − iC = 0.` : "All three reference directions point down from A. Check −iR − iL − iC = 0 with signed values.")
            );
          }
        });
      }
    );
  }
  function seriesLab() {
    question.textContent = "In a release, will current still flow at the first zero of V(A)? Switch to the 5 V step and compare the initial current slopes. Where does each circuit get its energy?";
    tabs(
      seriesCases.map((c) => c.name),
      (i) => {
        const cfg = seriesCases[i], read = (t) => series(cfg, t), zero = read(0).zero;
        const checkpoints = cfg.drive ? [
          ["5 ms", 5],
          ["20 ms", 20]
        ] : [
          ["First zero", zero],
          ["After", zero * 1.5]
        ];
        const update = graph({
          max: cfg.end,
          rows: [
            { lo: -1.35, hi: 5.4, ticks: [-1, 0, 2, 4, 5], traces: [["V(A) · V", (t) => read(t).v, teal]] },
            {
              lo: -72,
              hi: 45,
              ticks: [-60, -30, 0, 40],
              traces: [[i === 2 ? "I(C1) · mA" : "I(L1) · mA", (t) => 1e3 * read(t).i, blue]]
            }
          ]
        });
        cursor({
          max: cfg.end,
          stops: [["Start", 0], ...checkpoints, ["End", cfg.end]],
          show(t) {
            const s = read(t);
            update(t);
            const budget = cfg.drive ? `Source work ${f(s.supplied, 3)} mJ` : `Initial energy ${f(s.initial, 3)} mJ`;
            const hint = t === 0 ? cfg.drive ? "The 5 V source drives current from M to A. With i and vC zero, −5 + L di/dt = 0." : "The charged capacitor starts the current from A to M. With i zero, L di/dt + vC = 0." : t === zero ? "The capacitor is empty at this instant. The inductor keeps the current flowing." : "The positive reference goes from M through L to A and down through C.";
            draw(
              s,
              null,
              `V(A) ${sign(s.v, 3)} V · Current ${sign(s.i * 1e3)} mA`,
              `${budget}. C ${f(s.eC, 3)} mJ + L ${f(s.eL, 3)} mJ + heat ${f(s.heat, 3)} mJ. ` + hint
            );
          }
        });
      }
    );
  }
  function damping() {
    question.textContent = "Pick one curve and follow it past its first entry into the shaded band. Does it ever leave again? Compare the effect of raising R in each topology.";
    tabs(
      sweeps.map((s) => s.name),
      (i) => {
        const cfg = sweeps[i], fn = cfg.Rs.map((r) => stepCurve(cfg, r));
        let band = 2, lastTime = i ? cfg.end * 0.14 : 0;
        function display() {
          const aim = cfg.final, delta = aim * band / 100;
          const update = graph({
            max: cfg.end,
            wide: true,
            rows: [
              {
                lo: -aim * 0.06,
                hi: aim * (i === 0 ? 1.64 : 1.28),
                ticks: i ? [0, aim / 2, aim] : [0, 0.5, 1, 1.5],
                ref: aim,
                band: [aim - delta, aim + delta],
                traces: fn.map((f2, j) => [cfg.Rs[j] + " Ω", f2, colors[j]])
              }
            ]
          });
          const peaks = [
            Math.PI * 1e3 / Math.sqrt(200 ** 2 - 40 ** 2),
            Math.PI * 3e3 / Math.sqrt(200 ** 2 - 40 ** 2)
          ];
          cursor({
            max: cfg.end,
            start: lastTime,
            stops: [
              ["Start", 0],
              ...i === 0 ? [
                ["First peak", peaks[0]],
                ["Next peak", peaks[1]]
              ] : i === 2 ? [
                ["4 ms", 4],
                ["8 ms", 8]
              ] : [
                ["30 ms", 30],
                ["60 ms", 60]
              ],
              ["End", cfg.end]
            ],
            show(t) {
              lastTime = t;
              update(t);
              const units = i ? "mA" : "V";
              const inside = cfg.Rs.filter((r, j) => Math.abs(fn[j](t) - aim) <= delta).map((r) => r + " Ω");
              draw(
                {},
                null,
                (i ? "I(L1)" : "V(A)") + " · " + fn.map((read, j) => `${cfg.Rs[j]} Ω → ${f(read(t), 3)} ${units}`).join(" · "),
                `The ±${band}% band spans ${f(aim - delta)} to ${f(aim + delta)} ${units}. ${inside.length ? inside.join(", ") + (inside.length === 1 ? " is" : " are") : "No curve is"} inside now. ` + (i ? "Use the final entry into the band. In LTspice, confirm R in the step information." : "Use the 20 Ω curve. Subtract 1 V from each upper peak before comparing their heights.")
              );
            }
          });
          choice(
            controls,
            "Tolerance",
            ["±2%", "±5%"],
            (k) => {
              if (band === [2, 5][k]) return;
              band = k ? 5 : 2;
              display();
              controls.querySelectorAll(".walk-choice button")[k].focus({ preventScroll: true });
            },
            band === 2 ? 0 : 1
          );
        }
        display();
      }
    );
  }
  function aladdin() {
    question.textContent = "Compare one roof or wall change at a time. Which annual total would you expect to move? Use the yearly results from your own design to test your prediction.";
    const result = element("div", "energy-form", controls);
    const inputs = ["Before", "After"].map((text) => {
      const label2 = element("label", "", result, text + " · net kWh");
      const input = element("input", "", label2);
      input.type = "number";
      input.step = "any";
      input.placeholder = "Annual net";
      input.oninput = report;
      return input;
    });
    btn(result, "Clear", () => {
      for (const box of inputs) box.value = "";
      report();
    });
    let design = 0;
    function report() {
      const [a, b] = inputs.map((e) => e.valueAsNumber);
      if (!Number.isFinite(a) || !Number.isFinite(b)) {
        answer.innerHTML = "<strong>" + [
          "Base house · Save this run first",
          "More panels · Keep the walls fixed",
          "More insulation · Keep the array fixed"
        ][design] + "</strong><p>" + [
          "Record one complete year. Use the same location, weather and settings in both runs.",
          "Check annual solar production. Did the increase move annual net use closer to zero?",
          "Check annual heating and AC totals. What does the yearly analysis say about the effect of your wall change?"
        ][design] + "</p>";
      } else {
        const difference = Math.abs(a) - Math.abs(b);
        answer.innerHTML = `<strong>Net change ${sign(b - a)} kWh · ${difference > 0 ? "Closer to zero" : difference < 0 ? "Farther from zero" : "Same distance from zero"}</strong>
    <p>Distance from zero changed from ${f(Math.abs(a))} to ${f(Math.abs(b))} kWh. ${a * b < 0 ? "The sign changed, so the design crossed net zero. " : ""}Compare the simulation totals to explain the change.</p>`;
      }
    }
    function show(i) {
      design = i;
      let fig = rect(0, 0, 490, 250, "#e5f3f4", 14) + dot(404, 45, 22, "#e9b14e") + rect(0, 206, 490, 50, "#93c6a4", 0) + rect(86, 99, 314, 110, "#fff5dd", 0) + rect(86, 105, i === 2 ? 30 : 10, 105, "#d98d45", 0) + rect(i === 2 ? 370 : 390, 105, i === 2 ? 30 : 10, 105, "#d98d45", 0) + rect(211, 127, 61, 82, ink, 0) + rect(136, 127, 47, 48, "#548ea3", 0) + rect(301, 127, 47, 48, "#548ea3", 0) + '<path d="M52 105L99 26H386L433 105Z" fill="#405667"/>';
      for (let x = 0; x < (i === 1 ? 6 : 3); x++)
        fig += rect(113 + x * 44, 37, 40, 59, "#194f87", 2, 'stroke="#95d1ee"') + line(`M${133 + x * 44} 38v58m-20 -29h40`, "#99ceeb", 1);
      fig += label(244, 237, ["Base design", "More roof area covered", "Thicker wall insulation"][i], ink, 18);
      panel.circuitState = { design: i };
      panel.refreshModel?.();
      stage.innerHTML = svg(490, 256, "Illustrative house. Change only the roof panels or wall insulation.", fig);
      report();
    }
    choice(options, "Illustrative change", ["Base house", "More solar", "More insulation"], show);
    show(0);
  }
  var labs = [
    meterLab,
    branchLab,
    branchLab,
    supernode,
    mesh,
    branchLab,
    branchLab,
    gainLab,
    twoInputs,
    () => transientLab(true),
    () => transientLab(false),
    review,
    parallelLab,
    seriesLab,
    damping,
    aladdin
  ];
  labs[week - 1]();
  if ([10, 11, 12, 13, 14, 15].includes(week)) {
    const hint = element(
      "p",
      "lab-approx",
      header,
      "Tap a trace or drag the time cursor. The model treats the 1 µs edges as ideal steps. LTspice uses finite ramps."
    );
    if (week === 12) hint.textContent = "Drag the cursor on either plot or use a preset.";
  }
  if (location.hash === "#lab-visual") requestAnimationFrame(() => panel.scrollIntoView());
})();
