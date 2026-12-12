import { esc, relative } from "./layout.mjs";

// Calculate each solution once at build time. The first case, hint and working
// are ordinary HTML so the reader is also useful offline without scripting.
const rounded = (x) => Number(x.toFixed(2));
const display = (x) => String(rounded(x)).replace("-", "−");

export const checks = {
  1: {
    skill:
      "Use the passive sign convention to tell whether a battery absorbs or delivers power.",
    title: "Is the battery charging?",
    section: "the-passive-sign-convention-and-absorbed-power",
    concept: "Passive sign convention",
    week: 2,
    question:
      "A battery holds its marked + terminal 5 V above its − terminal. A current probe reports a signed reading along its arrow. Predict the battery’s absorbed power, including its sign.",
    control: "Probe arrow and reading",
    unit: "mW",
    hint: "Choose the power formula from the arrow’s entry terminal first. Then substitute the signed meter reading. One volt times one milliampere gives one milliwatt.",
    cases: [
      [true, 20],
      [false, 20],
      [false, -20],
      [true, -20],
    ].map(([entersPlus, current]) => {
      const power = (entersPlus ? 1 : -1) * 5 * current;
      return {
        label: `Into ${entersPlus ? "+" : "−"} terminal, ${current > 0 ? "+" : ""}${display(current)} mA`,
        answer: power,
        steps: [
          `The arrow enters the ${entersPlus ? "+" : "−"} terminal, so use p = ${entersPlus ? "" : "−"}vi. The signed power is ${entersPlus ? "" : "−"}(5 V)(${display(current)} mA) = ${display(power)} mW.`,
          power > 0
            ? "The battery absorbs 100 mW. Actual current enters its positive terminal."
            : "The battery delivers 100 mW. Actual current leaves its positive terminal.",
        ],
      };
    }),
    change:
      "Reverse the arrow and the reading together. What stays the same about the battery?",
  },
  2: {
    skill:
      "Use Ohm’s law, KVL and KCL to find a missing branch current and interpret its sign.",
    title: "Which way does the missing current flow?",
    section: "kirchhoffs-current-law-kcl",
    concept: "Kirchhoff’s current law",
    week: 2,
    question:
      "A source raises node S above ground. A 1 kΩ resistor carries 3 mA from S to A. A 3 kΩ resistor and a second device each connect A to ground. Predict the device current iₓ with its arrow pointing from A to ground.",
    control: "Source voltage",
    unit: "mA",
    hint: "Walk from ground up through the source, then down through the resistors. Use the voltage at A to find the 3 kΩ current. At A, count incoming current as positive.",
    cases: [9, 6, 12, 15].map((volts) => {
      const node = volts - 3,
        branch = node / 3,
        current = 3 - branch;
      return {
        label: `${volts} V`,
        answer: current,
        steps: [
          `The 1 kΩ drop is (3 mA)(1 kΩ) = 3 V. KVL gives −${volts} V + 3 V + V(A) = 0. Thus V(A) is ${node} V and ${branch} mA leaves A through the 3 kΩ resistor.`,
          `At A, KCL gives +3 mA − ${branch} mA − iₓ = 0. Thus iₓ = ${display(current)} mA. ${current < 0 ? "The device supplies current into A, opposite the arrow." : current === 0 ? "All of the incoming current leaves through the 3 kΩ branch." : "The device draws current from A."}`,
        ],
      };
    }),
    change:
      "Find the source voltage at which the device current changes direction. Keep the incoming current fixed.",
  },
  3: {
    skill:
      "Reduce a loaded voltage divider and decide whether a sensor disturbs the reading.",
    title: "How far will the midpoint fall?",
    section: "predict-how-a-load-changes-a-divider",
    concept: "Divider loading",
    week: 3,
    question:
      "The school station has two 6 kΩ resistors in series across 12 V. A sensor connects from their midpoint X to ground, across the lower resistor. Predict the voltage at X relative to ground.",
    control: "Sensor input",
    unit: "V",
    hint: "Only the lower resistor and the sensor share both endpoints. Replace that pair with one resistance before using voltage division.",
    cases: [3, 6, 12, 57, Infinity].map((load) => {
      const lower = 1 / (1 / 6 + 1 / load);
      const volts = (12 * lower) / (6 + lower);
      const percent = rounded((100 * volts) / 6);
      return {
        label: Number.isFinite(load) ? `${load} kΩ` : "Disconnected",
        answer: rounded(volts),
        steps: [
          Number.isFinite(load)
            ? `The lower branch is 6 kΩ in parallel with ${load} kΩ. Its equivalent resistance is ${display(lower)} kΩ, rounded as needed.`
            : "With the sensor disconnected, the lower resistor alone gives 6 kΩ.",
          `Divide 12 V in the ratio of the lower resistance to the total. The midpoint is ${display(volts)} V, or ${percent}% of the unloaded 6 V. The upper resistor drops ${display(12 - volts)} V.`,
        ],
        percent,
      };
    }),
    change:
      "Which connected sensor keeps the reading within 5% of the unloaded voltage?",
  },
  4: {
    skill:
      "Use open- and short-circuit measurements to predict the current in a new load.",
    title: "What will the replacement sensor draw?",
    section: "thévenin-and-norton-equivalents",
    concept: "Thévenin and Norton equivalents",
    week: 6,
    question:
      "A linear supply has an open-circuit voltage of +8 V at a relative to b. Its external short carries 2 mA from a to b. Replace the short with a resistor. Predict the load current from a to b.",
    control: "Load resistance",
    unit: "mA",
    hint: "The open-circuit voltage sets the Thévenin voltage. Divide it by the short-circuit current to find the series resistance, then reconnect the load.",
    cases: [4, 12, 1, 6].map((load) => {
      const current = 8 / (4 + load);
      return {
        label: `${load} kΩ`,
        answer: current,
        steps: [
          `The Thévenin source is 8 V in series with 8 V / 2 mA = 4 kΩ. The load brings the total series resistance to ${4 + load} kΩ. The current is 8 V / ${4 + load} kΩ = ${display(current)} mA.`,
          `Check with Norton’s model. The 2 mA source feeds two parallel paths. The load takes ${display(current)} mA and the internal 4 kΩ branch takes ${display(2 - current)} mA. Their common voltage is ${display(load * current)} V.`,
        ],
      };
    }),
    change:
      "Raise the load resistance. Why can the terminal voltage rise while the current falls?",
  },
  5: {
    skill:
      "Predict the signed gain of an inverting amplifier and identify where its output clips.",
    title: "Will the output reach a rail?",
    section: "output-saturation-and-clipping",
    concept: "Saturation and clipping",
    week: 8,
    question:
      "An inverting amplifier has a grounded + input, a 12 kΩ input resistor and 48 kΩ feedback resistor. Model the output limits as exactly −5 V and +5 V. Predict the actual output voltage.",
    control: "Input voltage",
    unit: "V",
    hint: "Calculate the output requested by the closed-loop gain, including its sign. Compare that value with both supply limits.",
    cases: [1.5, 0.5, -2, -0.75, 1.25].map((input) => {
      const ideal = -4 * input;
      const output = Math.max(-5, Math.min(5, ideal));
      return {
        label: `${display(input)} V`,
        answer: output,
        steps: [
          `The linear gain is −48/12 = −4. The requested output is (−4)(${display(input)} V) = ${display(ideal)} V.`,
          ideal !== output
            ? `The request exceeds the available swing. The output clips at ${display(output)} V. In saturation the two input voltages can differ.`
            : Math.abs(ideal) === 5
              ? `The output is exactly at the ${display(output)} V limit. Any larger input of the same polarity causes clipping.`
              : `The request lies between the rails. Negative feedback holds the output at ${display(output)} V.`,
        ],
      };
    }),
    change:
      "How large can the input magnitude become before the linear gain stops predicting the output?",
  },
  6: {
    skill:
      "Distinguish a jump in capacitor current from a change in capacitor voltage.",
    title: "Can a current step move the voltage instantly?",
    section: "capacitor-voltage-cannot-jump-instantaneously",
    concept: "Capacitor voltage continuity",
    week: 10,
    question:
      "A 10 μF capacitor starts at +2 V. At the switch, its current steps to a constant value. The current arrow enters the marked + terminal. Predict the voltage at the indicated time after the switch.",
    control: "Current and elapsed time",
    unit: "V",
    hint: "A finite current transfers charge over time. Use the signed area of the current pulse and divide by the capacitance to get the voltage change.",
    cases: [
      [2, 0],
      [2, 5],
      [-2, 5],
      [-2, 15],
    ].map(([current, time]) => {
      const charge = current * time,
        volts = 2 + charge / 10;
      return {
        label: `${display(current)} mA, ${time ? `after ${time} ms` : "just after switching"}`,
        answer: volts,
        steps: [
          `The signed charge transfer is (${display(current)} mA)(${time} ms) = ${display(charge)} μC. Dividing by 10 μF gives a voltage change of ${display(charge / 10)} V.`,
          time
            ? `Add that change to the initial 2 V. The final reading is ${display(volts)} V. The voltage follows a straight ramp during the pulse.`
            : "At the switching instant, the current has changed but its accumulated area is zero. The voltage is still +2 V.",
        ],
      };
    }),
    change:
      "For an inductor subjected to a finite voltage step, which quantity carries its previous value through the switch? Check your prediction against the inductor waveform in this chapter.",
  },
  7: {
    skill:
      "Use a time constant and two endpoints to check a first-order transient.",
    title: "Is the sensor ready to sample?",
    section: "first-order-step-responses",
    concept: "First-order step responses",
    week: 10,
    question:
      "An initially uncharged 10 μF capacitor charges through 2 kΩ from a 5 V step. Predict its voltage at the sampling time. Round to the nearest 0.01 V.",
    control: "Sampling time",
    unit: "V",
    hint: "Multiply R by C. After one time constant, about 36.8% of the original gap to the final voltage remains.",
    cases: [20, 5, 40, 60, 100].map((time) => {
      const remaining = Math.exp(-time / 20);
      return {
        label: `${time} ms`,
        answer: rounded(5 * (1 - remaining)),
        steps: [
          `The time constant is (2 kΩ)(10 μF) = 20 ms. At ${time} ms, t/τ = ${time / 20}. The remaining gap is 5 V × exp(−${time / 20}) ≈ ${display(5 * remaining)} V.`,
          `Subtract that gap from 5 V. The reading is ${(5 * (1 - remaining)).toFixed(2)} V, about ${display(100 * (1 - remaining))}% of the final value.`,
        ],
        plot: { time, quantity: "Capacitor voltage (V)" },
      };
    }),
    change:
      "Which sampling times put the reading within 1% of its final value? What happens to the wait if R doubles?",
  },
  8: {
    skill:
      "Compare damping in series and parallel RLC circuits with the same L and C.",
    title: "Which circuit will ring?",
    section: "predict-the-waveform-from-the-roots",
    concept: "Damping and roots",
    week: 15,
    question:
      "Start with zero stored energy, L = 0.25 H and C = 100 μF. The series circuit receives a 1 V step. The parallel circuit receives a 1 A step. Predict the damping class before looking at the trace.",
    control: "Connection and resistance",
    options: ["Underdamped", "Critically damped", "Overdamped"],
    hint: "Compare α with ω₀ = 1/√(LC). In series, α = R/(2L). In parallel, α = 1/(2RC). Only α changes here.",
    cases: [
      [true, 20],
      [true, 100],
      [true, 250],
      [false, 20],
      [false, 25],
      [false, 100],
    ].map(([series, r]) => {
      const alpha = series ? r / (2 * 0.25) : 1 / (2 * r * 0.0001);
      const answer =
        alpha < 200
          ? "Underdamped"
          : alpha === 200
            ? "Critically damped"
            : "Overdamped";
      const behavior = {
        Underdamped:
          "Complex roots produce a decaying oscillation around the final value.",
        "Critically damped":
          "The repeated root gives the fastest approach without overshoot for this step.",
        Overdamped:
          "Two different real roots give a slower approach without ringing.",
      };
      return {
        label: `${series ? "Series" : "Parallel"}, ${r} Ω`,
        answer,
        steps: [
          `Both circuits have ω₀ = 200 rad/s. Here α = ${series ? "R/(2L)" : "1/(2RC)"} = ${display(alpha)} s⁻¹, ${alpha < 200 ? "below" : alpha === 200 ? "equal to" : "above"} ω₀ in magnitude.`,
          `${answer}. ${behavior[answer]}`,
        ],
        plot: {
          alpha,
          quantity: series ? "Capacitor voltage (V)" : "Inductor current (A)",
        },
      };
    }),
    change:
      "Compare the two 20 Ω cases. Why does increasing R suppress ringing in one connection and encourage it in the other?",
  },
};

