// The chapter numbers and quiz positions match the Spring 2027 Lamakū guides.
// Recheck these rows when a PAT quiz is regenerated. A week can draw on several
// chapter quizzes. The suggested two or three attempts are a total for the week.
const practice = [
  null,
  {
    topic: "Current, meter leads and nodes",
    first: "Chapter 1 Q1, Q2 and Q14",
    goal: "Define current and its units, predict the sign when you swap meter leads and identify a node.",
    more: "Save the power questions for Week 2 and the current pulse for Week 3.",
    extra: "Chapter 1 Q5 and Q11 explore changing voltage and energy. Save these for after Week 3.",
    tip: "Q means question number in that chapter’s quiz. If the order changes, follow the topic names.",
  },
  {
    topic: "Ohm’s law, KCL and KVL",
    first: "Chapter 2 Q3, Q4 and Q9",
    goal: "Find resistor current and power, balance a node, then account for the voltage drops in a loop.",
    more: "Use Chapter 2 Q1, Q2, Q5, Q6, Q8, Q11, Q13, Q16, Q17 and Q19 for connections, sources and signs. For power signs, revisit Chapter 1 Q3, Q4, Q7, Q9, Q10 and Q13.",
    extra: "Chapter 2 Q10 explores conflicting ideal sources. Save the dependent-source questions for Week 4.",
    tip: "In Chapter 2 Q20, a power balance is one check. Also verify the element laws, KCL and KVL. Count incoming currents and voltage drops as positive. Put each signed sum on the left and zero on the right.",
  },
  {
    topic: "Divider loading and meter readings",
    first: "Chapter 3 Q3, Q4 and Q11",
    goal: "Split a current, predict the effect of loading and choose a recorder that meets the voltage limit.",
    more: "Use Chapter 3 Q1, Q2, Q8 and Q9 for connections, Q7 and Q15 for meter effects, and Q13 and Q14 for signs and power. After A Short Radio Message, try Chapter 1 Q8 and Q15 for charge and energy.",
    extra: "Chapter 3 Q5, Q6, Q10, Q12 and Q16 extend the design and troubleshooting work. Chapter 1 Q5, Q6, Q11, Q12 and Q16 explore energy and waveform design.",
    tip: "For Chapter 3 Q15, compare the meter reading with the unloaded voltage. State whether your error is signed or an absolute percentage.",
  },
  {
    topic: "Nodes and controlled sources",
    first: "Chapter 4 Q2, Q3 and Q15",
    goal: "Change the reference, write KCL with incoming currents positive and solve a supernode.",
    more: "Chapter 4 Q1, Q4 and Q20 cover essential nodes, constraints and units. After Reading the Diamond, try Chapter 2 Q7 and Q15.",
    extra: "Chapter 2 Q12, Q14 and Q18 extend the controlled-source work.",
    tip: "For Chapter 2 Q15, draw the load current entering the terminal marked + before using Ohm’s law. Skip Chapter 4 Q12 for exam preparation. A starting voltage alone leaves the original circuit unspecified.",
  },
  {
    topic: "Meshes and shared resistors",
    first: "Chapter 4 Q7, Q8 and Q10",
    goal: "Count independent equations, follow a supermesh and find the current through a shared resistor.",
    more: "Try Chapter 4 Q5, Q16 and Q19 for method choice, planarity and mesh identification.",
    extra: "Chapter 4 Q18 asks you to create your own supermesh circuit.",
    tip: "For Q16, explain why node equations still work when you cannot draw planar mesh windows. No graph theory proof is needed.",
  },
  {
    topic: "Source transformations and equivalents",
    first: "Chapter 4 Q9, Q14 and Q17",
    goal: "Transform a source, compare open-circuit behavior and decide which sources stay active.",
    more: "Try Chapter 4 Q13 to check the sign of absorbed power. Then predict what a load will measure on each equivalent.",
    extra: "Chapter 4 Q6 and Q11 explore divider design and internal power.",
    tip: "For Q17, keep controlled sources active. Find the open-circuit voltage with the sources on. Use the ratio of open-circuit voltage to short-circuit current when defined. Work with the circuit model.",
  },
  {
    topic: "Exam 1 review",
    first: "Chapter 3 Q4 and Q11, then Chapter 4 Q9",
    goal: "Practice the loaded divider from the Exam 1 sample and review source transformations.",
    more: "Use Chapter 1 Q9 for power signs, Chapter 2 Q4 and Q9 for KCL and KVL, or Chapter 4 Q10 and Q15 for mesh and node equations.",
    extra: "Leave the design challenges for later, including Chapter 3 Q6 and Chapter 4 Q6, Q11 and Q18.",
    tip: "Skip Chapter 4 Q12 because the starting circuit is unspecified. Use the ungraded Exam 1 sample in Lamakū to judge difficulty. Close PAT before starting Honorlock.",
  },
  {
    topic: "Op amp feedback and clipping",
    first: "Chapter 5 Q2, Q3 and Q15",
    goal: "Calculate the linear output, check the supply rails and decide when the equal-input rule applies.",
    more: "Use Chapter 5 Q1, Q8, Q13 and Q14 for ideal inputs and feedback. Q5 and Q9 compare a loaded divider with a buffer. Q11 and Q16 check polarity and saturation.",
    extra: "Chapter 5 Q4, Q6 and Q7 cover a broken feedback path, design choices and chip pin numbers.",
    tip: "For Q16, use the actual output at the rail when you write KCL. Only use equal input voltages with negative feedback in linear operation.",
  },
  {
    topic: "Summing and difference amplifiers",
    first: "Chapter 5 Q10 and Q12",
    goal: "Explain what happens when both sensor inputs rise together. In Q12, identify the weight and sign of each input in the sum.",
    more: "Revisit Chapter 5 Q11 for gain direction and Q13 for the conditions behind the equal-input rule.",
    extra: "The full resistor selection and wiring design in Q12 is a challenge. Chapter 5 Q6 is another optional design problem.",
    tip: "In Q10 check both resistor ratios before you assume equal changes cancel. Use the Week 9 lab to test your reasoning.",
  },
  {
    topic: "Capacitor continuity and RC timing",
    first: "Chapter 6 Q4, then Chapter 7 Q3 and Q5",
    goal: "Check capacitor voltage at a switch, RC timing and the limits of a charging curve.",
    more: "Use Chapter 6 Q1, Q3 and Q15 for DC behavior, charge and slope. Chapter 7 Q1, Q2, Q7, Q8, Q11, Q13 and Q16 cover continuity, the initial tangent and the remaining gap.",
    extra: "Chapter 6 Q2, Q6 and Q12 and Chapter 7 Q12 extend the physics and design work. Treat Chapter 6 Q12 as a paper or simulation exercise only.",
    tip: "For Chapter 7 Q11 measure the change from the starting voltage to the final voltage. Check what the percentage refers to.",
  },
  {
    topic: "Stored energy and RL timing",
    first: "Chapter 6 Q9, then Chapter 7 Q9 and Q15",
    goal: "Track stored energy, RL decay and current reversal.",
    more: "Chapter 6 Q7, Q8, Q10, Q11, Q13 and Q14 cover continuity, energy flow, slopes and switching. Use Chapter 7 Q4 to compare RC and RL, then Q14 after The Memory Machine.",
    extra: "Chapter 6 Q5 and Q16 explore energy in combinations. Chapter 7 Q6 and Q10 extend the lesson to integrator design and switching hardware.",
    tip: "For Chapter 6 Q14 use the initial-state models only at the switching instant. Keep the same voltage and current references when the source turns off.",
  },
  {
    topic: "Exam 2 review",
    first: "Chapter 5 Q15, Chapter 6 Q4 and Chapter 7 Q3",
    goal: "Review clipping, continuity and one time constant. Then try the ungraded Exam 2 sample in Lamakū without hints.",
    more: "For two inputs, revisit Chapter 5 Q10. For coil energy and RL timing, revisit Chapter 6 Q9 and Chapter 7 Q9.",
    extra: "Skip longer design work during review, including Chapter 5 Q6, Chapter 6 Q12 and Chapter 7 Q6, Q10 and Q12.",
    tip: "In the sample, separate the amplifier output from the capacitor voltage. Use the sample to judge difficulty and close PAT before starting Honorlock.",
  },
  {
    topic: "Parallel RLC responses",
    first: "Chapter 8 Q1, Q4 and Q15",
    goal: "Check what stays continuous, decide what one zero crossing tells you and explain the parallel RLC voltage pulse.",
    more: "Use Chapter 8 Q7 for natural frequency and Q8 for the DC endpoint.",
    extra: "Save Chapter 8 Q6 and Q12 for after Week 15. They are longer design challenges.",
    tip: "For Q15, start with zero stored energy. Use KCL with current entering the node positive. Compare the instant just after the switch with the final DC state.",
  },
  {
    topic: "Series RLC responses",
    first: "Chapter 8 Q10 and Q14, then Q3",
    goal: "Compare stored energy at a zero crossing with capacitor current at a turning point. Then find the initial slopes.",
    more: "For Q14 use the capacitor current, i_C = C dv_C/dt. A zero voltage and a zero slope describe different events.",
    extra: "Chapter 8 Q6 asks for a complete series RLC design and response. Save Q12 for the damping comparison.",
    tip: "For Q3, write −Vₛ + Ri + v_L + v_C = 0. PAT’s worked answer reverses every sign. Multiplying the entire equation by −1 gives the same result. Keep voltage drops positive in your work.",
  },
  {
    topic: "Damping and peak measurements",
    first: "Chapter 8 Q2, Q5 and Q9",
    goal: "Compare how resistance changes damping, select a resistor and estimate damping from two peaks.",
    more: "Use Chapter 8 Q11 for settling without overshoot and Q13 for ringing frequency.",
    extra: "Chapter 8 Q6 and Q12 ask you to design or change a circuit to achieve critical damping.",
    tip: "For Q5 use the textbook’s wake-up circuit comparison table. Check the 4 ms deadline and the 10.5 mA peak limit separately. For Q9 measure peak heights from the final voltage.",
  },
  {
    topic: "Final exam review",
    first: "Chapter 8 Q5, Q9 and Q11",
    goal: "Review Chapter 8 only. Check the timing and peak limits, decay between peaks and the design trade-off. Use the ungraded final sample in Lamakū to check the exam format and difficulty.",
    more: "Revisit Q4 for a single crossing, Q10 and Q14 for energy, or Q15 for a current step.",
    extra: "Chapter 8 Q6 and Q12 are longer design challenges. You can skip both during final review.",
    tip: "If you revisit Q3, use −Vₛ + Ri + v_L + v_C = 0. PAT multiplies this equation by −1. This practice is separate from your Aladdin workbook.",
  },
];

