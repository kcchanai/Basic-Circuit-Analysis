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

export const chapterDescriptions = [
  "Reference directions, the passive sign convention, power and energy.",
  "Ohm’s law, KCL, KVL, and independent and dependent sources.",
  "Series and parallel reductions, voltage division, current division and loading.",
  "Node voltages, mesh currents, source transformations and equivalent circuits.",
  "Ideal op amps, negative feedback, saturation and amplifier configurations.",
  "Capacitor voltage, inductor current, continuity and energy storage.",
  "Natural and step responses of RC and RL circuits and their time constants.",
  "Series and parallel RLC responses, characteristic roots and damping.",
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
  [4, "Node-voltage method", "node-voltage-method"],
  [4, "Mesh-current method", "mesh-current-method"],
  [4, "Thévenin and Norton", "thévenin-and-norton-equivalents"],
  [5, "Op amp saturation", "output-saturation-and-clipping"],
  [8, "RLC damping", "predict-the-waveform-from-the-roots"],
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
