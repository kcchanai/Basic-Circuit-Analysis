// Spring 2027. Keep one teaching order across the weekly labs and chapter links.
// A second chapter can supply a story without assigning the rest of that chapter.
export const weeks = [
  null,
  {
    due: "January 17", tutor: 1,
    films: ["probe-swap", "thousand-times"],
    focus: "voltage references and units",
    question: "If I swap the meter leads, what changes on the display and what stays the same at the battery?",
    lab: "Install LTspice. Read P relative to ground on the 5 V starter, then build and probe your own 3 V circuit.",
    extra: "Lab 1 establishes participation. If setup stalls, label the supplied Part A reading “recorded” and email your instructor for help with Part B. If you added late, email for your deadline.",
  },
  {
    due: "January 24", tutor: 2,
    films: ["four-drawings", "missing-milliamp", "twelve-volts", "battery-trial"],
    focus: "Ohm’s law, KCL, KVL and power signs",
    question: "Can you give me a two-branch circuit and let me write the current and voltage sums before you check my signs?",
    lab: "Check the 9 V starter, then build the 10 V split. Count incoming currents and voltage drops as positive. Write each signed sum equal to zero.",
    extra: "Also complete the ungraded Honorlock Practice Exam in Lamakū by January 24 at 11:59 p.m. HST. Use your exam computer, try all three question types and confirm submission. PAT does not complete this setup.",
  },
  {
    due: "January 31", tutor: 3,
    films: ["sensor-mystery", "circuit-disguise", "which-branch", "choose-the-recorder", "radio-message"],
    focus: "divider loading and branch currents",
    question: "If I double the sensor resistance, which way will the midpoint voltage move? Let me identify the parallel branches first.",
    lab: "Compare the unloaded and loaded dividers. Use your 9 V circuit to advise the school about voltage error and energy use over 24 hours.",
    note: "standby power",
    extra: "Do the private Handprint prediction in the Week 3 guide before the two Handprint examples. Use the school’s existing plan as your baseline.",
  },
  {
    due: "February 7", tutor: 4,
    films: ["moving-ground", "how-many-node-equations", "reading-the-diamond", "puppet-master"],
    focus: "node voltages and supernodes",
    question: "Give me a floating voltage source. Can I count the unknowns and choose the KCL equation and voltage constraint myself?",
    lab: "Solve the two-node starter. Build the controlled source between two nodes and measure both voltages as the control changes.",
  },
  {
    due: "February 14", tutor: 4,
    films: ["two-arrows", "source-between-unknowns"],
    focus: "mesh currents and supermeshes",
    question: "Two clockwise mesh currents share a resistor. How can I tell which current to subtract for a downward probe?",
    lab: "Check the shared branch on the Week 4 starter. Build the 14 V supermesh and use two measured currents to verify the source constraint.",
  },
  {
    due: "February 21", tutor: 4,
    films: ["same-load", "circuit-illusion", "load-see"],
    focus: "source transformations and Thévenin and Norton equivalents",
    question: "Give me a source network. Let me find its open-circuit voltage and short-circuit current, then predict a new load voltage.",
    lab: "Transform the supply. Solve the 12 V network on paper. Build both equivalents and compare their 6 kΩ load readings with your prediction.",
  },
  {
    due: "February 26", tutor: 4, films: [], exam: 1, scope: "Weeks 1–6, Chapters 1–4",
    focus: "DC circuit review",
    question: "Give me a new load for a Thévenin circuit. Let me predict the terminal voltage and explain the change.",
    lab: "Compare the 4 kΩ readings. Draw the Thévenin loop with a 1 kΩ load and check its voltage.",
  },
  {
    due: "March 7", tutor: 5,
    films: ["equate-inputs", "output-direction", "impossible-elevator"],
    focus: "op amp feedback and saturation",
    question: "Give me a gain and supply rails. At what input will the output start to clip? Wait for my prediction.",
    lab: "Measure the starter gains and clipping limits. Sweep your gain-of-three circuit and compare the input pins before and after clipping.",
  },
  {
    due: "March 14", tutor: 5,
    films: ["two-sensors", "sensor-rescue"],
    focus: "summing and difference amplifiers",
    question: "If both sensor voltages rise by the same amount, which amplifier output should change and why?",
    lab: "Check each input’s contribution to the sum. Build a matched subtractor and raise both sensor inputs equally.",
    extra: "Spring recess is March 15–19. No new lab or practice is assigned during the break. Week 10 begins March 22.",
  },
  {
    due: "March 28", tutor: 7,
    films: ["switching-snapshots", "slope-current", "frozen-switch", "impatient-robot", "energy-deposit"],
    focus: "RC rise, decay and time constants",
    question: "Give me an RC step with a nonzero starting voltage. How do I find the voltage after one time constant?",
    lab: "Trace both pulse edges. Compare the 470 nF and 940 nF filters at 20 Hz, then check timing and stored energy. Use the linked Laplace and filter notes.",
    note: "energy and response time",
  },
  {
    due: "April 4", tutor: 7,
    films: ["coil-returns-energy", "coil-voltage", "two-ways-to-decay", "memory-machine"],
    focus: "RL switching and stored energy",
    question: "Can coil voltage reverse while current still flows in the same direction? Let me explain where the energy goes.",
    lab: "Trace the RL rise and decay. Build the two-coil circuit, compare the voltage drops and account for the stored energy.",
  },
  {
    due: "April 9", tutor: 7, films: [], exam: 2, scope: "Weeks 8–11, Chapters 5–7",
    focus: "op amp and first-order circuit review",
    question: "Give me a clipped amplifier driving an RC circuit. Let me distinguish the rail voltage from the capacitor voltage at one time constant.",
    lab: "Mark the clipping point and one time constant. Reproduce a starter reading and time your own RC circuit.",
  },
  {
    due: "April 18", tutor: 8,
    films: ["single-crossing", "current-step-stored-energy"],
    focus: "parallel RLC natural and step responses",
    question: "Can the node voltage return to zero while the source still supplies current? Ask me which branch carries it.",
    lab: "Compare the natural and driven traces. Build the 8 mA step circuit and check branch currents at the voltage peak and at steady state. Keep the readings for Week 15.",
  },
  {
    due: "April 25", tutor: 8,
    films: ["charged-capacitor", "critical-step"],
    focus: "series RLC natural and step responses",
    question: "When the capacitor first reaches zero volts, what would I measure to find out whether the circuit still stores energy?",
    lab: "Trace the charged loop through its first voltage zero. Compare the 5 V starter with your 2 V step at 100 ms. Save the results for Week 15.",
  },
  {
    due: "May 2", tutor: 8,
    films: ["damping-dial", "one-volt-dash"],
    focus: "damping in series and parallel RLC circuits",
    question: "If I increase resistance, will the series and parallel circuits both ring less? Let me justify each prediction from its roots.",
    lab: "Match the four responses. Sweep the parallel resistance, compare settling and resistor loss over 4 ms, then find resonance using the impedance notes.",
    note: "damping and loss",
  },
  {
    due: "May 9", tutor: 8, films: [],
    focus: "final review of second-order circuits",
    question: "Show me two RLC responses. Let me select one using both a timing limit and an overshoot limit.",
    lab: "Record the original house and one change. Compare signed net kWh per year and each result’s distance from zero in Part III. Further rounds and the automated sweep are optional.",
  },
];

export const survey = "Optional extra credit only. If you choose the Course Evaluation Survey, submit the completion screenshot in its own Lamakū assignment by May 5 at 11:59 p.m. HST.";
export const finalExam = "Finals week · Exam 3 is Wednesday, May 12, from 6 a.m. to 11:59 p.m. HST. It covers Weeks 13–15, Chapter 8. No lab is due in finals week.";
export const recommendation = "I recommend PAT as your first choice for learning each topic and studying for exams. It’s optional and ungraded. You never need to submit PAT scores, screenshots or practice logs.";
export const formatGuide = "PAT’s written questions let you practice the reasoning expected on exams. Their difficulty varies. Use the ungraded Lamakū sample before each exam to judge the target difficulty. Practice choosing an answer, entering a number and typing a short explanation.";
export const deadline = (n) => weeks[n].exam
  ? `Friday, ${weeks[n].due}, before starting Exam ${weeks[n].exam}`
  : `Sunday, ${weeks[n].due} at 11:55 p.m. HST`;
