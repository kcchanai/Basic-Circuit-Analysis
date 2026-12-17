// Interactive companions to the printed worked examples. All values are local.
(() => {
  "use strict";
  const article = document.querySelector("article.prose");
  const preview = document.getElementById("walk-preview");
  if (!article && !preview) return;

  // The drawing and the model receive the same calculated quantities. Preserve
  // the latest values even when the WebGL scene has not yet entered the viewport.
  function modelState(panel, state) {
    panel.circuitState = state;
    panel.refreshModel?.();
  }
  function series(t) {
    const v = Math.exp(-0.12 * t) * (4 * Math.cos(0.16 * t) + 3 * Math.sin(0.16 * t));
    const i = -0.1 * Math.exp(-0.12 * t) * Math.sin(0.16 * t);
    const eC = 0.05 * v * v,
      eL = 125 * i * i;
    return { v, i, eC, eL, heat: Math.max(0, 0.8 - eC - eL) };
  }
  const firstZero = (1000 * (Math.PI - Math.atan(4 / 3))) / 160;

  const ink = "#173842",
    teal = "#016d69",
    copper = "#aa4818",
    blue = "#295ba1";
  const gray = "#516b74",
    grid = "#cddedd";
  const round = (x, n = 2) => (Math.abs(x) < 0.5 * 10 ** -n ? 0 : x).toFixed(n).replace("-", "−");
  const svg = (width, height, description, content) =>
    `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${description}" xmlns="http://www.w3.org/2000/svg">${content}</svg>`;
  const line = (d, color = ink, width = 3, extra = "") =>
    `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const dot = (x, y, r = 5, fill = ink, stroke = fill) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="2"/>`;
  const label = (x, y, text, color = ink, size = 20, anchor = "middle") =>
    `<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="${size}" fill="${color}" font-weight="650">${text}</text>`;
  const box = (x, y, w, h, fill, border = fill) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="9" fill="${fill}" stroke="${border}" stroke-width="1.5"/>`;
  function arrow(x, y, endX, endY, color = teal, weight = 3) {
    const angle = (Math.atan2(endY - y, endX - x) * 180) / Math.PI;
    const length = Math.hypot(endX - x, endY - y);
    return `<g transform="translate(${x} ${y}) rotate(${angle})">
      ${line(`M0 0H${length - 7}`, color, weight)}
      <path d="M${length} 0l-12 -6v12Z" fill="${color}"/></g>`;
  }
  function resistor(x, y, endX, endY, color = ink) {
    const angle = endX === x ? 90 : 0;
    const length = endX - x + endY - y;
    return `<g transform="translate(${x} ${y}) rotate(${angle})">
      ${line(`M0 0H${length / 2 - 30}l5 -9 10 18 10 -18 10 18 10 -18 10 18 5 -9H${length}`, color, color === ink ? 3 : 4)}
      </g>`;
  }
  function source(x, top, bottom, type = "voltage", color = ink) {
    const y = (top + bottom) / 2;
    const symbol =
      type === "voltage"
        ? line(`M${x - 6} ${y - 9}h12m-6 -6v12M${x - 6} ${y + 10}h12`, color, 2.5)
        : arrow(x, y + 15, x, y - 15, color);
    return line(`M${x} ${top}V${bottom}`, color) + dot(x, y, 24, "white", color) + symbol;
  }
  const ground = (x, y) => line(`M${x} ${y}v12m-14 0h28m-23 6h18m-13 6h8`, ink, 2.5);
  const focus = (x, y) => dot(x, y, 14, "#ffe9cf", copper);
  const dashed = 'stroke-dasharray="6 6"';
  const button = (action, text) => `<button type="button" data-action="${action}">${text}</button>`;

  if (preview) {
    const get = (name) => preview.querySelector(".walk-" + name);
    timeline(
      { panel: preview, stage: get("stage"), controls: get("tools"), answer: get("answer") },
      40,
      [
        ["Start", 0],
        ["First zero", firstZero],
        ["End", 40],
      ],
      (t) => {
        const state = series(t);
        return {
          image: "",
          state,
          description: "Capacitor " + round(state.v) + " V · Current " + round(1000 * state.i) + " mA",
        };
      },
    );
    return;
  }

  // Insert after the example's introduction. Its complete static solution remains
  // in the chapter, including in a browser with scripts disabled and in print.
  function mount(heading, id, title, link, task, setup) {
    const headingElement = document.getElementById(heading);
    if (!headingElement) return;
    const anchor = headingElement.nextElementSibling;
    const target = anchor.matches("p") && !anchor.querySelector("img") ? anchor : headingElement;
    const panel = document.createElement("section");
    panel.className = "walk";
    panel.id = "walk-" + id;
    panel.setAttribute("aria-labelledby", panel.id + "-title");
    panel.innerHTML = `<header><strong id="${panel.id}-title">${title}</strong><p>${task}</p></header>
      <div class="walk-stage"></div><div class="walk-tools"></div>
      <div class="walk-answer" aria-live="polite" aria-atomic="true"></div>`;
    target.after(panel);
    const stage = panel.querySelector(".walk-stage");
    const controls = panel.querySelector(".walk-tools");
    const answer = panel.querySelector(".walk-answer");
    setup({ stage, controls, answer, panel });
    let nav = document.querySelector(".walk-links");
    if (!nav) {
      nav = document.createElement("nav");
      nav.className = "walk-links";
      nav.setAttribute("aria-label", "Interactive figures");
      nav.innerHTML = "<strong>Interactive figures</strong>";
      document.querySelector(".reader-tools").after(nav);
    }
    const jump = document.createElement("a");
    jump.href = "#" + panel.id;
    jump.textContent = link;
    nav.append(jump);
  }

  function walkthrough({ stage, controls, answer, panel }, steps, drawing, state = step => ({ step })) {
    controls.innerHTML =
      button("back", "← Back") +
      `<span class="walk-count"></span>` +
      button("next", "Next →") +
      button("play", "Play");
    const [back, next, play] = controls.querySelectorAll("button");
    const count = controls.querySelector(".walk-count");
    let index = 0;
    let timer;
    function pause() {
      clearInterval(timer);
      timer = undefined;
      play.textContent = "Play";
    }
    function show(step) {
      index = step;
      const last = index === steps.length - 1;
      const [heading, equation, explanation] = steps[index];
      stage.innerHTML = drawing(index);
      modelState(panel, state(index));
      count.textContent = `${index + 1} of ${steps.length}`;
      back.disabled = index === 0;
      next.textContent = last ? "Restart" : "Next →";
      if (last) pause();
      answer.innerHTML = `<strong>${heading}</strong><div class="walk-equation">${equation}</div><p>${explanation}</p>`;
    }
    panel.showStep = (i) => {
      pause();
      show(i);
    };
    back.onclick = () => {
      pause();
      show(index - 1);
    };
    next.onclick = () => {
      pause();
      show((index + 1) % steps.length);
    };
    play.onclick = () => {
      if (timer) return pause();
      if (index === steps.length - 1) show(0);
      play.textContent = "Pause";
      timer = setInterval(() => show(index + 1), 6000);
    };
    pauseOffscreen(panel, pause);
    show(0);
  }
  function pauseOffscreen(panel, pause) {
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) pause();
      }).observe(panel);
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) pause();
    });
  }

  // The same node positions, values and reference directions in both solutions.
  function twoMesh(mode, step) {
    const nodal = mode === "nodes";
    const left = !nodal && (step === 2 || step === 3 || step === 4);
    const right = !nodal && (step === 5 || step === 6);
    const atA = nodal && (step === 2 || step === 3);
    const atB = nodal && step === 4;
    const solved = step === (nodal ? 6 : 8);
    const shared = (!nodal && [1, 4, 5, 8].includes(step)) || atA;
    const branch = (active) => (active ? copper : ink);
    let drawing = "";
    if (!nodal) {
      drawing += box(91, 80, 191, 148, right ? "#f4f6f7" : "#e1f3ef");
      drawing += box(318, 80, 191, 148, left ? "#f4f6f7" : "#e7effb");
    }
    if (nodal && step === 0) drawing += line("M70 244H530", "#9fe2d4", 16);
    if (atA || (nodal && step === 1)) drawing += focus(300, 60);
    if (atB || (nodal && step === 1)) drawing += focus(530, 60);
    drawing +=
      source(70, 60, 244, "voltage", branch(!nodal && step === 2)) +
      label(22, 159, "12 V", ink, 18) +
      resistor(70, 60, 300, 60, branch(atA || (!nodal && step === 3))) +
      resistor(300, 60, 530, 60, branch(atA || atB || (!nodal && step === 6))) +
      resistor(300, 60, 300, 244, branch(shared)) +
      resistor(530, 60, 530, 244, branch(atB || (!nodal && step === 6))) +
      line("M70 244H530") +
      ground(300, 244) +
      label(185, 43, "2 kΩ") +
      label(415, 43, "2 kΩ") +
      label(nodal ? 328 : 341, 159, "4 kΩ", ink, 18, "start") +
      label(550, 159, "2 kΩ", ink, 18, "start") +
      dot(70, 60) +
      dot(300, 60) +
      dot(530, 60) +
      dot(300, 244) +
      label(70, 37, "S") +
      label(300, 32, solved ? "A · 6 V" : "A", teal) +
      label(530, 32, solved ? "B · 3 V" : "B", blue) +
      label(334, 266, "0");
    if (nodal && step >= 2) {
      drawing +=
        arrow(133, 95, 242, 95, teal) +
        label(181, 122, solved ? "3 mA" : "i₁", teal) +
        arrow(365, 95, 472, 95, blue) +
        label(414, 122, solved ? "1.5 mA" : "i₃", blue) +
        arrow(269, 120, 269, 204, teal) +
        label(253, 170, solved ? "1.5 mA" : "i₂", teal, 19, "end") +
        arrow(499, 120, 499, 204, blue) +
        label(482, 170, solved ? "1.5 mA" : "i₄", blue, 19, "end");
    }
    if (!nodal) {
      drawing +=
        label(127, 43, "+", copper, 22) +
        label(244, 43, "−", copper, 22) +
        label(359, 43, "+", copper, 22) +
        label(474, 43, "−", copper, 22) +
        label(551, 115, "+", copper, 22) +
        label(551, 205, "−", copper, 22);
      drawing +=
        line("M150 185 A46 46 0 1 1 220 185", teal, 3.5) +
        arrow(232, 163, 218, 187, teal) +
        label(185, 161, "I₁", teal, 24) +
        line("M400 185 A46 46 0 1 1 470 185", blue, 3.5) +
        arrow(482, 163, 468, 187, blue) +
        label(435, 161, "I₂", blue, 24);
      if (step > 0)
        drawing +=
          arrow(272, 110, 272, 197, teal) +
          arrow(322, 200, 322, 110, blue) +
          label(288, 112, "+", copper, 22) +
          label(288, 207, "−", copper, 22);
      if (left || right) {
        const trace = left ? "M103 229V77H255V229H103" : "M334 229V77H514V229H334";
        drawing += line(trace, left ? teal : blue, 6, 'class="walk-trace" pathLength="100"');
      }
    }
    return svg(
      600,
      283,
      "12 V supply at S. Two 2 kΩ top resistors meet at A. A returns through 4 kΩ and B through 2 kΩ to the same bottom wire.",
      drawing,
    );
  }

  mount(
    "node-voltage-method",
    "nodes",
    "Build the two KCL equations",
    "Node voltages",
    "Start with the return wire. At each node, predict the sign of the next branch before advancing.",
    (ui) =>
      walkthrough(
        ui,
        [
          [
            "Choose the reference",
            "V₀ = 0 V  ·  Vₛ = +12 V",
            "Trace the highlighted wire to all three lower terminals. With the black probe anywhere on this wire, the red probe at S reads +12 V.",
          ],
          [
            "Mark the unknowns",
            "Two unknowns  ·  V<sub>A</sub> and V<sub>B</sub>",
            "A is an essential node. Keep B as well because the sensor voltage is the quantity we want. Write one independent equation at each.",
          ],
          [
            "Read the arrows at A",
            "+i₁ − i₂ − i₃ = 0",
            "Only i₁ enters A. Both other arrows leave. For each resistor, read the arrow’s tail voltage minus its head voltage, then divide by its resistance.",
          ],
          [
            "Substitute the three currents",
            "(12 − V<sub>A</sub>)/2 − V<sub>A</sub>/4 − (V<sub>A</sub> − V<sub>B</sub>)/2 = 0",
            "Volts divided by kilohms give milliamperes. Keep the last numerator together. The minus sign applies to that entire current.",
          ],
          [
            "Move to B",
            "+(V<sub>A</sub> − V<sub>B</sub>)/2 − V<sub>B</sub>/2 = 0",
            "Follow i₃ from A. It enters B, so the very same expression now has a plus sign. The only way out is i₄.",
          ],
          [
            "Use the simpler equation first",
            "V<sub>A</sub> = 2V<sub>B</sub>  →  24 − 5(2V<sub>B</sub>) + 2V<sub>B</sub> = 0",
            "Multiply the B equation by 2 and solve for the voltage at A. Multiply the A equation by 4 and substitute. This leaves 24 − 8V<sub>B</sub> = 0.",
          ],
          [
            "Check both junctions",
            "A → +3 − 1.5 − 1.5 = 0<br>B → +1.5 − 1.5 = 0",
            "B reads 3 V, so A reads 6 V. Put those voltages back into the four original currents. Each sum in mA balances independently.",
          ],
        ],
        (step) => twoMesh("nodes", step),
      ),
  );

  mount(
    "mesh-current-method",
    "meshes",
    "Walk both meshes clockwise",
    "Mesh currents",
    "Watch where the two walks cross the middle resistor. Predict its sign on the second walk.",
    (ui) =>
      walkthrough(
        ui,
        [
          [
            "Find the two windows",
            "Left 0 → S → A → 0   ·   Right 0 → A → B → 0",
            "Assign clockwise I₁ on the left and clockwise I₂ on the right. The outer loop surrounds both windows, so it supplies no third independent equation.",
          ],
          [
            "Choose downward through the shared branch",
            "i₂ = I₁ − I₂   ·   v₂ = 4(I₁ − I₂)",
            "I₁ goes down there. I₂ goes up. Mark + at A for the downward reference. Use mA and kΩ to get V.",
          ],
          [
            "Left walk, from 0 up to S",
            "Source drop = −12 V",
            "Enter the source at − and leave at +. That is a rise, so the first term in a sum of drops is negative.",
          ],
          [
            "Continue from S to A",
            "Top left drop = +2I₁",
            "Only the left mesh crosses this resistor. Walking with its reference current gives a positive resistor term.",
          ],
          [
            "Close the left loop through A to 0",
            "−12 + 2I₁ + 4(I₁ − I₂) = 0",
            "The last crossing is downward, from + to −. Copy the full shared drop with a plus sign.",
          ],
          [
            "Start the right walk from 0 up to A",
            "Shared drop = −4(I₁ − I₂)",
            "The polarity marks stay fixed. The walk reverses, so the shared voltage enters with a minus sign. Keep the subtraction inside the parentheses in its original order.",
          ],
          [
            "Finish through A to B to 0",
            "−4(I₁ − I₂) + 2I₂ + 2I₂ = 0",
            "Both 2 kΩ resistors carry I₂. Add one drop for each. You now have two independent equations for the two mesh currents.",
          ],
          [
            "Solve the pair",
            "I₁ = 2I₂   →   −12 + 6(2I₂) − 4I₂ = 0",
            "Collect the right loop terms to get −4I₁ + 8I₂ = 0. Substitute into the left loop. The result gives I₂ = 1.5 mA and I₁ = 3 mA.",
          ],
          [
            "Check the physical branch",
            "i₂ = 3 − 1.5 = 1.5 mA downward",
            "The middle drop is +6 V downward. The left sum in volts is −12 + 6 + 6 = 0. The right sum is −6 + 3 + 3 = 0. The sensor at B reads 3 V.",
          ],
        ],
        (step) => twoMesh("meshes", step),
      ),
  );

  // P and 0 stay fixed while the source network or its external load changes.
  function biasCircuit(form, load, highlight = "") {
    const original = form === "original" || form === "off";
    const series = original || form === "thevenin";
    const separate = original || form === "parallel";
    const currentForm = form === "parallel" || form === "norton";
    const pair = highlight === "pair" ? copper : ink;
    const combined = highlight === "combine" ? copper : ink;
    const feedColor = highlight === "feed" ? copper : pair;
    const y1 = 58,
      y2 = 222;
    let circuit =
      box(12, 12, 355, 256, "#edf6f4", "#b9d6d2") +
      line("M68 222H421") +
      line("M305 58H421") +
      label(399, 38, "P", teal, 22) +
      label(399, 252, "0", teal, 22);
    let description = "";
    if (series) {
      circuit +=
        resistor(68, y1, 305, y1, feedColor) +
        label(185, 42, original ? "3 kΩ" : "2 kΩ", feedColor) +
        label(68, 41, form === "off" ? "S = 0" : "S", ink, 18);
      if (form === "off") {
        circuit += line("M68 58V222", teal, 5) + label(88, 143, "0 V wire", teal, 18, "start");
        description = "The zeroed source is a wire. Both resistors now connect P to 0.";
      } else {
        circuit +=
          source(68, y1, y2, "voltage", pair) + label(105, 148, original ? "9 V" : "6 V", pair, 21, "start");
        description = original
          ? "9 V feeds P through 3 kΩ, with a fixed 6 kΩ return."
          : "6 V in series with 2 kΩ.";
      }
    }
    if (currentForm) {
      circuit +=
        source(68, y1, y2, "current", pair) +
        line("M68 58H305") +
        label(80, 198, "3 mA", pair, 18, "start") +
        resistor(184, y1, 184, y2, highlight === "pair" ? copper : combined) +
        dot(184, y1) +
        dot(184, y2) +
        label(168, 147, separate ? "3 kΩ" : "2 kΩ", combined, 19, "end");
      description = "3 mA directed up toward P in parallel with " + (separate ? "3 kΩ and 6 kΩ." : "2 kΩ.");
    }
    if (separate) {
      circuit +=
        resistor(305, y1, 305, y2, combined) +
        dot(305, y1) +
        dot(305, y2) +
        label(282, 148, "6 kΩ", combined, 20, "end");
    }
    if (highlight === "pair") {
      circuit += line("M31 23H222V253H31Z", copper, 2, dashed);
    }
    if (highlight === "combine") {
      circuit += line("M113 29H336V250H113Z", copper, 2, dashed);
    }
    if (load === "open") {
      circuit +=
        label(456, 105, "+", teal, 25) +
        label(456, 191, "−", teal, 25) +
        label(479, 149, "Open", teal) +
        label(494, 72, "i = 0", gray, 18);
      description += " The port is open.";
    } else {
      circuit +=
        line("M421 58H505M421 222H505", teal) + arrow(441, 35, 499, 35, teal) + label(465, 24, "i", teal, 18);
      if (load === "short") {
        circuit +=
          line("M505 58V222", teal, 5) +
          arrow(505, 95, 505, 167, teal, 4) +
          label(486, 146, "0 V", teal, 20, "end");
        description += " An external wire shorts P to 0.";
      } else {
        circuit +=
          resistor(505, y1, 505, y2, teal) +
          label(485, 148, load, teal, 20, "end") +
          label(534, 102, "+", teal, 23) +
          label(534, 192, "−", teal, 23);
        description += " The external load is " + load + ".";
      }
    }
    circuit += dot(421, y1, 6, "white", teal) + dot(421, y2, 6, "white", teal);
    return svg(560, 280, description, circuit);
  }

  mount(
    "worked-example--transform-the-source-in-a-bias-supply",
    "transform",
    "Redraw one source pair at a time",
    "Source transformations",
    "Start with 4 kΩ for the worked example. Select 2 kΩ for the Thévenin video. Hold the sensor fixed while you change the supply.",
    (ui) => {
      const frames = [
        ["original", "pair"],
        ["parallel", "pair"],
        ["parallel", "combine"],
        ["norton", "pair"],
        ["thevenin", "pair"],
        ["original", "feed"],
      ];
      const loads = [4, 2, 1];
      let load = loads[0];
      // Recompute all three checks whenever the external sensor changes.
      function checks() {
        const i = 6 / (2 + load);
        const v = i * load;
        return [
          [
            "Check the parallel form",
            `At P in mA, +3 − ${v}/2 − ${v}/${load} = 0`,
            `The 3 mA source feeds two paths. At ${v} V, the internal 2 kΩ resistor carries ${v / 2} mA and the ${load} kΩ sensor carries ${i} mA.`,
          ],
          [
            "Transform back to a voltage source",
            "3 mA × 2 kΩ = 6 V",
            `Point the positive terminal toward P. The series loop carries 6 / (2 + ${load}) = ${i} mA. The sensor drop is ${i} × ${load} = ${v} V.`,
          ],
          [
            `Check the original circuit at ${v} V`,
            `At P in mA, +(9 − ${v})/3 − ${v}/6 − ${v}/${load} = 0`,
            `The feed supplies (9 − ${v})/3 mA. Subtract the ${v}/6 mA that returns through the permanent branch. The sensor still gets ${i} mA at ${v} V.`,
          ],
        ];
      }
      const steps = [
        [
          "Find a true series pair",
          "9 V in series with 3 kΩ",
          "Only two elements touch S. The same current must pass through both. Leave the permanent 6 kΩ branch and the sensor connected.",
        ],
        [
          "Exchange voltage for current",
          "9 V / 3 kΩ = 3 mA",
          "The resistor keeps its value and now spans P and 0. Point the new source up toward P. With the port open, that arrow must make P positive.",
        ],
        [
          "Trace both ends of each resistor",
          "3 kΩ ∥ 6 kΩ = (3 × 6)/(3 + 6) kΩ = 2 kΩ",
          "All three resistors run from P to 0. Combine only the two inside the shaded supply so the sensor can still be unplugged.",
        ],
        ...checks(),
      ];
      walkthrough(
        ui,
        steps,
        (step) => biasCircuit(frames[step][0], load + " kΩ", frames[step][1]),
        (step) => ({ step, form: frames[step][0], load }),
      );
      choices(ui.controls, "Sensor resistance", loads.map(r => r + " kΩ"), 0, (index) => {
        load = loads[index];
        steps.splice(3, 3, ...checks());
        ui.panel.showStep(ui.panel.circuitState.step);
      });
      const label = document.createElement("strong");
      label.textContent = "Sensor";
      ui.controls.querySelector(".walk-choice").prepend(label);
    },
  );

  mount(
    "thévenin-equivalent",
    "thevenin",
    "Find what the sensor sees",
    "Thévenin equivalent",
    "Watch the connection at P and 0. Before each change, ask what is forced to zero.",
    (ui) => {
      const frames = [
        ["original", "2 kΩ"],
        ["original", "open"],
        ["original", "short"],
        ["off", "open"],
        ["thevenin", "open"],
        ["thevenin", "2 kΩ"],
        ["norton", "2 kΩ"],
      ];
      walkthrough(
        ui,
        [
          [
            "Separate the sensor from the supply",
            "v = V<sub>P</sub> − V₀   ·   i leaves P through the load",
            "The supply includes the permanent 6 kΩ return. Imagine unplugging just the sensor. Would the 9 V source still drive any current?",
          ],
          [
            "Open the port with the source active",
            "V<sub>oc</sub> = 9 × 6/(3 + 6) = 6 V",
            "Load current is zero. The internal 3 kΩ and 6 kΩ path still carries 1 mA. Read the voltage across 6 kΩ. That is the Thévenin voltage.",
          ],
          [
            "Short the port in the circuit model",
            "At P in mA, +(9 − 0)/3 − 0/6 − I<sub>sc</sub> = 0",
            "The wire forces P to 0 V. All 3 mA from the feed now goes down the wire. Divide 6 V by 3 mA to get 2 kΩ. Use the short only in this analysis or simulation.",
          ],
          [
            "Check the resistance independently",
            "R<sub>Th</sub> = 3 kΩ ∥ 6 kΩ = 2 kΩ",
            "Remove the external wire first. Now set the independent 9 V source to zero. Its wire joins S to 0, so both resistors connect directly across P and 0.",
          ],
          [
            "Build the active equivalent",
            "V<sub>Th</sub> = 6 V   ·   R<sub>Th</sub> = 2 kΩ",
            "Put the resistance in series with the open-circuit voltage source. With nothing attached, zero current produces zero resistor drop. P reads +6 V.",
          ],
          [
            "Reconnect the same load",
            "−6 + 2i + 2i = 0   →   i = 1.5 mA",
            "Walk clockwise from 0. The two positive drops are 3 V each. A voltmeter across the sensor reads +3 V, half the open-circuit reading.",
          ],
          [
            "Compare with Norton",
            "At P in mA, +3 − 3/2 − 3/2 = 0",
            "The internal source points up. The external load current still goes down. The same sensor draws 1.5 mA at 3 V in all three active circuits.",
          ],
        ],
        (step) => biasCircuit(...frames[step]),
        (step) => {
          const [form, port] = frames[step];
          return { step, form, load: port === "open" ? Infinity : port === "short" ? 0 : 2 };
        },
      );
    },
  );

  // Switch between equivalent circuits while retaining the chosen load.
  function choices(parent, name, values, selected, change) {
    const group = document.createElement("div");
    group.className = "walk-choice";
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", name);
    values.forEach((value, index) => {
      const option = document.createElement("button");
      option.type = "button";
      option.textContent = value;
      option.setAttribute("aria-pressed", index === selected);
      option.onclick = () => {
        for (const el of group.children) el.setAttribute("aria-pressed", el === option);
        change(index);
      };
      group.append(option);
    });
    parent.append(group);
  }

  mount(
    "reconnect-a-load-to-check-both-equivalents",
    "load",
    "Swap the supply behind the port",
    "Compare loads",
    "Choose a load, then switch models. Compare the supply current with what the sensor draws.",
    ({ stage, controls, answer }) => {
      const forms = ["original", "thevenin", "norton"];
      const loads = [1, 2, 4, 10, Infinity];
      let model = 0,
        load = 2;
      function update() {
        // Work from each circuit's own equations, including an open load.
        const shunt = 1 / (1 / 6 + 1 / load);
        const v = [(9 * shunt) / (3 + shunt), 6 / (1 + 2 / load), 3 / (1 / 2 + 1 / load)][model];
        const current = v / load;
        modelState(stage.closest(".walk"), { model, load, v, current });
        const feed = [(9 - v) / 3, current, 3][model];
        stage.innerHTML = biasCircuit(forms[model], load === Infinity ? "open" : load + " kΩ");
        answer.innerHTML = `<strong>Port voltage ${round(v, 3)} V · Load current ${round(current, 3)} mA</strong>
          <p>The source supplies ${round(feed, 3)} mA. ${
            [
              "The permanent 6 kΩ branch takes " + round(v / 6, 3) + " mA.",
              "The series resistor carries exactly the load current.",
              "The internal 2 kΩ branch takes " + round(v / 2, 3) + " mA.",
            ][model]
          }</p>`;
      }
      choices(controls, "Supply model", ["Original", "Thévenin", "Norton"], 0, (i) => {
        model = i;
        update();
      });
      choices(controls, "Sensor load", ["1 kΩ", "2 kΩ", "4 kΩ", "10 kΩ", "Open"], 1, (i) => {
        load = loads[i];
        update();
      });
      update();
    },
  );

  mount(
    "four-reference-choices-for-absorbed-power",
    "signs",
    "Reverse one reference at a time",
    "Power signs",
    "A stays 6 V above B. The device carries 2 mA from B to A. Predict which signs change when you swap a reference.",
    ({ stage, controls, answer }) => {
      let plusAtA = true,
        towardB = true;
      function update() {
        const v = plusAtA ? "+6" : "−6",
          i = towardB ? "−2" : "+2";
        modelState(stage.closest(".walk"), { plusAtA, towardB });
        const passive = plusAtA === towardB;
        const sign = passive ? "" : "−";
        stage.innerHTML = svg(
          520,
          208,
          "Reference arrow " + (towardB ? "A to B" : "B to A") + ", plus at " + (plusAtA ? "A." : "B."),
          line("M50 105H470") +
            box(163, 60, 194, 90, "#edf6f4", ink) +
            dot(50, 105) +
            dot(470, 105) +
            label(50, 85, "A") +
            label(470, 85, "B") +
            label(192, 113, plusAtA ? "+" : "−", copper, 28) +
            label(328, 113, plusAtA ? "−" : "+", copper, 28) +
            label(260, 113, v + " V", copper, 22) +
            arrow(towardB ? 62 : 149, 80, towardB ? 149 : 62, 80, blue) +
            label(260, 38, "Reference current   " + i + " mA", blue) +
            arrow(440, 180, 351, 180, teal) +
            label(325, 187, "Actual current   2 mA", teal, 19, "end"),
        );
        answer.innerHTML = `<strong>The reference arrow enters ${passive ? "+" : "−"}</strong>
          <div class="walk-equation">p<sub>abs</sub> = ${sign}vi = ${sign}(${v})(${i}) = −12 mW</div>
          <p>The physical current enters the lower-potential terminal at B. The device delivers 12 mW for every probe choice.</p>`;
      }
      choices(controls, "Positive voltage probe", ["+ at A", "+ at B"], 0, (n) => {
        plusAtA = n === 0;
        update();
      });
      choices(controls, "Current reference", ["A → B", "B → A"], 0, (n) => {
        towardB = n === 0;
        update();
      });
      update();
    },
  );

  mount(
    "worked-example--voltage-lost-in-a-cable",
    "loop",
    "Walk from ground back to ground",
    "KVL loop",
    "Follow the clockwise walk. Before each crossing, name the terminal you enter.",
    (ui) =>
      walkthrough(
        ui,
        [
          [
            "Pick a direction",
            "0 → S → X → 0",
            "Walk with the clockwise current reference. Give each resistor a + where i enters. The source has its polarity marked already.",
          ],
          [
            "Cross the source",
            "0 V − 12 V = −12 V",
            "Going up through the source raises the potential. Record a negative drop. The next wire takes you to the lead at S.",
          ],
          [
            "Cross the cable",
            "V<sub>S</sub> − V<sub>X</sub> = +20i",
            "You enter the 20 Ω lead on its + side. It takes some of the available 12 V, so expect the sensor voltage to be smaller.",
          ],
          [
            "Cross the sensor",
            "−12 + 20i + 100i = 0",
            "Enter the sensor at X and return to ground. Both resistors carry the same current. Combine their terms to get −12 + 120i = 0, so i = 0.100 A.",
          ],
          [
            "Read the meter at X",
            "−12 + 2 + 10 = 0",
            "Start at 12 V and subtract the 2 V cable drop. The sensor reads 10 V. Its full drop brings you back to 0 V.",
          ],
        ],
        (step) => {
          const path = ["", "M99 215V60", "M99 60H411", "M411 60V215H99", "M99 215V60H411V215H99"][step];
          return svg(
            490,
            257,
            "Clockwise path through a 12 V source, a 20 Ω lead and a 100 Ω sensor.",
            source(60, 45, 230, "voltage", step === 1 ? copper : ink) +
              resistor(60, 45, 430, 45, step === 2 ? copper : ink) +
              resistor(430, 45, 430, 230, step === 3 ? copper : ink) +
              line("M430 230H60") +
              label(141, 145, "12 V") +
              label(245, 27, "20 Ω") +
              label(357, 145, "100 Ω") +
              label(60, 28, "S") +
              label(430, 28, step === 4 ? "X · 10 V" : "X") +
              dot(60, 45) +
              dot(430, 45) +
              dot(60, 230) +
              label(38, 239, "0") +
              label(193, 34, "+", copper) +
              label(297, 34, "−", copper) +
              label(454, 97, "+", copper) +
              label(454, 190, "−", copper) +
              arrow(179, 94, 302, 94) +
              label(241, 121, step === 4 ? "0.100 A" : "i", teal) +
              (path ? line(path, copper, 4, 'class="walk-trace" pathLength="100"') : ""),
          );
        },
      ),
  );

  mount(
    "worked-circuit--a-sensor-input-becomes-a-third-branch",
    "divider",
    "Connect a sensor at X",
    "Divider loading",
    "Predict whether the midpoint rises or falls as you connect a smaller load resistance.",
    ({ stage, controls, answer }) => {
      const loads = [Infinity, 12, 9, 3, 2];
      function show(index) {
        const load = loads[index];
        const bottom = 1 / (1 / 6 + 1 / load);
        const v = (12 * bottom) / (6 + bottom);
        const feed = (12 - v) / 6,
          fixed = v / 6,
          sensor = v / load;
        // The diagram computes currents in mA. The 3D probe expects both resistor values in kΩ.
        modelState(stage.closest(".walk"), { load, v, feed: 6, fixed: 6, incoming: feed, permanent: fixed, sensor });
        stage.innerHTML = svg(
          530,
          239,
          "12 V through 6 kΩ to X, with a fixed 6 kΩ return and a switchable sensor from X to 0.",
          source(54, 52, 203) +
            label(90, 135, "12 V", ink, 19, "start") +
            resistor(54, 52, 252, 52) +
            label(153, 35, "6 kΩ") +
            line("M54 203H442M252 52H442") +
            resistor(252, 52, 252, 203) +
            label(233, 135, "6 kΩ", ink, 18, "end") +
            dot(252, 52) +
            dot(252, 203) +
            label(252, 31, "X") +
            label(252, 230, "0") +
            arrow(87, 79, 190, 79, blue) +
            label(356, 32, round(v, 2) + " V", teal, 21) +
            (index
              ? resistor(442, 52, 442, 203, teal) +
                label(461, 135, load + " kΩ", teal, 18, "start") +
                dot(442, 52) +
                dot(442, 203) +
                arrow(411, 90, 411, 169, teal)
              : dot(442, 52, 6, "white", teal) + dot(442, 203, 6, "white", teal) + label(442, 135, "Open", teal)) +
            arrow(286, 90, 286, 169, blue) +
            box(319, 201 - (135 * v) / 6, 49, (135 * v) / 6, "#a2dcd2", teal) +
            line("M319 66H368", gray, 2, dashed),
        );
        answer.innerHTML = `<strong>Lower equivalent ${round(bottom)} kΩ · Midpoint ${round(v)} V</strong>
          <div class="walk-equation">At X in mA, +${round(feed, 3)} − ${round(fixed, 3)} − ${round(sensor, 3)} = 0</div>
          <p>${index ? "The sensor shares both ends of the lower resistor. The upper resistor now drops " + round(12 - v) + " V." : "With the sensor disconnected, the upper and lower resistors carry the same 1 mA."} The unloaded level is 6 V.</p>`;
      }
      choices(controls, "Sensor load", ["Open", "12 kΩ", "9 kΩ", "3 kΩ", "2 kΩ"], 0, show);
      show(0);
    },
  );

  // Axes use the physical units of the corresponding example.
  function plot({ width, height, xMax, xMin = 0, yMin, yMax, xTicks, yTicks, fn, cursor, name, unit, reference }) {
    const x = (value) => 57 + ((width - 89) * (value - xMin)) / (xMax - xMin);
    const y = (value) => 26 + ((height - 68) * (yMax - value)) / (yMax - yMin);
    let content = "";
    for (const t of yTicks) {
      content +=
        line(`M${x(xMin)} ${y(t)}H${x(xMax)}`, t === 0 ? gray : grid, 1.5) +
        label(47, y(t) + 5, String(t).replace("-", "−"), gray, 16, "end");
    }
    for (const t of xTicks) {
      content +=
        line(`M${x(t)} ${y(yMin)}V${y(yMax)}`, grid, 1.2) +
        label(x(t), height - 17, String(t).replace("-", "−"), gray, 16);
    }
    function trace(f) {
      let path = "";
      for (let j = 0; j <= 200; j++) {
        const t = xMin + ((xMax - xMin) * j) / 200;
        path += `${j ? "L" : "M"}${x(t).toFixed(2)} ${y(f(t)).toFixed(2)}`;
      }
      return path;
    }
    content += label(57, 17, name, teal, 16, "start") + label(width - 30, 17, unit, gray, 15, "end");
    if (reference) content += line(trace(reference), blue, 2.5, dashed);
    content +=
      line(trace(fn), teal, 3.6) +
      line(`M${x(cursor)} ${y(yMin)}V${y(yMax)}`, copper, 2, dashed) +
      dot(x(cursor), y(fn(cursor)), 6, copper, "white");
    return svg(width, height, `${name} against ${unit}. The marker follows your selection.`, content);
  }

  mount(
    "read-an-op-amp-package-pinout",
    "pinout",
    "Find the feedback connection",
    "LM741 pinout",
    "Start with the notch at the top. Select each input, then find the two pins a voltage follower connects. Check how the same pins look from underneath.",
    ({ panel, stage, controls, answer }) => {
      const pins = [
        ["Offset null", "Leave pin 1 open in this follower. Pin 5 is its adjustment partner."],
        [
          "Inverting input N",
          "The minus sign describes the signal response. Follow the feedback wire here from pin 6.",
        ],
        ["Noninverting input P", "Apply the input signal here. A follower drives the output toward this voltage."],
        ["Negative supply", "Connect the lower power rail here. The inverting input is a separate lead at pin 2."],
        ["Offset null", "Pin 5 pairs with pin 1 for adjustment. Both are unused in this example."],
        ["Output O", "Pin 6 drives the load. Returning its voltage to pin 2 closes the negative feedback path."],
        ["Positive supply", "The upper rail powers the amplifier. The noninverting signal enters at pin 3."],
        ["No connection", "Leave pin 8 unconnected on this package."],
      ];
      let selected = 2,
        wire = false;
      function refresh() {
        const [title, text] = pins[selected - 1];
        let diagram =
          box(136, 28, 126, 190, ink) + label(199, 130, "LM741", "white", 19) + dot(199, 27, 12, "white");
        pins.forEach((_, i) => {
          const n = i + 1,
            x = n < 5 ? 93 : 305,
            y = 55 + 44 * (n < 5 ? n - 1 : 8 - n);
          diagram +=
            line("M" + x + " " + y + "H" + (n < 5 ? 136 : 262), gray, 9) +
            dot(x, y, 16, n === selected ? teal : "white", teal) +
            label(x, y + 6, n, n === selected ? "white" : teal, 17);
        });
        if (wire) diagram += line("M76 99H44V7H353V143H322", copper, 4);
        stage.innerHTML = svg(400, 240, "Top view of LM741. Pin " + selected + " is " + title + ".", diagram);
        controls
          .querySelectorAll(".walk-choice button")
          .forEach((button, i) => button.setAttribute("aria-pressed", i + 1 === selected));
        connect.setAttribute("aria-pressed", wire);
        connect.textContent = wire ? "Remove feedback wire" : "Connect 6 to 2";
        answer.innerHTML =
          "<strong>Pin " +
          selected +
          " · " +
          title +
          "</strong><p>" +
          text +
          "</p>" +
          (wire
            ? "<p>The wire joins O to N. With power applied and the output in range, the follower gives v<sub>o</sub> = v<sub>p</sub>.</p>"
            : "");
        modelState(panel, {
          selected,
          wire,
          select(n) {
            selected = n;
            refresh();
          },
        });
      }
      choices(
        controls,
        "LM741 pin",
        pins.map((_, i) => i + 1),
        1,
        (i) => {
          selected = i + 1;
          refresh();
        },
      );
      const connect = document.createElement("button");
      connect.type = "button";
      connect.onclick = () => {
        wire = !wire;
        refresh();
      };
      controls.append(connect);
      refresh();
    },
  );

  mount(
    "worked-example--when-the-virtual-ground-moves",
    "rails",
    "Find the clipping threshold",
    "Op amp clipping",
    "Move the input through +1.25 V. Watch the actual output separate from the dashed linear prediction.",
    ({ stage, controls, answer }) => {
      controls.innerHTML =
        '<label>Input <input type="range" min="-2" max="2" step="0.01" value="0.36" aria-label="Input in volts"></label>';
      const slider = controls.querySelector("input");
      function show() {
        const input = Number(slider.value),
          predicted = -4 * input;
        const output = Math.max(-5, Math.min(5, predicted));
        const vn = (4 * input + output) / 5;
        modelState(stage.closest(".walk"), { input, output, predicted, rail: 5 });
        stage.innerHTML = plot({
          width: 500,
          height: 256,
          xMin: -2,
          xMax: 2,
          yMin: -8,
          yMax: 8,
          xTicks: [-2, -1.25, 0, 1.25, 2],
          yTicks: [-5, 0, 5],
          name: "Output (V)",
          unit: "Input (V)",
          fn: (v) => Math.max(-5, Math.min(5, -4 * v)),
          reference: (v) => -4 * v,
          cursor: input,
        });
        answer.innerHTML = `<strong>Input ${round(input)} V · Output ${round(output)} V · N at ${round(vn, 3)} V</strong>
          <p>The linear prediction is −4 × (${round(input)}) = ${round(predicted)} V. ${
            Math.abs(predicted) > 5
              ? "The output has reached its " +
                (output < 0 ? "lower" : "upper") +
                " limit. Use the measured rail voltage in (4vᵢ + vₒ)/5 to locate N."
              : Math.abs(predicted) === 5
                ? "This is the boundary. A larger input magnitude drives the amplifier into saturation."
                : "Negative feedback holds N at the same potential as the grounded + input."
          }</p>`;
      }
      slider.oninput = show;
      const levels = [-1.8, 0.36, 1.25, 1.8];
      for (const level of levels) {
        const preset = document.createElement("button");
        preset.type = "button";
        preset.textContent = round(level) + " V";
        preset.onclick = () => {
          slider.value = level;
          show();
        };
        controls.append(preset);
      }
      show();
    },
  );

  // Advance on request only. A preset may select the left limit at a corner
  // without substituting a time slightly earlier than the physical switch.
  function timeline({ stage, controls, answer, panel }, end, stops, render, initial = 0) {
    controls.innerHTML =
      button("play", "Play") +
      `<label>Time <input type="range" min="0" max="${end}" step="any" aria-label="Elapsed time in milliseconds"></label>
       <span class="walk-time"></span><div class="walk-stops"></div>`;
    const play = controls.querySelector("button");
    const slider = controls.querySelector("input");
    const time = controls.querySelector(".walk-time");
    const presets = controls.querySelector(".walk-stops");
    let ms = initial,
      before = false,
      frame;
    function draw() {
      slider.value = ms;
      const t = round(ms, 2) + " ms" + (before ? "⁻" : "");
      time.textContent = t;
      slider.setAttribute("aria-valuetext", t + (before ? " just before switching" : ""));
      const { image, description, state } = render(ms, before);
      if (state) modelState(panel, state);
      stage.innerHTML = image;
      answer.innerHTML = description;
    }
    function pause() {
      cancelAnimationFrame(frame);
      frame = undefined;
      play.textContent = "Play";
      answer.setAttribute("aria-live", "polite");
    }
    function seek(value, leftLimit = false) {
      pause();
      ms = value;
      before = leftLimit;
      draw();
    }
    play.onclick = () => {
      if (frame) return pause();
      if (ms >= end) ms = 0;
      before = false;
      const start = performance.now() - (10000 * ms) / end;
      play.textContent = "Pause";
      answer.setAttribute("aria-live", "off");
      function tick(now) {
        ms = Math.min(end, Math.max(0, ((now - start) * end) / 10000));
        draw();
        if (ms < end) frame = requestAnimationFrame(tick);
        else pause();
      }
      frame = requestAnimationFrame(tick);
    };
    slider.oninput = () => seek(Number(slider.value));
    slider.onkeydown = (e) => {
      if (!["ArrowRight", "ArrowUp", "ArrowLeft", "ArrowDown"].includes(e.key)) return;
      e.preventDefault();
      const sign = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : -1;
      seek(Math.max(0, Math.min(end, ms + (sign * end) / 200)));
    };
    for (const [text, value, left] of stops) {
      const preset = document.createElement("button");
      preset.textContent = text;
      preset.type = "button";
      preset.onclick = () => seek(value, left);
      presets.append(preset);
    }
    pauseOffscreen(panel, pause);
    draw();
    return draw;
  }

  // Orthographic view of two rectangular conducting slabs. Rotate in the
  // horizontal plane, then tip the camera down to expose the top surfaces.
  function plates(v, charging, angle) {
    const yaw = (angle * Math.PI) / 180;
    const tilt = 0.325;
    function project(x, y, z) {
      const along = x * Math.cos(yaw) + z * Math.sin(yaw);
      const depth = z * Math.cos(yaw) - x * Math.sin(yaw);
      return [163 + along, 159 + depth * Math.sin(tilt) - y * Math.cos(tilt)];
    }
    const face = (vertices, fill) =>
      `<polygon points="${vertices.map((p) => project(...p).join(",")).join(" ")}" fill="${fill}" stroke="${ink}" stroke-linejoin="round" stroke-width="1.5"/>`;
    function plate(y, top, side) {
      const a = [-91, y, -52],
        b = [91, y, -52],
        c = [91, y, 52],
        d = [-91, y, 52];
      const below = ([x, y, z]) => [x, y - 9, z];
      return (
        face([a, b, c, d], top) + face([d, c, below(c), below(d)], side) + face([a, d, below(d), below(a)], side)
      );
    }
    let scene = line("M163 230V303", ink, 5) + plate(-59, "#d6e6f8", "#7096c4");
    // Fixed downward field direction for positive v; strength follows v/d.
    for (const x of [-70, -35, 0, 35, 70]) {
      const a = project(x, 44, x / 2),
        b = project(x, -44, x / 2);
      scene += arrow(...a, ...b, teal, 1 + v * 1.15);
    }
    scene += plate(68, "#f9dcc7", "#cc7950") + line("M163 15V94", ink, 5);
    // Compact vector marks stay separated even when the plate is edge-on.
    const sites = [
      [-61, -28],
      [61, 28],
      [-61, 28],
      [61, -28],
      [0, -28],
      [0, 28],
    ];
    for (const [j, [x, z]] of sites.entries()) {
      const opacity = Math.max(0, Math.min(1, v * 2 - j));
      if (!opacity) continue;
      const [px, py] = project(x, 68, z);
      const [nx, ny] = project(x, -59, z);
      const plus = `M${px - 4.5} ${py}h9m-4.5 -4.5v9`;
      const minus = `M${nx - 4.5} ${ny}h9`;
      scene += `<g opacity="${opacity}">${line(plus, "white", 4.8)}${line(plus, copper, 2.6)}
        ${line(minus, "white", 4.8)}${line(minus, blue, 2.6)}</g>`;
    }
    const from = charging ? 12 : 59,
      to = charging ? 59 : 12;
    scene +=
      arrow(189, from, 189, to, copper, 3.5) +
      arrow(189, from + 247, 189, to + 247, copper, 3.5) +
      label(212, 39, "i", copper, 19) +
      label(212, 289, "i", copper, 19) +
      label(24, 106, "+", copper, 24) +
      label(24, 231, "−", blue, 24) +
      label(269, 164, "E", teal, 20);
    return svg(
      326,
      320,
      "3D capacitor with a positive upper plate and a negative lower plate. Field arrows point down. Conventional lead current points " +
        (charging ? "down." : "up."),
      scene,
    );
  }

  function switchPlot(ms, rising, coil) {
    const x = 56 + ms * 44;
    const y = ms <= 2 ? 119 - 40 * ms : 39 + 20 * (ms - 2);
    const value = (capacitor, inductor) => (coil ? inductor : capacitor);
    let curves =
      label(55, 19, value("Voltage (V)", "Current (mA)"), teal, 17, "start") +
      label(55, 177, value("Current (mA)", "Voltage (V)"), blue, 17, "start");
    for (const t of [0, 2, 4, 6]) {
      const tx = 56 + 44 * t;
      curves += line(`M${tx} 32V137M${tx} 192V279`, grid, 1.5) + label(tx, 302, t, gray, 16);
    }
    curves += label(333, 302, "ms", gray, 15, "start");
    for (const [py, mark] of [
      [39, value(3, 150)],
      [119, value(1, 50)],
      [202, value("+2", "+1")],
      [246, 0],
      [268, value("−1", "−0.5")],
    ]) {
      curves += label(45, py + 5, mark, gray, 16, "end") + line(`M56 ${py}H320`, grid, 1.5);
    }
    curves +=
      line("M56 119L144 39L320 119", teal, 3.5) +
      line("M56 202H144M144 268H320", blue, 3.5) +
      line("M144 202V268", blue, 1.4, dashed) +
      dot(144, 202, 4, "white", blue) +
      dot(144, 268, 4, blue) +
      line(`M${x} 28V280`, copper, 2, dashed) +
      dot(x, y, 6, copper, "white") +
      dot(x, rising ? 202 : 268, 6, copper, "white");
    return svg(363, 320, "The upper trace changes slope at 2 ms. The lower trace changes sign there.", curves);
  }

  function storage(ui, coil) {
    let angle = 28;
    ui.stage.classList.add(coil ? "walk-coil" : "walk-plates");
    const draw = timeline(
      ui,
      6,
      [
        ["Start", 0],
        ["2 ms⁻", 2, true],
        ["2 ms⁺", 2],
        ["End", 6],
      ],
      (t, before) => {
        const rising = t < 2 || before;
        const level = rising ? 1 + t : 3 - (t - 2) / 2;
        const volts = coil ? (rising ? 1 : -0.5) : level;
        const mA = coil ? level * 50 : rising ? 2 : -1;
        const energy = coil ? 0.01 * mA * mA : volts * volts;
        const details = coil
          ? rising
            ? "The positive drop increases the current at 50 mA/ms."
            : "The drop has reversed. Current still flows down, decreasing at 25 mA/ms."
          : rising
            ? "Charge builds on the plates. The field strengthens as voltage rises by 1 V/ms."
            : "Lead current has reversed. The field still points down as voltage falls by 0.5 V/ms.";
        return {
          state: { volts, mA, energy },
          image: (coil ? "" : plates(volts, rising, angle)) + switchPlot(t, rising, coil),
          description: `<strong>${round(volts)} V · ${round(mA)} mA · ${round(energy)} µJ stored</strong>
          <p>${details} ${t === 2 ? "At the switch, " + (coil ? "current is 150 mA on both sides." : "voltage is 3 V on both sides.") : ""}</p>`,
        };
      },
    );
    if (!coil) {
      const rotate = document.createElement("label");
      rotate.innerHTML =
        'Rotate plates <input type="range" min="0" max="90" value="28" aria-label="Plate rotation in degrees">';
      ui.controls.append(rotate);
      rotate.querySelector("input").oninput = (event) => {
        angle = Number(event.target.value);
        draw();
      };
    }
  }
  mount(
    "capacitor-voltage-cannot-jump-instantaneously",
    "plates",
    "Watch a 2 µF capacitor charge and discharge",
    "3D capacitor",
    "Compare 2 ms⁻ and 2 ms⁺. The orange arrows follow conventional current in the leads. The green arrows show the electric field in the gap. Each full pair of signs represents 1 µC of separated charge.",
    (ui) => storage(ui, false),
  );
  mount(
    "inductor-current-cannot-jump-instantaneously",
    "coil",
    "Reverse the voltage across a 20 mH coil",
    "Inductor current",
    "Compare just before and just after 2 ms. Which trace can jump when the switch moves?",
    (ui) => storage(ui, true),
  );

  mount(
    "measure-the-time-constant-on-the-voltage-trace",
    "settling",
    "Measure the remaining voltage gap",
    "RC settling",
    "Compare one time constant with the instant the sensor reaches 2.40 V. The dashed line marks the final 3 V.",
    (ui) => {
      const value = (t) => 3 - 2.4 * Math.exp(-t / 30);
      timeline(
        ui,
        150,
        [
          ["Start", 0],
          ["1τ", 30],
          ["2.40 V", 30 * Math.log(4)],
          ["3τ", 90],
          ["5τ", 150],
        ],
        (t) => {
          const v = value(t);
          return {
            state: { volts: v, mA: (3 - v) / 2, high: 3, cap: 15 },
            image: plot({
              width: 510,
              height: 254,
              xMax: 150,
              yMin: 0,
              yMax: 3.3,
              xTicks: [0, 30, 60, 90, 120, 150],
              yTicks: [0, 0.6, 1.2, 1.8, 2.4, 3],
              fn: value,
              cursor: t,
              reference: () => 3,
              name: "Capacitor voltage (V)",
              unit: "Time (ms)",
            }),
            description: `<strong>${round(v, 3)} V · ${round(3 - v, 3)} V still to go</strong>
            <p>${round(((v - 0.6) / 2.4) * 100, 1)}% of the original 2.40 V gap has closed. The capacitor draws ${round((3 - v) / 2, 3)} mA. ${t + 1e-7 < 30 * Math.log(4) ? "The sensor is still below its 2.40 V target." : "The sensor has reached its 2.40 V target."}</p>`,
          };
        },
      );
    },
  );

  mount(
    "worked-example--a-current-that-first-flows-backward",
    "reversal",
    "When does the field reverse?",
    "RL current reversal",
    "Take current from A to 0 as positive. Predict whether the field reverses at the switch or when the current crosses zero.",
    (ui) => {
      const zero = 4 * Math.log(6 / 5);
      const current = (t) => 500 - 600 * Math.exp(-t / 4);
      timeline(
        ui,
        20,
        [
          ["Start", 0],
          ["Zero current", zero],
          ["1τ", 4],
          ["5τ", 20],
        ],
        (t) => {
          const mA = t === zero ? 0 : current(t);
          const volts = 12 - 0.024 * mA;
          return {
            state: { mA, volts },
            image: plot({
              width: 480,
              height: 275,
              xMax: 20,
              yMin: -125,
              yMax: 525,
              xTicks: [0, 4, 8, 12, 16, 20],
              yTicks: [-100, 0, 250, 500],
              fn: current,
              cursor: t,
              name: "Inductor current (mA)",
              unit: "Time (ms)",
            }),
            description:
              "<strong>" +
              round(mA) +
              " mA · " +
              round(volts) +
              " V across the coil</strong><p>" +
              (mA === 0
                ? "The field vanishes at 0.729 ms. All 12 V appears across the inductor, so the current keeps increasing."
                : mA < 0
                  ? "Current still flows from 0 to A. The new source has already changed the slope, but the original field is shrinking."
                  : "Current now flows from A to 0. The field has reversed and grows as current approaches 500 mA.") +
              "</p>",
          };
        },
      );
    },
  );

  mount(
    "worked-example--a-charged-capacitor-releases-energy",
    "energy",
    "Where is the energy at zero volts?",
    "RLC energy",
    "Follow the capacitor voltage through its first zero. Compare the two stored energies with the energy the resistor has dissipated.",
    (ui) => {
      const value = (t) => series(t).v;
      timeline(
        ui,
        40,
        [
          ["Start", 0],
          ["5 ms", 5],
          ["First zero", firstZero],
          ["First minimum", (1000 * Math.PI) / 160],
          ["40 ms", 40],
        ],
        (t) => {
          const state = series(t);
          const { v, i, eC, eL, heat } = state;
          const energies = [
            [eC, "Capacitor", teal],
            [eL, "Inductor", blue],
            [heat, "Heat", copper],
          ];
          const bars = energies
            .map(
              ([energy, name, color]) =>
                `<div><b>${name}</b><span><i style="width:${(energy / 0.8) * 100}%;background:${color}"></i></span>${round(energy, 3)} mJ</div>`,
            )
            .join("");
          return {
            state,
            image:
              plot({
                width: 510,
                height: 234,
                xMax: 40,
                yMin: -0.55,
                yMax: 4.1,
                xTicks: [0, 10, 20, 30, 40],
                yTicks: [-0.5, 0, 1, 2, 3, 4],
                fn: value,
                cursor: t,
                name: "Capacitor voltage (V)",
                unit: "Time (ms)",
              }) + `<div class="walk-bars">${bars}</div>`,
            description: `<strong>${round(v, 3)} V · ${round(1000 * i, 2)} mA · 0.800 mJ accounted for</strong>
            <p>${
              t === firstZero
                ? "The capacitor has released all its energy. Current still flows, so the capacitor voltage keeps falling through zero."
                : "The capacitor and inductor can give energy back. Cumulative heat can only increase. Each full bar represents the initial 0.800 mJ."
            }</p>`,
          };
        },
      );
    },
  );

  // Restore direct links when arriving from another page after the figures mount.
  if (location.hash.startsWith("#walk-")) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