const exam = n => n < 8 ? "Exam 1" : n < 13 ? "Exam 2" : "Final exam";

// Keep study text independent of the path of the page that displays it.
function linked(text, tutor, esc) {
  return esc(text)
    .replace(/−Vₛ \+ Ri \+ v_L \+ v_C = 0|i_C = C dv_C\/dt/g,
      formula => '<span class="pat-formula">' + formula.replace(/_([LC])/g, "<sub>$1</sub>") + '</span>')
    .replace(/Chapter ([1-8])\b/g, (label, ch) =>
      '<a href="' + esc(tutor(Number(ch))) + '">' + label + '</a>');
}

function tip(w, tutor, esc) {
  return `<p><strong>Study tip.</strong> ${linked(w.tip, tutor, esc)}</p>`;
}

function more(w, tutor, esc) {
  return `<p><strong>More practice.</strong> ${linked(w.more, tutor, esc)}</p>
    <p class="pat-extra"><strong>Optional enrichment.</strong> ${linked(w.extra, tutor, esc)}</p>`;
}

export function weeklyQuestions(n, tutor, esc) {
  const w = practice[n];
  return `<div class="pat-week" id="pat-week-${n}">
    <p class="pat-start"><strong>${exam(n)} priorities</strong><br>${linked(w.first, tutor, esc)}. ${esc(w.goal)}</p>
    ${tip(w, tutor, esc)}
    <details><summary>More practice and optional enrichment</summary>
      ${more(w, tutor, esc)}
    </details>
    </div>`;
}

