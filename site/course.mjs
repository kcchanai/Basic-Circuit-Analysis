export const units = [
  {
    id: "dc-analysis",
    title: "DC circuit analysis",
    weeks: [1, 7],
    chapters: [1, 4],
    blurb:
      "Follow voltage and current through resistive networks, then replace a network with an equivalent source.",
  },
  {
    id: "op-amps-and-first-order-circuits",
    title: "Op amps and first-order circuits",
    weeks: [8, 12],
    chapters: [5, 7],
    blurb:
      "Predict amplifier gain and saturation, then track energy in capacitors and inductors after a switch changes state.",
  },
  {
    id: "second-order-circuits",
    title: "Second-order RLC circuits",
    weeks: [13, 15],
    chapters: [8, 8],
    blurb:
      "Connect damping, initial conditions and stored energy to the waveforms of series and parallel RLC circuits.",
  },
  {
    id: "net-zero-house-design",
    title: "Net-zero house design",
    weeks: [16, 16],
    chapters: [],
    blurb:
      "Use Aladdin to test changes to a house, compare annual energy use and decide which design to keep.",
  },
];

export const pdfArchive = "downloads/ECE211-chapters.zip";
export const starterArchive = "downloads/ECE211-LTspice-starters.zip";
export const studyRoute = "study-guide.html";

export const chapterDescriptions = [
  "Mark voltage and current references, then use the passive sign convention to track power and energy.",
  "Apply Ohm’s law, KCL and KVL to circuits with independent and dependent sources.",
  "Reduce series and parallel networks, divide voltage and current, and predict loading errors.",
  "Choose node or mesh equations, transform sources, and check Thévenin and Norton equivalents.",
  "Use feedback to predict ideal op amp gain, combine signals and locate saturation limits.",
  "Trace stored energy and explain why capacitor voltage and inductor current stay continuous.",
  "Calculate time constants and predict natural and step responses in RC and RL circuits.",
  "Use characteristic roots to explain damping and natural and step responses in series and parallel RLC circuits.",
];

export const quickTopics = [
  [
    1,
    "Passive sign convention",
    "the-passive-sign-convention-and-absorbed-power",
  ],
  [2, "Ohm’s law", "ohms-law"],
  [2, "KCL", "kirchhoffs-current-law-kcl"],
  [2, "KVL", "kirchhoffs-voltage-law-kvl"],
  [2, "Dependent sources", "dependent-sources-and-their-four-types"],
  [3, "Divider loading", "predict-how-a-load-changes-a-divider"],
  [4, "Node-voltage method", "node-voltage-method"],
  [4, "Mesh-current method", "mesh-current-method"],
  [4, "Source transformations", "source-transformations"],
  [4, "Thévenin and Norton", "thévenin-and-norton-equivalents"],
  [5, "Op amp saturation", "output-saturation-and-clipping"],
  [6, "Capacitor voltage", "capacitor-voltage-cannot-jump-instantaneously"],
  [6, "Inductor current", "inductor-current-cannot-jump-instantaneously"],
  [7, "RC and RL natural responses", "first-order-natural-responses"],
  [7, "RC and RL step responses", "first-order-step-responses"],
  [8, "RLC damping", "predict-the-waveform-from-the-roots"],
  [8, "Series RLC waveforms", "what-changes-when-only-the-series-resistance-changes"],
];

export function unitOf(item) {
  return units.find((unit) => {
    const [first, last] = item.kind === "chapter" ? unit.chapters : unit.weeks;
    return item.number >= first && item.number <= last;
  });
}

export const isShortLab = (week) => [1, 7, 12].includes(week);
export const span = ([first, last]) =>
  first === last ? String(first) : first + "–" + last;
export const rangeName = (noun, range) =>
  (range[0] === range[1] ? noun + " " : noun + "s ") + span(range);