function solution({ answer, steps, percent, plot }, index) {
  const meter =
    percent === undefined
      ? ""
      : `<label class="voltage-meter">Share of the unloaded voltage <meter value="${percent}" min="0" max="100">${percent}%</meter></label>`;
  const graph = plot
    ? `<canvas hidden data-curve="${esc(JSON.stringify(plot))}" role="img" aria-label="${esc(plot.quantity)} over the first 100 milliseconds. ${esc(steps[1])}"></canvas>`
    : "";
  return `<div data-answer="${esc(answer)}"${index ? " hidden" : ""}>${steps.map((s) => `<p>${esc(s)}</p>`).join("")}${meter}${graph}</div>`;
}

export function practiceBlock(chapter, lab) {
  const check = chapter.check;
  const input = check.options
    ? `<select id="prediction" required><option value="">Choose a response</option>${check.options.map((o) => `<option>${esc(o)}</option>`).join("")}</select>`
    : `<input id="prediction" type="text" autocomplete="off" maxlength="24" required aria-describedby="prediction-unit"><span id="prediction-unit">${esc(check.unit)}</span>`;
  return `<section id="self-check" class="practice" aria-labelledby="practice-title">
  <p class="eyebrow">Ungraded self-check</p>
  <h2 id="practice-title">${esc(check.title)}</h2>
  <p>${esc(check.question)}</p>
  <div class="experiment">
    <label>${esc(check.control)}
      <select class="case-picker" disabled>${check.cases.map((c) => `<option>${esc(c.label)}</option>`).join("")}</select>
    </label>
    <form hidden><div><label for="prediction">1 · Predict</label><div class="answer-field">${input}</div></div>
      <button class="button primary" type="submit">2 · Observe result</button>
    </form>
  </div>
  <p class="feedback" role="status"></p>
  <details class="hint"><summary>Get a hint</summary><p>${esc(check.hint)}</p></details>
  <details class="solution"><summary>Worked solution</summary>
    ${check.cases.map(solution).join("")}
    <p><strong>3 · Explain.</strong> Which step supports or changes your prediction? ${esc(check.change)}</p>
  </details>
  <div class="practice-links"><a href="#${esc(check.section)}">${esc(check.concept)}</a><a href="${relative(chapter.route, lab.route)}">Week ${lab.number} lab</a></div>
</section>`;
}