function questionRow(n, tutor, week, esc) {
  const w = practice[n];
  return `<details class="pat-row">
    <summary>Week ${n} · ${esc(w.topic)}<span>${esc(w.first)}</span></summary>
    <div><p><strong>Start with ${linked(w.first, tutor, esc)}.</strong> ${esc(w.goal)}</p>
    ${tip(w, tutor, esc)}${more(w, tutor, esc)}
    <a href="${esc(week(n))}#week-plan">Week ${n} plan and reading</a></div>
  </details>`;
}

export function chapterQuestions(ch, tutor, week, esc) {
  const rows = practice.map((w, n) =>
    w && [w.first, w.more, w.tip, w.extra].some(s => s.includes("Chapter " + ch))
      ? questionRow(n, tutor, week, esc) : "").join("");
  return `<details class="pat-list"><summary>Which quiz questions should I try in Chapter ${ch}?</summary>
    <p>Choose your week. Try two or three questions total without hints. Use <strong>Skip</strong> to reach them. If the numbering changes, follow the topic. Enrichment is optional.</p>
    ${rows}
    </details>`;
}

export function questionDirectory(chapters, labs, esc) {
  const blocks = [[1, 7, "Chapters 1–4"], [8, 12, "Chapters 5–7"], [13, 16, "Chapter 8"]];
  const tutor = ch => chapters[ch - 1].route + "#chapter-tutor";
  const week = n => labs[n - 1].route;
  const groups = blocks.map(([start, end, scope]) => {
    const rows = [];
    for (let n = start; n <= end; n++) rows.push(questionRow(n, tutor, week, esc));
    return `<div class="pat-unit"><h3>${exam(start)} · ${scope}</h3>${rows.join("")}</div>`;
  });
  return `<section class="guide-block" id="pat-weeks">
    <h2>PAT quiz priorities by week</h2>
    <p>Open a week for tutor links, study tips and optional enrichment. PAT is optional and ungraded. Try two or three questions total without hints. Q means the question number in that chapter’s quiz. Use <strong>Skip</strong> to move ahead. If numbering changes, follow the topics.</p>
    <p>For exam difficulty and format, try the ungraded Lamakū sample in Week 7, 12 or 16. PAT scores are feedback only. Week 16 practice is separate from Aladdin.</p>
    <div class="pat-groups">${groups.join("")}</div>
  </section>`;
}
