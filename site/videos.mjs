import fs from "node:fs";

// Each lesson has one full player. Other sections link to that same player.
const source = (file) => new URL("./assets/videos/" + file, import.meta.url);
const placement = {
  "switching-snapshots": [
    "chapter",
    7,
    "analyze-a-switching-interval",
    "try-switching-snapshots",
    "Mina has three voltage readings and one switch. Match each reading to the instant before switching, the instant after it, or the final steady state."
  ],
  "two-ways-to-decay": [
    "chapter",
    7,
    "first-order-natural-responses",
    "try-two-ways-to-decay",
    "A capacitor starts at 4 V and a coil starts at 200 mA. How can Lea tell which signal fades faster when the meters use different units?"
  ],
  "coil-voltage": [
    "chapter",
    7,
    "worked-example--a-current-that-first-flows-backward",
    "try-coil-voltage",
    "Val connects a 12 V supply to a coil that already carries current against the reference arrow. Can her coil voltmeter read more than the supply?"
  ],
  "charged-capacitor": [
    "chapter",
    8,
    "worked-example--a-charged-capacitor-releases-energy",
    "try-charged-capacitor",
    "Scout finds two voltage traces that both start at 4 V. Use the coil’s initial current to decide which trace fits the series loop."
  ],
  "critical-step": [
    "chapter",
    8,
    "worked-example--a-critical-response-to-5-volts",
    "try-critical-step",
    "Lea has two curves that start at zero and approach 5 V. Which one also fits an initial coil current of zero?"
  ],
  "single-crossing": [
    "chapter",
    8,
    "worked-example--two-real-roots-can-give-a-zero-crossing",
    "try-single-crossing",
    "Kai sees the voltage cross zero and calls it ringing. Lea freezes the trace at 9.24 ms. What evidence would tell them if another crossing is coming?"
  ],
  "current-step-stored-energy": [
    "chapter",
    8,
    "a-step-with-energy-already-in-both-fields",
    "try-current-step-stored-energy",
    "Noa’s recorder saved a starting current of 5 mA and a final reading of 20 mA. Could it have missed a dip between them?"
  ],
  "slope-current": [
    "chapter",
    6,
    "capacitors-and-electric-field-energy",
    "try-slope-current",
    "Scout has lost the current trace. Sketch it as the voltage rises, falls and holds steady at 1 V."
  ],
  "coil-returns-energy": [
    "chapter",
    6,
    "worked-example--a-falling-inductor-current-returns-energy",
    "try-coil-returns-energy",
    "Kit reads a negative voltage while the coil current is positive. Follow Jo around the closed loop and decide which element receives energy."
  ],
  "equate-inputs": [
    "chapter",
    5,
    "ideal-op-amps",
    "try-equate-inputs",
    "Lea opens a switch in the feedback path. Will the two inputs still have the same voltage?"
  ],
  "output-direction": [
    "chapter",
    5,
    "inverting-an-input-signal",
    "try-output-direction",
    "Kai and Mika connect one positive signal to two amplifiers. Trace the wire from the sensor in each drawing. Which output goes negative?"
  ],
  "two-sensors": [
    "chapter",
    5,
    "subtract-two-measurements",
    "try-two-sensors",
    "Noa has two light sensors and one recorder. Which calculation would give zero whenever both sensors see the same light?"
  ],
  "thousand-times": [
    "chapter",
    1,
    "si-units-prefixes-and-conversions",
    "try-thousand-times",
    "Kai entered 18 in a column labeled A. Mika wrote 18 mA. Which entry agrees with the meter photo?"
  ],
  "radio-message": [
    "chapter",
    1,
    "worked-measurement--a-radio-sends-a-short-message",
    "try-radio-message",
    "Scout’s radio sends a rain alert in six milliseconds. Which part of the current pulse moves the most charge?"
  ],
  "four-drawings": [
    "chapter",
    2,
    "four-reference-choices-for-one-resistor",
    "try-four-drawings",
    "Mina flips a current arrow on a drawing. Can that change how much heat the resistor produces?"
  ],
  "twelve-volts": [
    "chapter",
    2,
    "worked-example--voltage-lost-in-a-cable",
    "try-twelve-volts",
    "Kit reads 12 V across the supply but only 10 V across the sensor. Where should you look for the missing 2 V?"
  ],
  "reading-the-diamond": [
    "chapter",
    2,
    "voltage-controlled-voltage-source-vcvs",
    "try-reading-the-diamond",
    "Malia finds a diamond with an arrow inside. What can she tell about the source before Niko uncovers the label?"
  ],
  "damping-dial": [
    "chapter",
    8,
    "predict-the-waveform-from-the-roots",
    "try-damping-dial",
    "Mina doubles two resistance settings. Both circuits started at critical damping. Will they still respond the same way?"
  ],
  "memory-machine": [
    "chapter",
    7,
    "a-pulse-a-pause-and-a-return-to-the-starting-voltage",
    "try-memory-machine",
    "Can a smaller pulse undo a larger one? Watch the shaded input area and the output trace on the same time axis."
  ],
  "energy-deposit": [
    "chapter",
    6,
    "inductors-and-magnetic-field-energy",
    "try-energy-deposit",
    "Can two very different fields store exactly the same energy? Compare a charged capacitor with a current-carrying coil."
  ],
  "sensor-rescue": [
    "chapter",
    5,
    "use-a-follower-to-drive-the-chapter-3-load",
    "try-sensor-rescue",
    "Scout’s recorder cuts a sensor reading in half. Can an amplifier with a voltage gain of one restore it?"
  ],
  "how-many-node-equations": [
    "chapter",
    4,
    "choose-the-unknowns-that-match-the-circuit",
    "try-how-many-node-equations",
    "Lea counts four nodes. Does she need four equations to find the voltage at B? Trace the bottom wire first, then follow the arrow between A and B."
  ],
  "two-arrows": [
    "chapter",
    4,
    "worked-example--find-the-current-in-the-shared-resistor",
    "try-two-arrows",
    "Mina and Sol trace two clockwise meshes. Do their contributions add or subtract where the meshes share a resistor?"
  ],
  "same-load": [
    "chapter",
    4,
    "source-transformations",
    "try-same-load",
    "Kit wants to swap a power supply without changing a sensor reading. Keep your eye on the two probes. Which parts can move together?"
  ],
  "load-see": [
    "chapter",
    4,
    "finding-equivalent-resistance-at-a-port",
    "try-load-see",
    "Lea gets two measurements before she chooses a sensor. What can she learn from an open port and a simulated short? Keep the short circuit in the simulation."
  ],
  "source-between-unknowns": [
    "chapter",
    4,
    "known-mesh-currents-and-supermeshes",
    "try-source-between-unknowns",
    "If a source lies inside your outline, what information does it still give you? Help Mika and Kai finish two pairs of equations."
  ],
  "moving-ground": [
    "chapter",
    4,
    "solve-the-same-circuit-with-b-as-the-reference",
    "try-moving-ground",
    "Kai moves the ground symbol from C to B. Watch the ruler and decide which measurements change."
  ],
  "choose-the-recorder": [
    "chapter",
    3,
    "how-large-must-the-load-resistance-be",
    "try-choose-the-recorder",
    "Help Noa choose a recorder for a school weather station in Hawaiʻi. Which input will keep at least 95% of the original voltage? Will the same recorder work with a lower-power divider?"
  ],
  "which-branch": [
    "chapter",
    3,
    "work-backward-from-an-equivalent-resistance-to-an-interior-branch",
    "try-which-branch",
    "Lea’s console is missing one current reading. Which route draws more current at A? Then predict how much reaches the marked resistor at B."
  ],
  "circuit-disguise": [
    "chapter",
    3,
    "reduce-by-connections",
    "try-circuit-disguise",
    "Mina turns one resistor a quarter turn while the wires stay attached. Track the two ends of each resistor to decide what changed."
  ],
  "puppet-master": [
    "chapter",
    2,
    "dependent-sources-and-their-four-types",
    "try-puppet-master",
    "Echo’s diamond sets an output voltage. Can you predict what happens when the sensor changes sign?"
  ],
  "probe-swap": [
    "chapter",
    1,
    "give-each-measurement-a-reference",
    "walk-signs",
    "Kit has a positive battery reading. Jo asks for the voltage in the opposite direction. What should Kit change?"
  ],
  "battery-trial": [
    "chapter",
    1,
    "the-passive-sign-convention-and-absorbed-power",
    "self-check",
    "The battery is on trial. Watch the current probe and decide whether the defense has really changed the direction of power transfer.",
  ],
  "missing-milliamp": [
    "chapter",
    2,
    "kirchhoffs-current-law-kcl",
    "self-check",
    "A detective finds 3 mA entering junction A and 4 mA leaving. The last meter is blank. Decide which way the missing current flows.",
  ],
  "circuit-illusion": [
    "chapter",
    4,
    "thévenin-and-norton-equivalents",
    "walk-load",
    "A magician hides three different supplies behind a curtain. Can a sensor tell which one is connected using only its terminal voltage and current?",
  ],
  "impossible-elevator": [
    "chapter",
    5,
    "output-saturation-and-clipping",
    "walk-rails",
    "The Inverting Hotel has floors from −5 to +5. Predict where the elevator stops when its gain asks for a floor outside the building.",
  ],
  "frozen-switch": [
    "chapter",
    6,
    "capacitor-voltage-cannot-jump-instantaneously",
    "walk-plates",
    "Nova and Sol freeze two experiments at 2 ms. Watch the gold current arrow and the field inside each component. Which measurements can change abruptly?",
  ],
  "impatient-robot": [
    "chapter",
    7,
    "first-order-step-responses",
    "self-check",
    "Pip wants to log a sensor reading as soon as it powers up. Follow the voltage curve and decide when the reading is accurate enough.",
  ],
  "sensor-mystery": [
    "chapter",
    3,
    "predict-how-a-load-changes-a-divider",
    "walk-divider",
    "The weather station reads 6 V until Malia connects a sensor. Help her and Niko trace the new path from X to ground.",
  ],
  "one-volt-dash": [
    "chapter",
    8,
    "what-changes-when-only-the-series-resistance-changes",
    "self-check",
    "Each racer’s position shows capacitor voltage. Pick the first to reach 0.90 V without ever going above 1.00 V.",
  ],
  nodes: [
    "chapter",
    4,
    "node-voltage-method",
    "walk-nodes",
    "Count the arrows at A and B before writing either current balance.",
  ],
  meshes: [
    "chapter",
    4,
    "mesh-current-method",
    "walk-meshes",
    "Follow both clockwise walks. Keep the polarity marks fixed on the shared resistor.",
  ],
  thevenin: [
    "chapter",
    4,
    "thévenin-equivalent",
    "walk-thevenin",
    "Watch the sensor terminals as the supply changes. Decide which branch to remove for the open-port test.",
  ],
  "first-reading": [
    "lab",
    1,
    "part-a--investigate-the-starter",
    "lab-visual",
    "Find P and ground in the starter, then predict the meter reading before you run it.",
  ],
  "rc-cursors": [
    "lab",
    10,
    "part-a--investigate-the-starter",
    "lab-visual",
    "Follow both traces at the same instant. Decide where the clock for each response begins.",
  ],
  "op-amp": [
    "lab",
    8,
    "part-a--investigate-the-starter",
    "lab-visual",
    "Track the inverting output as the input increases. Watch for the first sign of saturation.",
  ],
  aladdin: [
    "lab",
    16,
    "part-ii--test-and-improve-your-house",
    "lab-visual",
    "Use this example to plan a fair comparison. Report the annual readings from your own Aladdin runs.",
  ],
};
// Original shorts use a cast, a visual transcript and an optional follow-up.
const shorts = {
  "switching-snapshots": {
    "order": -2,
    "style": "motion-comic",
    "format": "Motion comic",
    "action": "Double the capacitance",
    "followUp": "Sketch the switch in both positions. Circle the resistors the capacitor sees after the move, then explain which two voltage readings must match.",
    "credit": "ElevenLabs AI voice. Laura plays Mina.",
    "predictFirst": true,
    "replays": [
      "Replay the switch",
      "Replay the time constant"
    ],
    "visuals": {
      "0": "Three cards show the switch before the move, just after it and much later. The readings are out of order.",
      "1": "The switch blade connects A to the 0.60 V precharge contact. The capacitor’s positive reference is at A.",
      "2": "The blade moves to RUN. A 6 kΩ resistor leads to the 9 V supply and a 3 kΩ resistor leads to node 0.",
      "4": "Both of the first two cards show 0.60 V. Only the connection has changed at the switch.",
      "5": "At DC the capacitor branch carries zero current. A highlighted path follows the two divider resistors.",
      "6": "The lower resistor accounts for one third of the supply voltage. The last card reads 3.00 V.",
      "9": "The switch positions PRE and RUN are shown side by side.",
      "10": "In a copy of the RUN circuit, the capacitor is lifted out and a wire replaces the independent voltage source.",
      "11": "The ends of both resistors now meet the same pair of nodes. Their parallel resistance is 2 kΩ.",
      "12": "The time constant is 2 kΩ × 15 µF = 30 ms.",
      "13": "At 30 ms the rising curve reaches 2.12 V. A vertical arrow marks the remaining 0.88 V gap to 3 V."
    },
    "experiment": [
      "Does a larger capacitor change the final reading?",
      "Replace Mina’s 15 µF capacitor with a 30 µF capacitor precharged to the same 0.60 V. Keep the 9 V supply and both resistors. Predict the two endpoint voltages and the new time constant.",
      "The voltage starts at 0.60 V because the capacitor voltage is continuous. At steady state, the 6 kΩ and 3 kΩ resistors give 9 V × 3/9 = 3.00 V. Looking back from the capacitor with the source replaced by a wire gives 6 kΩ in parallel with 3 kΩ, or 2 kΩ. The time constant doubles to 2 kΩ × 30 µF = 60 ms. Both endpoints stay the same."
    ]
  },
  "two-ways-to-decay": {
    "order": -1,
    "style": "cyberpunk",
    "format": "Cyberpunk console",
    "action": "Change both resistors",
    "followUp": "Explain why the two traces look different on a millisecond clock and coincide when the horizontal axis counts time constants.",
    "credit": "ElevenLabs AI voice. Bella plays Lea.",
    "predictFirst": true,
    "replays": [
      "Replay the two clocks",
      "Replay the two curves"
    ],
    "visuals": {
      "1": "A circle identifies the 10 µF capacitor and its 30 kΩ discharge path. Its upper plate starts 4 V above the lower one.",
      "2": "A diamond marks the 120 mH coil. Current goes down through the coil and back up through the 30 Ω resistor.",
      "3": "Each reading is divided by its own starting value, giving a fraction with no units.",
      "4": "Both gauges show 36.8% after one time constant on their own clocks.",
      "5": "The RC panel shows τ = R × C. The RL panel shows τ = L / R. Question marks cover the times.",
      "6": "The coil’s clock reads 4 ms.",
      "7": "The capacitor’s clock reads 300 ms.",
      "8": "At the same 4 ms mark the capacitor is still at 3.95 V while the coil carries 73.6 mA.",
      "9": "The horizontal axis expands to 300 ms. The capacitor takes 75 times as long as the coil to reach the marked fraction.",
      "11": "On the t/τ axis the circle and diamond move together. At one tick each signal has 36.8% left.",
      "12": "At two ticks both signals have 13.5% left.",
      "13": "The two highlighted R terms change to 2R, one in the product and the other in the denominator."
    },
    "experiment": [
      "Which circuit slows down when both resistances double?",
      "Keep the 10 µF capacitor and 120 mH coil. Increase the RC resistance from 30 kΩ to 60 kΩ and the RL resistance from 30 Ω to 60 Ω. How long does each signal take to fall to about 37% of its initial value?",
      "Each reaches that fraction after one time constant. The capacitor takes 60 kΩ × 10 µF = 600 ms. The coil takes 0.120 H / 60 Ω = 0.002 s, or 2 ms. Increasing R makes RC larger and L/R smaller."
    ]
  },
  "coil-voltage": {
    "order": 1,
    "style": "steampunk-airship",
    "format": "Steampunk airship",
    "action": "Reverse the initial current",
    "followUp": "Keep the red probe at A and the black probe at 0. Explain how the resistor’s signed drop changes as the current crosses zero.",
    "credit": "ElevenLabs AI voice. Bella plays Val.",
    "predictFirst": true,
    "replays": [
      "Replay the voltage question",
      "Replay the zero crossing"
    ],
    "visuals": {
      "0": "The current needle starts at −0.100 A.",
      "1": "The reference arrow points down through the 96 mH coil from A to 0. The initial current flows up.",
      "2": "A 12 V supply and 24 Ω resistor replace the previous circuit. The current reading stays fixed at the switch.",
      "3": "The red probe touches A and the black probe touches 0. A question mark covers the voltage.",
      "4": "The clockwise path runs from 0 through the source to S, across the resistor to A and down through the coil.",
      "5": "Going from the negative source terminal to the positive terminal contributes −12 V to the sum of drops.",
      "7": "The resistor drop is 24 Ω × (−0.100 A) = −2.40 V.",
      "8": "The meter reads +14.4 V. The loop sum in volts is −12 − 2.40 + 14.4 = 0.",
      "9": "The current needle rises toward zero as the voltage needle falls.",
      "10": "At 0.729 ms the current reads 0 A. The coil voltage is covered.",
      "11": "At the crossing the voltmeter reads +12 V. The current slope is still +125 A/s.",
      "14": "At steady state the two needles indicate +0.500 A and 0 V."
    },
    "experiment": [
      "What if the old current points down?",
      "Keep the 12 V source, 24 Ω resistor and 96 mH coil. This time the coil current starts at +0.100 A from A to 0. What does the coil voltmeter read immediately after switching?",
      "The coil current stays at +0.100 A at the switch. Going clockwise, the resistor contributes +2.40 V. The signed loop sum in volts is −12 + 2.40 + vL = 0. The coil starts at +9.60 V. Reversing the initial current turns the resistor’s rise into a drop along the same path."
    ]
  },
  "charged-capacitor": {
    "order": 1,
    "style": "retro-vector",
    "format": "Retro vector",
    "action": "Halve the initial voltage",
    "followUp": "At the first voltage zero, explain how you can tell from the graph that the coil still holds energy.",
    "credit": "ElevenLabs AI voice. Harry plays Scout.",
    "predictFirst": true,
    "replays": [
      "Replay the two traces",
      "Replay the energy question"
    ],
    "visuals": {
      "0": "Two candidate traces have the same starting height and time scale. A slopes down immediately. B leaves the starting point horizontally.",
      "1": "The closed loop contains 60 Ω, 0.25 H and 100 µF with no source. The current arrow points into the capacitor’s upper plate.",
      "2": "The initial readings are +4 V and 0 A.",
      "4": "Trace B is selected. The coil and capacitor share one series current.",
      "6": "A ruler along the start of B is horizontal. Its slope is 0 V/s.",
      "7": "An upward arrow shows the actual current opposite the reference as the capacitor discharges.",
      "8": "A moving circle reaches 0 V at 13.84 ms. The tangent there slopes down.",
      "10": "The initial 800 µJ is shown beside the zero-voltage reading. The energy split is still hidden.",
      "11": "The current at that instant is approximately −15.2 mA.",
      "12": "A small band represents 29 µJ in the coil. The capacitor has zero stored energy.",
      "13": "Heat in the resistor accounts for the other 771 µJ.",
      "15": "Near the negative voltage minimum the capacitor again holds about 7.2 µJ."
    },
    "experiment": [
      "What changes if the capacitor starts at 2 V?",
      "Keep the same source-free loop, the 100 µF capacitor and zero initial current. Predict the starting slope and the stored energy when the initial voltage falls from 4 V to 2 V.",
      "The starting slope is still zero because it equals i(0)/C. The initial energy is ½ × 100 µF × (2 V)² = 200 µJ, or 0.200 mJ. Halving the voltage leaves one quarter of the original 0.800 mJ."
    ]
  },
  "critical-step": {
    "order": 2,
    "style": "cyberpunk",
    "format": "Cyberpunk console",
    "action": "Check the voltage at 10 ms",
    "followUp": "Trace the two factors in the remaining voltage gap. Explain how their initial rates of change cancel.",
    "credit": "ElevenLabs AI voice. Bella plays Lea.",
    "predictFirst": true,
    "replays": [
      "Replay the starting slope",
      "Replay the two factors"
    ],
    "visuals": {
      "0": "The 5 V step drives a 100 Ω resistor, 0.25 H coil and 100 µF capacitor in series.",
      "1": "The display lists 0 V on the capacitor and 0 A through the coil immediately before the step.",
      "2": "Curve A starts horizontally. Curve B climbs immediately. Both approach the same 5 V line.",
      "3": "The slope at the origin is the initial current divided by capacitance.",
      "5": "White tangent lines show why only A has the required starting slope. B would require 0.10 A immediately.",
      "6": "A vertical segment measures the gap between the capacitor voltage and 5 V.",
      "7": "The decay rate and natural frequency have the same numerical value, 200. Both characteristic roots are −200 per second.",
      "8": "A single exponential has an initial gap slope of −1000 V/s. The corrected gap in volts is 5(1 + 200t) exp(−200t) for t in seconds.",
      "9": "Both factors start at 1. Their starting slopes are +200 and −200 per second.",
      "11": "The product rule gives (+200) × 1 + 1 × (−200) = 0.",
      "13": "The 5 ms cursor divides 5 V into a 3.68 V gap and a 1.32 V capacitor reading.",
      "14": "At 40 ms only about 0.015 V of the gap remains."
    },
    "experiment": [
      "Is the capacitor halfway to 5 V at 10 ms?",
      "For the same critically damped series circuit, the gap to 5 V is 5(1 + 200t) exp(−200t) volts. Use t in seconds. Predict whether the capacitor has passed 2.50 V by 10 ms.",
      "Ten milliseconds is 0.010 s, so 200t = 2. The gap is 5 × 3 × exp(−2) ≈ 2.03 V. The capacitor reads 5.00 − 2.03 = 2.97 V, above halfway. The gap and the reading add to 5 V."
    ]
  },
  "single-crossing": {
    "order": 3,
    "style": "anime",
    "format": "Anime",
    "action": "Check the sign at 20 ms",
    "followUp": "Compare the magnitudes of the two contributions at the crossing. Which fades faster after that instant?",
    "credit": "ElevenLabs AI voices. Roger plays Kai and Bella plays Lea.",
    "predictFirst": true,
    "replays": [
      "Replay the crossing",
      "Replay the two terms"
    ],
    "visuals": {
      "0": "The trace drops below the horizontal zero line. Kai points to this single crossing.",
      "1": "Lea stops the trace before its later behavior is visible.",
      "2": "After source removal, 40 Ω, 1 H and 100 µF connect in parallel between A and 0. The initial voltage is +2 V and the coil current is zero.",
      "3": "A marker at 9.24 ms sits on the horizontal axis. The rest of the trace is covered.",
      "5": "The two roots are −50 and −200 per second. Both are real, negative and distinct.",
      "7": "The voltage is the sum of −(2/3) exp(−50t) and +(8/3) exp(−200t), in volts with t in seconds.",
      "8": "At zero time the coefficients add to 2 V.",
      "9": "At 9.24 ms the bars have equal lengths on opposite sides of zero. The contributions are about +0.42 V and −0.42 V.",
      "11": "The negative term has a 20 ms time constant. The positive term has a 5 ms time constant.",
      "12": "The magnitude ratio falls below 1 after the crossing.",
      "13": "The full trace has one negative minimum, then approaches zero from below."
    },
    "experiment": [
      "Could the positive term catch up again?",
      "With time in seconds, the contributions are (8/3) exp(−200t) V and −(2/3) exp(−50t) V. Find their sum at 20 ms. Then decide whether it can turn positive again.",
      "At 0.020 s the terms are about +0.0488 V and −0.2453 V. Their sum is about −0.196 V. The ratio of the positive magnitude to the negative magnitude is 4 exp(−150t). It is already below 1 and keeps shrinking, so the voltage approaches zero from below."
    ]
  },
  "current-step-stored-energy": {
    "order": 4,
    "style": "cel",
    "format": "Cel shading",
    "action": "Change the starting voltage",
    "followUp": "At 4 ms, distinguish the current reading from the slope of the current. Which one reaches zero?",
    "credit": "ElevenLabs AI voice. Sarah plays Noa.",
    "predictFirst": true,
    "replays": [
      "Replay the current direction",
      "Replay the minimum"
    ],
    "visuals": {
      "0": "The field recorder shows just two coil-current readings, 5 mA at the start and 20 mA after settling.",
      "2": "A source supplies 20 mA into A. The parallel branches are 50 Ω, 1 H and 100 µF. The voltage from A to 0 starts at −1 V.",
      "3": "A downward arrow marks the +5 mA coil current. The question asks which way its reading moves first.",
      "4": "The two common nodes are highlighted. The capacitor and coil have the same −1 V drop.",
      "5": "Dividing −1 V by 1 H gives an initial current slope of −1 A/s.",
      "6": "The current is positive while its slope is negative.",
      "7": "The upper plot shows voltage and the lower plot shows current. A shared cursor advances in milliseconds.",
      "8": "At 4 ms the voltage is zero. The current reading is covered.",
      "10": "The lower trace has a horizontal tangent at its minimum of 3.24 mA.",
      "11": "The time scale expands to 100 ms. The current approaches 20 mA while the voltage returns toward zero.",
      "13": "The recorder now includes a 4 ms sample between the two original readings."
    },
    "experiment": [
      "What if the capacitor polarity is reversed?",
      "Keep the current source at 20 mA after the step, the 1 H coil current initially at +5 mA downward and the voltage reference from A to 0. Start the capacitor at +1 V instead of −1 V. Does the coil current still fall first?",
      "The shared voltage puts +1 V across the coil. Dividing by 1 H gives an initial slope of +1 A/s, or +1 mA/ms. The reading starts at +5 mA and rises. The steady value is still 20 mA because the ideal coil carries the source current at DC."
    ]
  },
  "slope-current": {
    "order": -1,
    "style": "retro-vector",
    "format": "Retro vector",
    "action": "Try a faster voltage drop",
    "followUp": "At 2 ms, compare the voltage just before and just after the corner. Which feature of the voltage trace explains the change in current?",
    "credit": "ElevenLabs AI voice. Harry plays Scout.",
    "predictFirst": true,
    "replays": [
      "Replay the flat segment"
    ],
    "visuals": {
      "1": "The upper plate of the 2 µF capacitor is marked +. The reference arrow for current points into this plate.",
      "2": "The display shows i = C × slope. For each straight segment the slope is the voltage change divided by the elapsed time.",
      "3": "A vertical cursor lines up the two plots. Voltage rises from 1 V to 3 V between 0 and 2 ms.",
      "5": "The current trace is horizontal at +2 mA throughout the rise.",
      "6": "The two voltage segments meet at 3 V at 2 ms. The upward slope gives way to a downward slope.",
      "7": "From 2 to 6 ms the voltage falls from 3 V to 1 V. Its slope is −2 V / 4 ms = −0.5 V/ms.",
      "8": "The current changes from +2 mA just before 2 ms to −1 mA just after. It now flows out of the upper plate.",
      "9": "The voltage stays at 1 V from 6 to 8 ms. A question mark covers the corresponding interval on the current graph.",
      "11": "The cursor moves along the 1 V plateau. Directly below it, the current trace follows the 0 mA axis.",
      "12": "At 1 V the upper plate still holds +2 µC of charge.",
      "13": "The dashed violet line shows the same fall from 3 V to 1 V in half the time."
    },
    "experiment": [
      "What if the voltage drops twice as fast?",
      "Keep the 2 µF capacitor and the same current arrow. Let the voltage fall in a straight line from 3 V to 1 V in 2 ms instead of 4 ms. Predict the sign and magnitude of the current.",
      "The slope is (1 V − 3 V) / 2 ms = −1 V/ms. Multiplying by 2 µF gives −2 mA. The same 4 µC leaves the upper plate in half the time, so the current doubles in magnitude."
    ]
  },
  "coil-returns-energy": {
    "order": 1,
    "style": "blender",
    "format": "Blender 3D",
    "action": "Shorten the pulse",
    "followUp": "Keep the probes fixed. Explain how the current can still flow downward while its magnitude and the coil’s stored energy both decrease.",
    "credit": "ElevenLabs AI voices. Roger plays Kit and Bella plays Jo.",
    "predictFirst": true,
    "replays": [
      "Replay the power question",
      "Replay the energy question"
    ],
    "visuals": {
      "1": "The red probe stays on P at the top of the coil. The black probe stays on node 0 below it. Kit reads the voltage at P relative to 0.",
      "2": "The 30 mH winding has a downward current reference from P to 0. Its initial reading is +120 mA.",
      "3": "The highlighted path goes down the coil, along the bottom rail, up through the source and back to P on the top rail.",
      "4": "The 0.90 V source has its positive terminal at the bottom. For 2 ms the voltage at P relative to node 0 is −0.90 V.",
      "5": "The coil’s current arrow enters the terminal marked + for its voltage reference. The signed absorbed power is p = vi.",
      "7": "At the start, (−0.90 V) × (+120 mA) = −108 mW. The negative sign means the coil delivers power.",
      "9": "The display changes to a current plot with time in milliseconds. Its initial point is +120 mA.",
      "10": "The slope is −0.90 V / 0.030 H = −30 A/s. Over 2 ms the current changes by −60 mA.",
      "11": "The graph ends at +60 mA, above the zero line. The current direction is unchanged.",
      "13": "One of four equal squares remains lit. The stored energy is proportional to the square of the current.",
      "14": "The energy bars show 216 µJ at the start and 54 µJ at the end. The source receives the difference of 162 µJ."
    },
    "experiment": [
      "What if Jo stops the pulse after 1 ms?",
      "Start again at +120 mA in the 30 mH coil. Hold the same −0.90 V across the coil for just 1 ms. What current remains, and which way does it flow?",
      "The voltage and inductance are unchanged, so the slope stays at −30 A/s. In 0.001 s the current changes by −0.030 A, or −30 mA. Adding that change to +120 mA leaves +90 mA, still flowing downward from P to node 0."
    ]
  },
  "equate-inputs": {
    "order": -2,
    "style": "cyberpunk",
    "format": "Cyberpunk console",
    "action": "Reverse the input",
    "followUp": "With the switch open, trace the path from the source to N. What fixes the voltage at N now?",
    "credit": "ElevenLabs AI voice. Bella plays Lea.",
    "predictFirst": true,
    "visuals": {
      "1": "The upper input N carries the minus sign. The lower input P carries the plus sign and connects to ground.",
      "3": "The return path runs from the output through the switch and the 48 kΩ feedback resistor to N.",
      "4": "A rise at the output raises N while P stays at zero. The difference P − N shrinks.",
      "6": "With the switch closed, the inverting gain is −48 kΩ ÷ 12 kΩ = −4.",
      "7": "A +0.10 V signal requires −0.40 V at the output.",
      "8": "The −0.40 V reading lies between the supply limits of −5 V and +5 V.",
      "9": "The switch opens in the upper branch. The signal source is still connected to N through 12 kΩ.",
      "11": "The current in the input resistor is zero. Both ends of that resistor now read +0.10 V.",
      "12": "P − N = 0 V − 0.10 V. The output reaches the −5 V limit."
    },
    "experiment": [
      "Which supply limit will the output reach?",
      "Keep the switch open and P grounded. Change the signal from +0.10 V to −0.10 V. Find N first, then use the sign of P − N to predict the output.",
      "The ideal input draws no current, so the 12 kΩ resistor drops 0 V. N follows the source to −0.10 V. Now P − N = 0 V − (−0.10 V) = +0.10 V. The output reaches the positive rail, +5 V."
    ]
  },
  "output-direction": {
    "order": -1,
    "style": "motion-comic",
    "format": "Motion comic",
    "action": "Reverse the sensor voltage",
    "followUp": "The resistor values match. Point to the connection that changes the gain from −4 to +5.",
    "credit": "ElevenLabs AI voices. Roger plays Kai and Laura plays Mika.",
    "predictFirst": true,
    "visuals": {
      "2": "On the left, the sensor drives the upper (−) input through 12 kΩ. The lower (+) input is grounded.",
      "3": "On the right, the sensor drives the lower (+) input directly. The 12 kΩ resistor connects the upper (−) input to ground.",
      "4": "In each drawing the 48 kΩ resistor returns the output to the upper input.",
      "7": "On the left, current flows from the sensor toward the 0 V junction and then through the feedback resistor toward the output.",
      "8": "The inverting gain is −48 kΩ ÷ 12 kΩ = −4.",
      "10": "On the right, the 12 kΩ resistor takes 12/(48 + 12) = 1/5 of the output voltage.",
      "11": "The feedback divider must deliver the full input voltage at its tap. The output therefore has to be five times the input.",
      "12": "The left output reads −4 × (+0.36 V) = −1.44 V.",
      "13": "The right output reads +5 × (+0.36 V) = +1.80 V. Both outputs are within the ±5 V limits."
    },
    "experiment": [
      "What if the sensor goes negative?",
      "Apply −0.36 V to both circuits. Keep the resistors and ±5 V supplies unchanged. Predict the sign of each output before calculating its value.",
      "The left circuit reverses the sign. Its output is (−4) × (−0.36 V) = +1.44 V. The right circuit preserves the sign. Its output is (+5) × (−0.36 V) = −1.80 V. Both stay within the supply limits."
    ]
  },
  "two-sensors": {
    "order": 1,
    "style": "cel",
    "format": "Cel shading",
    "action": "Raise both readings",
    "followUp": "After Noa swaps the connections, identify the reading on the lower branch. Which reading gets subtracted from it?",
    "credit": "ElevenLabs AI voice. Sarah plays Noa.",
    "predictFirst": true,
    "replays": [
      "Replay the equal light test",
      "Replay the sensor swap"
    ],
    "visuals": {
      "1": "Orange reads 1.20 V and blue reads 1.24 V.",
      "3": "The recorder should read zero for two equal readings, even in bright light.",
      "5": "Orange enters the upper branch toward the (−) input. Blue enters the lower branch toward the (+) input.",
      "6": "Each resistor pair has the same ratio, 36 kΩ ÷ 12 kΩ = 3.",
      "7": "The output is three times the difference between the source voltages, taken as lower minus upper.",
      "8": "The original difference is 1.24 V − 1.20 V = +0.04 V.",
      "9": "The recorder reads +0.12 V.",
      "10": "The blue plug moves to the upper branch and the orange plug moves to the lower branch.",
      "12": "The new reading is 3 × (1.20 V − 1.24 V) = −0.12 V."
    },
    "experiment": [
      "What if both sensors get brighter?",
      "Leave the plugs swapped. The upper source reads 1.24 V and the lower source reads 1.20 V. Raise each reading by 0.10 V. Predict the new output.",
      "The lower source now reads 1.30 V and the upper source reads 1.34 V. The output is 3 × (1.30 V − 1.34 V) = −0.12 V. The equal increases cancel in the subtraction, so the recorder reading stays the same."
    ]
  },
  "thousand-times": {
    "order": -0.5,
    "style": "motion-comic",
    "format": "Motion comic",
    "action": "Convert the sleep current",
    "followUp": "Write a conversion factor that cancels mA. Check whether your result in amperes should be larger or smaller than the original number.",
    "credit": "ElevenLabs AI voices. Laura plays Mika and Roger plays Kai.",
    "predictFirst": true,
    "replays": [
      "Replay the meter reading",
      "Replay the conversion factor"
    ],
    "visuals": {
      "1": "Kai’s entry reads 18 A. Mika’s notebook shows 18 mA.",
      "3": "The meter photo reads 0.018 A. The two entries are shown beside it.",
      "6": "A blank fraction follows 18 mA. The denominator is highlighted.",
      "8": "The two mA labels cancel, leaving 18 divided by 1,000 in amperes.",
      "10": "A 4 V supply makes the difference visible in the power calculation."
    },
    "experiment": [
      "Finish the logger report",
      "The logger draws 2.5 mA while asleep. What number belongs in the A column? What power does it absorb from the same 4 V supply?",
      "Enter 0.0025 A. Multiply 2.5 mA by 1 A / 1,000 mA so the mA units cancel. The absorbed power is (4 V)(0.0025 A) = 0.010 W, or 10 mW. As a check, sleep mode should use less power than the 72 mW awake state."
    ]
  },
  "radio-message": {
    "order": 1,
    "style": "retro-vector",
    "format": "Retro vector",
    "action": "Extend the radio pulse",
    "followUp": "Sketch the pulse and shade just the area that one extra millisecond would add. What stays the same about the two ramps?",
    "credit": "ElevenLabs AI voice. Harry plays Scout.",
    "predictFirst": true,
    "visuals": {
      "2": "Current rises from 0 to 40 mA in 2 ms, stays at 40 mA for 3 ms and falls to zero in 1 ms.",
      "4": "Two triangles flank a rectangle under the current trace.",
      "7": "The middle interval adds 120 μC to the 40 μC from the first ramp.",
      "8": "Current is falling but remains positive. The accumulated charge continues to rise.",
      "11": "At a constant 3.3 V, 180 μC of charge corresponds to 594 μJ of energy."
    },
    "experiment": [
      "Extend the transmission",
      "Keep both ramps unchanged and hold 40 mA for one extra millisecond. How much extra charge moves? What is the new total?",
      "Only the rectangle grows. The extra area is (40 mA)(1 ms) = 40 μC. Add it to 180 μC to get 220 μC. The supply delivers an extra (3.3 V)(40 μC) = 132 μJ."
    ]
  },
  "four-drawings": {
    "order": -1,
    "style": "motion-comic",
    "format": "Motion comic",
    "action": "Change the actual current",
    "followUp": "Separate the reference arrow from the actual current. Explain to a classmate why a negative current reading can still mean positive absorbed power.",
    "credit": "ElevenLabs AI voices. Laura plays Mina and George plays Sol.",
    "predictFirst": true,
    "visuals": {
      "1": "A 3 kΩ resistor connects A at 6 V to B at 0 V. Its actual current flows from A to B.",
      "3": "The first arrow enters the terminal marked +. The two equations are v = Ri and p = vi.",
      "6": "With + still at A, the reference arrow points left. The signed current is −2 mA.",
      "8": "The arrow enters the negative terminal, so p = −vi = −(6 V)(−2 mA) = +12 mW.",
      "10": "With both references reversed, the current arrow enters + again. Both v and i are negative.",
      "12": "All four drawings give the same 12 mW of heating."
    },
    "experiment": [
      "Change the circuit this time",
      "Keep the 3 kΩ resistor. Change the supply so the actual current falls from 2 mA to 1 mA. Predict the new power and compare it with the original 12 mW.",
      "The voltage drop is (1 mA)(3 kΩ) = 3 V. The resistor absorbs (3 V)(1 mA) = 3 mW. Halving the current gives one quarter of the power because p = i²R. Reversing a reference arrow alone would leave the power unchanged."
    ]
  },
  "twelve-volts": {
    "order": 1,
    "style": "blender",
    "format": "Blender 3D",
    "action": "Try the longer lead",
    "followUp": "Draw the clockwise current arrow. Separately choose a clockwise walk. Starting at 0, mark each voltage rise or drop before writing the loop equation.",
    "credit": "ElevenLabs AI voice. Roger plays Kit.",
    "predictFirst": true,
    "replays": [
      "Replay the supply sign",
      "Replay the lead drop"
    ],
    "visuals": {
      "1": "The black probe stays at 0 while the red probe moves from S to X. The reading changes from +12.0 V to +10.0 V.",
      "3": "A clockwise arrow defines the reference current. A separate marker traces the loop in the same direction.",
      "5": "The walk starts at node 0 and crosses the supply from − to + to reach S.",
      "7": "The 20 Ω lead is marked + at S and − at X. The 100 Ω sensor has + at X and − at the return.",
      "9": "The voltage levels are 12 V at S, 10 V at X and 0 V at the reference node.",
      "10": "Using amperes and ohms, −12 + 20i + 100i = 0. The clockwise current is +0.100 A.",
      "13": "In volts, the signed drops give −12 + 2 + 10 = 0.",
      "14": "Kit replaces the 20 Ω lead with a 50 Ω lead. The probes stay at X and 0."
    },
    "experiment": [
      "Predict Kit’s new reading",
      "Keep the 12 V supply, 100 Ω sensor and ideal return. The longer lead has 50 Ω of resistance. What does Kit read with red at X and black at 0?",
      "With current in amperes and resistance in ohms, KVL gives −12 + 50i + 100i = 0. The current is 12 V / 150 Ω = 0.080 A. The sensor drops (100 Ω)(0.080 A) = 8.0 V, so Kit reads +8.0 V. The lead now drops 4.0 V. Check the signed sum in volts, −12 + 4 + 8 = 0."
    ]
  },
  "reading-the-diamond": {
    "order": 3,
    "style": "anime",
    "format": "Anime",
    "action": "Identify the fourth source",
    "followUp": "Name the output from the marks inside the symbol. Next identify the controlling quantity from the label. Say the control first when naming the source.",
    "credit": "ElevenLabs AI voices. Jessica plays Malia and Will plays Niko.",
    "predictFirst": true,
    "visuals": {
      "1": "The diamond’s label is covered. An arrow is visible inside the symbol.",
      "5": "A diamond denotes dependence. An arrow specifies current output, while + and − specify voltage output.",
      "7": "The label relates the output current to a voltage measured across the sensor.",
      "9": "A two-by-two chart separates the control variable from the output type.",
      "11": "Both the circle and the diamond contain arrows. Only the diamond depends on another circuit variable.",
      "13": "The last diamond contains + and −. Its label is five times a branch current."
    },
    "experiment": [
      "Sort Niko’s last symbol",
      "A diamond contains + and − and has the label 5iₓ. Which of the four dependent sources is it? If you replace only the polarity marks with an arrow, what changes?",
      "The control iₓ is a current. The + and − specify a voltage output, so this is a current-controlled voltage source (CCVS). An arrow changes the output to current. With the same controlling current, that makes it a current-controlled current source (CCCS)."
    ]
  },
  "damping-dial": {
    order: -1,
    "style": "steampunk-airship",
    "action": "Turn both dials down",
    "followUp": "Reset both circuits to critical damping, then turn each resistance down to half its critical value. Compare the two damping coefficients.",
    "format": "Steampunk airship",
    "credit": "ElevenLabs AI voices. Laura plays Mina and George plays Sol.",
    "predictFirst": true,
    "visuals": {
      "1": "On the left, a voltage source drives one series path through R, L and C. On the right, a current source feeds three branches across the same two nodes.",
      "2": "The two circuits have the same L and C, so they share a natural angular frequency of 200 rad/s.",
      "3": "Each circuit has L = 0.25 H and C = 100 µF. Both start at critical damping with 100 Ω in series and 25 Ω in parallel.",
      "4": "Mina turns both resistance dials clockwise. The series dial reaches 200 Ω and the parallel dial reaches 50 Ω.",
      "5": "The series coefficient R/(2L) rises from 200 to 400 per second.",
      "6": "The parallel coefficient 1/(2RC) falls from 200 to 100 per second.",
      "7": "For a 1 V step, the series trace shows capacitor voltage as a percentage of 1 V. For a 1 mA step, the parallel trace shows inductor current as a percentage of 1 mA.",
      "8": "The parallel current first peaks near 116% of its final value. The series voltage approaches 100% without crossing it.",
      "9": "The dials return to the critical settings. The next experiment halves both resistances."
    },
    "experiment": [
      "Reverse the experiment",
      "Reset to the two critical resistance values. With the same L and C, set the series resistance to 50 Ω and the parallel resistance to 12.5 Ω. Which step response now rings?",
      "The series coefficient is 50/(2 × 0.25) = 100 per second, below 200 per second, so the series response rings. The parallel coefficient is 1/(2 × 12.5 × 0.0001) = 400 per second, above 200 per second. Its response is overdamped."
    ]
  },
  "memory-machine": {
    "order": 2,
    "style": "retro-vector",
    "action": "Shorten the second pulse",
    "followUp": "Keep the first pulse and the pause. Change only the duration of the negative pulse. Use the output at the end of one interval to start the next.",
    "format": "Retro vector",
    "credit": "ElevenLabs AI voices. Laura plays Iris and George plays Theo.",
    "predictFirst": true,
    "visuals": {
      "1": "The 50 kΩ resistor feeds the upper (−) input. A 100 nF capacitor connects that input to the output above the op amp. The lower (+) input is grounded. RC is 5 ms and the output starts at +1 V.",
      "2": "The upper plot shows a +0.250 V pulse lasting 20 ms. The shaded area is +5 V·ms.",
      "3": "The gold output trace on the lower plot slopes down from +1 V to zero during the first pulse.",
      "4": "Both plots share the same time axis. The output holds at zero from 20 to 40 ms.",
      "5": "A negative rectangle extends from 40 to 80 ms. Its height has half the magnitude of the first pulse.",
      "6": "The two shaded rectangles have equal areas on opposite sides of zero. Their signed areas cancel.",
      "7": "The output rises from 0 to +1 V over 40 ms.",
      "9": "The second pulse now ends at 60 ms. The output trace stops at 40 ms so you can predict its next segment."
    },
    "experiment": [
      "A shorter return pulse",
      "The output at 40 ms is 0 V. Apply −0.125 V for only 20 ms, then return the input to zero. For RC = 5 ms, what output will the ideal integrator hold?",
      "The second area is (−0.125 V)(20 ms) = −2.5 V·ms. The change is −(−2.5 V·ms)/(5 ms) = +0.5 V. Starting from 0 V, the output reaches +0.5 V and stays there."
    ]
  },
  "energy-deposit": {
    "style": "steampunk-airship",
    "action": "Halve the coil current",
    "followUp": "Keep the 20 mH inductor and let the current decrease through a circuit that allows it to keep flowing. Separate the energy left in the field from the energy the coil delivers.",
    "format": "Steampunk airship",
    "credit": "ElevenLabs AI voices. Bella plays Val and Charlie plays Max.",
    "predictFirst": true,
    "visuals": {
      "1": "Cyan arrows point from the positive upper plate toward the negative lower plate. These arrows show electric field direction.",
      "2": "At 10 V the 2 µF capacitor stores 100 µJ.",
      "3": "Gold curves depict closed magnetic field lines passing through the coil and returning outside it.",
      "5": "The values convert to 0.020 H and 0.100 A.",
      "6": "The two airship gauges match. The capacitor and the coil each store 100 µJ.",
      "7": "Max moves the voltage lever from 10 V to 20 V while keeping the same capacitor.",
      "8": "At 20 V the meter reads 400 µJ. One block marks the original 100 µJ and three more show the added energy.",
      "9": "Back at the 20 mH coil, the current falls from 100 mA to 50 mA. Two blank readings ask how much energy stays and how much returns."
    },
    "experiment": [
      "Track the energy leaving the coil",
      "An ideal 20 mH coil stores 100 µJ at 100 mA. Its current falls to 50 mA. How much energy remains, and how much has the coil returned to the circuit?",
      "Halving current leaves (½)² = ¼ of the original energy. The coil retains 25 µJ and delivers 100 µJ − 25 µJ = 75 µJ to the rest of the circuit."
    ]
  },
  "sensor-rescue": {
    "style": "retro-vector",
    "action": "Change the recorder",
    "followUp": "Double the recorder resistance while keeping the ideal follower connected. Predict the output voltage and the current drawn by the recorder.",
    "format": "Retro vector",
    "credit": "ElevenLabs AI voices. Harry plays Scout and Sarah plays Noa.",
    "predictFirst": true,
    "visuals": {
      "1": "Two 6 kΩ resistors divide 12 V equally, placing X at 6 V with no recorder attached.",
      "2": "Connecting 3 kΩ directly across the lower resistor makes the lower pair 2 kΩ. X drops to 3 V.",
      "4": "The wire above the triangle connects output O to the upper (−) input. The sensor at X drives the lower (+) input. The +9 V and −9 V supply pins are separate from the feedback wire.",
      "6": "The ideal input takes 0 mA. Both X and the output now read 6 V.",
      "7": "The bars show 6 V with no load, 3 V with the recorder connected directly and 6 V with the follower.",
      "8": "The arrow through the 3 kΩ recorder points down from output O to ground. The recorder draws 2 mA.",
      "9": "The gold path runs from the positive supply through the amplifier to the recorder. The resistance dial then switches from 3 kΩ to 6 kΩ."
    },
    "experiment": [
      "Is the extra current still needed?",
      "Change the recorder from 3 kΩ to 6 kΩ. The divider resistors, feedback connection and supply voltages stay fixed. Find the new voltage and current at the recorder.",
      "The ideal follower still drives 6 V. At 6 kΩ the current drops to 6 V ÷ 6 kΩ = 1 mA. The divider still supplies no current to the amplifier input."
    ]
  },
  "how-many-node-equations": {
    order: -1,
    style: "cyberpunk",
    format: "Cyberpunk console",
    credit: "ElevenLabs AI voice. Bella plays Lea.",
    replays: ["Replay the count", "Replay the sign at B"],
    action: "Add a branch at B",
    followUp: "Why does the same current appear with opposite signs at A and B even though the arrow stays fixed?",
    visuals: {
      0: "A 12 V source connects node 0 to S. A 2 kΩ resistor connects S to A, a 4 kΩ resistor connects A to 0, and two 2 kΩ resistors connect A to B and B to 0.",
      1: "Three dots light up on one continuous wire. All three points belong to the reference node.",
      2: "The negative terminal is at 0 V. The positive terminal at S is at +12 V.",
      3: "With all four resistors still drawn, choose one, two, three or four unknown voltages.",
      4: "A and B remain unknown. Three branches meet at A. Only two meet at B, but keeping B lets us solve for its voltage directly.",
      5: "The arrows point from S to A for i₁, A to 0 for i₂, A to B for i₃ and B to 0 for i₄.",
      6: "At A, one arrow points in and two point out. The equation is +i₁ − i₂ − i₃ = 0.",
      7: "The shared arrow still points from A to B. Decide what sign to use for i₃ at B.",
      8: "At B, +i₃ − i₄ = 0. The arrowhead of i₃ points into B.",
      9: "Use V(A) and V(B) for the node voltages. With volts and kilohms, the terms give milliamps. At A, +(12 − V(A))/2 − V(A)/4 − (V(A) − V(B))/2 = 0. At B, +(V(A) − V(B))/2 − V(B)/2 = 0. Both rows use the voltage drop from A to B.",
      10: "At A, (+3 − 1.5 − 1.5) mA = 0. At B, (+1.5 − 1.5) mA = 0.",
      11: "A second 2 kΩ branch connects B to node 0. Its current arrow i₅ points down."
    },
    experiment: [
      "One more resistor at B",
      "Connect a second 2 kΩ resistor from B to node 0. Its current i₅ points down. How many node voltages are unknown now? Complete the current balance at B.",
      "There are still two unknown voltages. The added resistor joins existing nodes. B now has three branches, so it is an essential node. One current enters and two leave. At B, +i₃ − i₄ − i₅ = 0."
    ]
  },
  "two-arrows": {
    "order": 0,
    "style": "motion-comic",
    "format": "Motion comic",
    "credit": "ElevenLabs AI voices. Laura plays Mina and George plays Sol.",
    "action": "Flip only the probe arrow",
    "followUp": "Reverse the positive direction of the measurement. Leave every connection and both mesh arrows alone.",
    "predictFirst": true,
    "visuals": {
      "0": "Two clockwise arrows appear above a lab bench. Mina has added the currents and her meter disagrees.",
      "2": "A 4 kΩ resistor joins A to ground. A red arrow points from A down to ground.",
      "4": "Teal arrows trace the left loop clockwise. Its path runs down the middle branch.",
      "5": "Amber arrows trace the right loop clockwise. Its path runs up the same middle branch.",
      "6": "Mina and Sol walk past each other in opposite directions down the center of a court.",
      "7": "The left mesh current is 3.0 mA and the right mesh current is 1.5 mA. The meter reading is hidden for five seconds.",
      "8": "The meter displays +1.5 mA with a downward arrow. The subtraction appears beneath the circuit.",
      "10": "A is 6 V above ground. The 6 V drop divided by 4 kΩ gives 1.5 mA from A to ground.",
      "11": "The red probe arrow pivots upward. The circuit stays fixed and the meter display becomes a question mark."
    },
    "experiment": [
      "What happens if you reverse the probe?",
      "Now take the upward direction as positive. What does the meter read? Did any current change direction?",
      "The upward reading is 1.5 mA − 3.0 mA = −1.5 mA. Node A remains 6 V above ground. The current still flows downward through the 4 kΩ resistor."
    ]
  },
  "load-see": {
    style: "cyberpunk",
    format: "Cyberpunk console",
    order: 3,
    predictFirst: true,
    credit: "ElevenLabs AI voice. Bella plays Lea.",
    replays: ["Replay the open port", "Replay the simulated short"],
    action: "Try a 4 kΩ sensor",
    followUp: "Lea’s 10 kΩ sensor reads 5 V. Predict what will happen when she plugs in Kit’s 4 kΩ sensor.",
    visuals: {
      0: "Lea studies two empty measurement slots at the school monitoring station.",
      1: "The red terminal is P and the black terminal is 0. A 9 V source feeds P through 3 kΩ. A permanent 6 kΩ branch connects P to 0.",
      2: "The sensor is unplugged. The voltmeter spans P and 0.",
      3: "The open-port question offers 0 V, 6 V and 9 V.",
      4: "The voltmeter reads +6 V. The internal path through both resistors remains closed.",
      5: "A 1 mA current flows through the two resistors. The 6 kΩ branch drops 6 V.",
      6: "A wire replaces the meter in a simulation. Never short a real supply.",
      7: "Both ends of the 6 kΩ branch are at 0 V. The short bypasses that branch.",
      8: "An arrow through the simulated wire points from P to 0. Its current is hidden.",
      9: "The short carries 3 mA. The entire 9 V drops across 3 kΩ.",
      10: "The stored readings give 6 V ÷ 3 mA = 2 kΩ.",
      11: "The Thévenin model places 2 kΩ in series with 6 V. The Norton model puts 2 kΩ in parallel with a 3 mA source pointing toward P.",
      12: "A 10 kΩ sensor completes the series path. Its current is 0.5 mA.",
      13: "Both models read +5 V. In the Norton model, 2.5 mA returns through the internal resistor.",
      14: "The sensor changes to 4 kΩ and the new voltage is hidden."
    },
    experiment: [
      "Will the sensor voltage rise or fall?",
      "Keep the supply fixed. Replace the 10 kΩ sensor with 4 kΩ. Predict the new voltage from P to 0 and the current through the sensor.",
      "The voltage falls from 5 V to 4 V. In the Thévenin loop, take drops as positive. With current i in mA, the signed voltages give −6 + 2i + 4i = 0. That gives 1 mA through the sensor and a 4 V drop. The extra current increases the drop across the internal resistor from 1 V to 2 V."
    ],
  },
  "same-load": {
    style: "blender",
    format: "Blender 3D",
    order: 1.75,
    credit: "ElevenLabs AI voice. Roger plays Kit.",
    replays: ["Replay the source pair", "Replay the parallel branches"],
    action: "Try a 1 kΩ sensor",
    followUp: "Predict the new reading. Keep the red probe at P and the black probe at 0.",
    visuals: {
      0: "Kit, a yellow digital voltmeter, reads +4.00 V. A drum and removable resistors sit on the trainer.",
      1: "The red lead touches P and the black lead touches 0. A removable green 4 kΩ sensor connects between those terminals.",
      2: "A blue 6 kΩ resistor runs from P to 0 inside the supply.",
      3: "A 9 V source has its positive end at S. A horizontal 3 kΩ resistor leads from S to P. Kit highlights the two choices.",
      4: "A dashed line encloses just the 9 V source and the 3 kΩ resistor. Current travels up through the source and right through the resistor.",
      5: "The source drum turns over. The 3 kΩ resistor rotates from horizontal to vertical.",
      6: "The current source points up from 0 to P. The 3 kΩ resistor now spans the same terminals as the source.",
      7: "P lights up across the top and 0 across the bottom. The green sensor remains in its own socket.",
      8: "The 3 kΩ and 6 kΩ supply branches combine into 2 kΩ. The external sensor is still 4 kΩ.",
      9: "The drum turns again. The positive side of the 6 V source feeds P through a horizontal 2 kΩ resistor.",
      10: "Arrows trace a single clockwise loop through the supply and the sensor.",
      11: "Kit reads +4.00 V with the original 4 kΩ sensor still connected.",
      12: "The sensor rotates to show 1 kΩ. A question mark replaces the reading."
    },
    experiment: [
      "What will Kit read with a 1 kΩ sensor?",
      "Leave the 6 V source and its 2 kΩ series resistor in place. Predict both the current through the new sensor and its voltage drop.",
      "Kit reads +2 V. The loop carries 6 V ÷ (2 kΩ + 1 kΩ) = 2 mA. The 1 kΩ sensor drops 2 V and the internal 2 kΩ drops 4 V. Walking clockwise, the signed drops in volts give −6 + 4 + 2 = 0."
    ],
  },
  "source-between-unknowns": {
    "style": "motion-comic",
    "format": "Motion comic",
    "order": 1.5,
    "credit": "ElevenLabs AI voices. Laura plays Mika and Roger plays Kai.",
    "predictFirst": true,
    "replays": [
      "Replay the supernode",
      "Replay the supermesh"
    ],
    "action": "Reverse the source",
    "followUp": "Keep both mesh currents clockwise. Reverse the 1 mA current source and decide which equation changes.",
    "visuals": {
      "0": "Mika and Kai compare two circuits in an open notebook.",
      "1": "A 3 V source connects A on its positive side to B on its negative side. Neither terminal is grounded.",
      "2": "The unknown current j has a reference arrow from A to B.",
      "3": "A teal dashed boundary encloses both nodes and their voltage source. A 3 mA source sends current in. A 2 kΩ resistor from A and a 1 kΩ resistor from B each return to ground.",
      "4": "Call the two node voltages a and b in volts. KCL at the boundary gives +3 − a/2 − b/1 = 0 in mA. Which node is higher?",
      "5": "The plus mark on the A side gives a − b = 3 V.",
      "6": "A reads 4 V and B reads 1 V. The currents leaving through the resistors are 2 mA and 1 mA. The sum is +3 − 2 − 1 = 0 in mA.",
      "7": "A different circuit has a 9 V source at left, 1 kΩ and 2 kΩ across the top, and a 1 mA source pointing down along the shared branch. I₁ and I₂ point clockwise.",
      "8": "An amber path runs clockwise along the outside of both meshes, skipping the center branch.",
      "9": "The supply is a rise. With currents in mA, KVL around the perimeter gives −9 + I₁ + 2I₂ = 0 in volts.",
      "10": "Which of the two mesh arrows opposes the downward current source?",
      "11": "I₁ passes down the shared edge. I₂ passes up. Their difference I₁ − I₂ equals 1 mA.",
      "12": "The values 11/3 mA and 8/3 mA differ by 1 mA. Their voltage drops also add to 9 V.",
      "13": "The supernode pairs KCL with a voltage difference. The supermesh pairs KVL with a current difference.",
      "14": "Only the current source arrow turns upward. Both mesh arrows still point clockwise."
    },
    "experiment": [
      "Reverse a source",
      "The 1 mA source now points up. Keep the clockwise mesh arrows. Which equation changes, and what do the currents become?",
      "Only the source constraint changes. Taking down as positive, I₁ − I₂ = −1 mA. With currents in mA, perimeter KVL remains −9 + I₁ + 2I₂ = 0. Substitute I₁ = I₂ − 1 to get −10 + 3I₂ = 0. The currents are I₁ = 7/3 mA and I₂ = 10/3 mA. Their difference is −1 mA."
    ]
  },
  "moving-ground": {
    order: 1,
    "style": "anime",
    "action": "Make A the reference",
    "followUp": "Keep every connection intact. Change only the node used as zero, then check a different branch.",
    "format": "Anime",
    "credit": "ElevenLabs AI voices. Roger plays Kai and Bella plays Lea.",
    "predictFirst": true,
    "visuals": {
      "0": "At a sunlit lab bench, Kai sees the ground symbol move from C to B. The wires stay in place.",
      "2": "A starts at 4 V, B at 1 V and C at 0 V. The 3 V source has plus at A and minus at B.",
      "3": "Lea points to a brass ruler. On a voltage scale, A is four divisions above C and B is one division above C.",
      "4": "The zero mark slides up to B. The three node markers stay in place, with a 4 V bracket spanning A and C. The reading at C is hidden.",
      "6": "A now reads 3 V, B reads 0 V and C reads −1 V.",
      "7": "An arrow highlights the 2 kΩ branch from A to C. Its voltage drop remains 4 V, so the current is still 2 mA.",
      "9": "The ground symbol moves to A. An arrow marks the current from B to C through 1 kΩ."
    },
    "experiment": [
      "One last change of reference",
      "From the original readings of 4 V at A, 1 V at B and 0 V at C, choose A as zero. Find B and C. How much current still flows from B to C through 1 kΩ?",
      "Subtract 4 V from every original reading. B is at −3 V and C is at −4 V. The drop from B to C is (−3 V) − (−4 V) = 1 V. Dividing by 1 kΩ gives 1 mA from B to C."
    ]
  },
  "choose-the-recorder": {
    style: "cel",
    order: 4,
    format: "Cel shading",
    credit: "ElevenLabs AI voice. Sarah plays Noa.",
    replays: ["Replay the recorder choice", "Replay the battery challenge"],
    action: "Try a 120 kΩ input",
    followUp: "Both dividers produce 6.00 V with the recorder unplugged. Explain why the same recorder gives different readings when connected.",
    predictFirst: true,
    visuals: {
      0: "Noa holds a model of a recorder above her hand on the school rooftop. The display shows a question mark.",
      1: "Two 6 kΩ resistors span a 12 V supply. The open voltage from midpoint X to node 0 is 6.00 V.",
      2: "One of twenty segments represents the allowed 5% loss. Subtracting 0.30 V from 6.00 V gives a 5.70 V minimum.",
      3: "A has a 47 kΩ input. B has a 68 kΩ input. Five bars count down the first prediction.",
      4: "Both the lower resistor and the recorder input connect X to 0. For a given voltage, a higher input resistance draws less current.",
      5: "With recorder A the parallel pair is about 5.321 kΩ. The pointer stops at 5.64 V, below 5.70 V.",
      6: "With B the parallel pair is about 5.514 kΩ. The reading of 5.75 V clears the minimum.",
      7: "Both divider resistors change to 12 kΩ. The idle current drops from 1.00 to 0.50 mA. The second countdown asks whether B will still work.",
      8: "The open voltage is still 6.00 V. The 68 kΩ input makes the lower pair 10.20 kΩ and the midpoint falls to 5.51 V.",
      9: "Noa chooses the two 6 kΩ resistors with recorder B for tonight.",
      10: "The question mark returns for a 120 kΩ recorder and two 12 kΩ divider resistors."
    },
    experiment: [
      "Can we save power?",
      "Keep both 12 kΩ resistors. Predict whether a 120 kΩ input will keep the reading at or above 5.70 V.",
      "Yes. The lower pair is 12 × 120 ÷ (12 + 120) ≈ 10.91 kΩ. Voltage division gives about 12 V × 10.91 ÷ (12 + 10.91) ≈ 5.71 V. The divider still draws only 0.50 mA with the recorder unplugged."
    ]
  },
  "which-branch": {
    style: "cyberpunk",
    order: 2,
    format: "Cyberpunk console",
    credit: "ElevenLabs AI voice. Bella plays Lea.",
    replays: ["Replay prediction at A", "Replay prediction at B"],
    action: "Try the 10 V case",
    followUp: "Explain where the current splits a second time. Which resistors share that current?",
    predictFirst: true,
    visuals: {
      0: "Brackets mark one 6 kΩ resistor on the far right. Its current arrow points down from B into the positive terminal.",
      1: "A 15 V source feeds A through 2 kΩ. The direct route goes through 6 kΩ to node 0. The other passes through 3 kΩ to B, then offers two 6 kΩ paths to 0.",
      2: "Five bars count down while you choose the direct route, the route via B, or a tie.",
      3: "The original stays on the right. On the left, the two 6 kΩ resistors between B and 0 combine into 3 kΩ.",
      4: "Now the two 3 kΩ resistors on the route through B carry the same current. Their series resistance is 6 kΩ.",
      5: "Each route connects A to 0, so each has the same voltage drop. Each has 6 kΩ of resistance.",
      6: "The routes in parallel give 3 kΩ. Including the 2 kΩ feed gives 5 kΩ. The source supplies 15 V ÷ 5 kΩ = 3.00 mA.",
      7: "At A, (+3.00 − 1.50 − 1.50) mA = 0. Only the current going to the right reaches B.",
      8: "A second countdown asks for the current through just the marked resistor.",
      9: "The bar showing the current into B divides equally. At B, (+1.50 − 0.750 − 0.750) mA = 0.",
      10: "The marked resistor carries 0.750 mA downward, a quarter of the source current.",
      11: "The supply changes to 10 V. All resistors and connections stay the same. The marked reading disappears."
    },
    experiment: [
      "Change only the supply",
      "At 10 V, do the two routes leaving A still share current equally? Predict the downward current through the marked resistor before you check.",
      "Yes. Both routes still span A and 0 and each still has 6 kΩ of resistance. In parallel they give 3 kΩ. Add the 2 kΩ feed to get 5 kΩ. The source supplies 10 V ÷ 5 kΩ = 2.00 mA. Half reaches B, where the two equal resistors each carry 0.500 mA downward. Check at B with (+1.00 − 0.500 − 0.500) mA = 0."
    ]
  },
  "circuit-disguise": {
    order: 1,
    "style": "motion-comic",
    "action": "Check the open branch",
    "followUp": "Compare a change of position with a change of connection. Trace both ends from A and B before combining resistors.",
    "format": "Motion comic with 3D workbench",
    "credit": "ElevenLabs AI voices. Laura plays Mina and George plays Sol.",
    "predictFirst": true,
    "visuals": {
      "0": "Mina and Sol, two engineering students, examine a circuit on a 3D workbench. Brackets mark the green resistor.",
      "1": "A 6 kΩ resistor sits above a green 3 kΩ resistor. Gold leads connect one end of each resistor to A. Blue leads connect both other ends to B.",
      "2": "The green resistor slides right and rotates a quarter turn. Its gold lead stays attached at the top and its blue lead at the bottom.",
      "4": "Gold rings mark the left end of the 6 kΩ resistor and the top of the 3 kΩ resistor. Both connect to A.",
      "5": "Two blue markers pick out the ends that still connect to B.",
      "6": "With A at 6 V and B at zero, 1 mA flows through the 6 kΩ branch and 2 mA through the 3 kΩ branch.",
      "7": "Current I enters A and both branch currents leave. I − 1 mA − 2 mA = 0. The equivalent resistance is 6 V ÷ 3 mA = 2 kΩ.",
      "8": "With the supply removed, the blue lead lifts away from the lower end of the 3 kΩ resistor. A gap appears on the schematic."
    },
    "experiment": [
      "Lift one lead",
      "First, both resistors span A and B. Then the supply is removed and the green 3 kΩ resistor is disconnected at one end. What resistance is left between A and B?",
      "Only the 6 kΩ branch still connects A to B. The open branch carries no current. The resistance rises from 2 kΩ to 6 kΩ. Rotating the resistor alone left the original 2 kΩ unchanged."
    ]
  },
  "puppet-master": {
    order: 2,
    "style": "cyberpunk",
    "action": "Try the new load",
    "followUp": "Keep the control at −1 V and double the load resistance. Decide which quantities must stay fixed.",
    "format": "Cyberpunk console",
    "credit": "ElevenLabs AI voices. Charlie plays Echo and Sarah plays Rae.",
    "predictFirst": true,
    "visuals": {
      "1": "The plus and minus inside the diamond mark the reference polarity of a voltage source.",
      "2": "The label 3vₓ links the measured voltage at A to the output at B. The dashed guide is not a wire.",
      "4": "The diamond sets +6 V across 2 kΩ. The downward reference current is +3 mA.",
      "5": "The sensor changes to −1 V. The reference marks at A and B stay fixed.",
      "8": "The reference arrow points down while the actual current of 1.5 mA flows up."
    },
    "experiment": [
      "Change the load",
      "An ideal source sets the output to three times the control voltage. The control is −1 V and the new load is 4 kΩ. Predict the output and the signed downward load current.",
      "The source still sets 3 × (−1 V) = −3 V. The current is (−3 V) ÷ (4 kΩ) = −0.75 mA. It flows upward at half its previous magnitude."
    ]
  },
  "probe-swap": {
    order: -1,
    "style": "blender",
    "action": "Swap the voltage probes",
    "followUp": "First answer Kit’s sensor question. In the model, keep the current arrow fixed and move the positive probe from A to B. Which sign changes?",
    "format": "Blender 3D",
    "credit": "ElevenLabs AI voices. Roger plays Kit and Bella plays Jo.",
    "predictFirst": true,
    "visuals": {
      "1": "The left terminal is marked + and the right terminal is marked −.",
      "2": "With red on the left and black on the right, Kit displays +1.5 V.",
      "5": "The possible readings are +1.5 V, 0 V and −1.5 V.",
      "6": "The probes cross while the cell stays fixed. The display clears during the swap and reads −1.5 V on contact.",
      "9": "The meter subtracts the black probe’s 1.5 V from the red probe’s 0 V.",
      "11": "Both contacts use the same return. A is at 1 V and B is at 3 V."
    }
  },
  "battery-trial": {
    style: "anime",
    format: "Anime",
    credit: "ElevenLabs AI voices. George plays the judge, Sarah the prosecutor and Callum the defense attorney.",
    action: "Try the battery self-check",
    followUp: "Keep the arrow pointing into the positive terminal. Compare +20 mA with −20 mA. How is this different from turning the probe around?",
    visuals: {
      2: "The battery is marked + at the top. The arrow points into that terminal. At 5 V and +20 mA, the absorbed power is +100 mW.",
      3: "The gold reference arrow reverses as the attorney turns the probe. The voltage leads stay fixed.",
      6: "The dots on the green arrow show actual current entering the top terminal. The gold reference arrow points up, in the opposite direction.",
      8: "For the arrow entering the minus terminal, absorbed power is −vi. The calculation is −(5 V)(−20 mA) = +100 mW.",
      10: "The four signed pairs are (+5 V, +20 mA), (+5 V, −20 mA), (−5 V, +20 mA) and (−5 V, −20 mA). Use vi, −vi, −vi and vi respectively. All give +100 mW.",
      12: "The probe points into + again. This time the moving dots reverse.",
    },
  },
  "missing-milliamp": {
    style: "pixel",
    format: "Pixel art",
    credit: "ElevenLabs AI voices. Brian plays the detective and Lily the dispatcher.",
    action: "Solve the junction case",
    followUp: "Choose 15 V in the self-check to recreate the case. Then try 9 V. Why does the sign of the device current change even though its arrow stays fixed?",
    visuals: {
      3: "On the junction map, 3 mA enters A from the west and 4 mA leaves to the east. The pink reference arrow points south, away from A.",
      8: "The signed node equation is +3 mA − 4 mA − iₓ = 0.",
      10: "The pink reference arrow still points south. The moving dot travels north into A. A reading of −1 mA means 1 mA enters the node.",
      12: "The reference arrow turns around while the moving dots continue north.",
    },
  },
  "circuit-illusion": {
    order: 2,
    style: "pixel",
    format: "Pixel art",
    credit: "ElevenLabs AI voices. Charlie plays the magician and Laura the skeptic.",
    action: "Swap the supplies",
    followUp: "Try the 1 kΩ load. Predict the sensor voltage, switch among all three supplies and compare their source currents. Which readings stay the same?",
    visuals: {
      1: "A 9 V source feeds a 3 kΩ series resistor. A 6 kΩ resistor and the 2 kΩ sensor connect from P to ground.",
      3: "The curtain lifts to reveal a 6 V source and a 2 kΩ series resistor. The gold sensor stays connected. The sensor still draws 1.5 mA at 3 V.",
      5: "A 3 mA source in parallel with 2 kΩ gives the same load readings.",
      7: "Changing the load to 4 kΩ gives 4 V and 1 mA in all three cases.",
      9: "With the sensor removed, the divider gives 9 V × 6/(3 + 6) = 6 V.",
      10: "The short is a calculation on the diagram. It puts both ends of the 6 kΩ branch at 0 V.",
      12: "With a 2 kΩ load the three source currents are 2 mA, 1.5 mA and 3 mA. All three load currents are 1.5 mA.",
    },
  },
  "impossible-elevator": {
    style: "anime",
    format: "Anime",
    credit: "ElevenLabs AI voices. Will plays the operator and Jessica the rider.",
    action: "Move the input slider",
    followUp: "Set the input to −2 V. Compare the dashed prediction with the actual output. What happens to the voltage at the inverting input?",
    visuals: {
      2: "An input of +0.50 V requests −2.00 V. The elevator moves down.",
      4: "An input of −0.75 V takes the car to +3 V.",
      7: "The solid car marked OUT stops at −5 V. A ghost car marked ASK continues to the requested −7.20 V below the lower rail.",
      10: "With 12 kΩ at the input and 48 kΩ in feedback, the inverting input reaches +0.44 V when the input is +1.80 V.",
      11: "The requested waveform continues above +5 V and below −5 V. The actual trace flattens at each limit.",
    },
  },
  "frozen-switch": {
    style: "pixel",
    format: "Pixel art",
    credit: "ElevenLabs AI voices. Alice plays Nova and Eric plays Sol.",
    action: "Try the capacitor",
    followUp: "Compare 2 ms⁻ with 2 ms⁺ on both models. Identify the trace that jumps and the trace that changes slope. Explain why a finite input needs time to change stored energy.",
    visuals: {
      2: "The positive and negative signs stay on the plates of a 2 µF capacitor. Cyan arrows show its electric field.",
      6: "The gold arrow reverses as the current steps from +2 mA to −1 mA. The capacitor voltage stays at 3 V at the switch. Its slope changes from +1 V/ms to −0.5 V/ms.",
      7: "The first 2 ms add 4 µC of charge. The next 4 ms remove 4 µC, bringing the voltage back to 1 V.",
      8: "A 20 mH coil replaces the plates. Cyan loops depict its magnetic field.",
      11: "The voltage steps from +1 V to −0.5 V. The current remains at 150 mA at the switch and then falls at 25 mA/ms.",
      12: "Two columns align the current and voltage plots at 2 ms. The capacitor voltage and inductor current have no break.",
    },
  },
  "impatient-robot": {
    style: "anime",
    format: "Anime",
    credit: "ElevenLabs AI voices. Liam plays Pip and Matilda the engineer.",
    action: "Test Pip’s timing",
    followUp: "Choose 60 ms in the self-check. Predict the voltage to two decimal places. Would you accept that reading with a 10% tolerance? What about 1%?",
    visuals: {
      1: "Pip logs 0.00 V at switch-on.",
      3: "A 5 V step drives a 10 µF capacitor through 2 kΩ. The time constant is 20 ms.",
      6: "The first point is 3.16 V at 20 ms. The unfilled gap to 5 V is about 36.8% of its original size.",
      8: "At 40 ms the reading is 4.32 V. The brackets show the gap to 5 V shrinking from 1.84 V at 20 ms to 0.68 V at 40 ms.",
      10: "A close-up meter spans 4.70 V to 5.00 V. A gold line marks the 4.95 V minimum for a 1% tolerance. The 60 ms reading of 4.75 V falls short.",
      11: "The marker crosses the gold line. At 100 ms, or five time constants, the meter reads 4.97 V and Pip logs the measurement.",
    },
  },
  "sensor-mystery": {
    order: 3,
    style: "anime",
    format: "Anime",
    credit: "ElevenLabs AI voices include Jessica as Malia and Will as Niko.",
    action: "Try the divider",
    followUp: "Predict what happens to X if the sensor resistance increases from 3 kΩ to 12 kΩ. Test both settings. Which two branches still share both endpoints?",
    visuals: {
      0: "A meter reads between X and ground. Its display changes from 6.00 V to 3.00 V when the sensor connects.",
      2: "A 12 V source feeds two 6 kΩ resistors in series. X is their midpoint. The bottom of the lower resistor is grounded.",
      6: "The two paths below X are replaced by a single 2 kΩ resistor. The upper 6 kΩ resistor stays in place.",
      8: "Walking up through the source and down through the resistors gives −12 V + 9 V + 3 V = 0.",
    },
  },
  "one-volt-dash": {
    style: "pixel",
    format: "Pixel art",
    credit: "ElevenLabs AI voices include Chris as the announcer, Harry as Zip, Sarah as Glide and Callum as Tank.",
    action: "Try the damping self-check",
    followUp: "Now allow overshoot. Which racer gets to 0.90 V first? In the self-check, choose that racer’s series resistance and predict the damping class. Use the trace to explain your pick.",
    visuals: {
      0: "Each series circuit has a 0.25 H inductor and a 100 µF capacitor. The input steps from 0 V to 1 V. Initial current and capacitor voltage are zero.",
      1: "The three lanes share a voltage scale. The checkered line marks 0.90 V and the overshoot boundary is 1.00 V.",
      5: "Zip reaches 0.90 V at 8.34 ms. The 20 Ω trace rises above 1 V and oscillates around it.",
      6: "The 100 Ω trace reaches 0.90 V at 19.45 ms and approaches 1 V from below.",
      7: "The 250 Ω trace reaches 0.90 V at 56.23 ms and also approaches 1 V from below.",
    },
  },
};
const shortTitles = {
  "circuit-illusion": "Circuit Break · The Great Circuit Illusion",
  nodes: "Node voltage",
  meshes: "Mesh current",
  thevenin: "Source transformations and Thévenin",
};
const related = {
  "chapter-1": ["give-each-measurement-a-reference", "first-reading"],
  "chapter-4": ["worked-example--transform-the-source-in-a-bias-supply", "thevenin"],
  "chapter-5": ["worked-example--when-the-virtual-ground-moves", "op-amp"],
  "chapter-6": ["worked-example--charge-and-energy-in-a-sample-and-hold-capacitor", "rc-cursors"],
  "chapter-7": ["measure-the-time-constant-on-the-voltage-trace", "rc-cursors"],
  "lab-2": ["read-first", "missing-milliamp"],
  "lab-8": ["read-first", "impossible-elevator"],
  "lab-10": ["read-first", "impatient-robot"],
  "lab-11": ["read-first", "frozen-switch"],
  "lab-3": ["read-first", "sensor-mystery"],
  "lab-15": ["read-first", "one-volt-dash"],
  "lab-4": ["read-first", "nodes"],
  "lab-5": ["read-first", "meshes"],
  "lab-6": ["read-first", "thevenin"],
};
const clock = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");

const playlist = "https://www.youtube.com/playlist?list=PLOwHQTrtBDe4";
const walkthroughPlaylist = "https://www.youtube.com/playlist?list=PLAyEfXC6FcNk";
const youtubeIds = new Set();
export const videos = JSON.parse(fs.readFileSync(source("index.json"), "utf8")).map((row) => {
  if (!/^[A-Za-z0-9_-]{11}$/.test(row.youtube ?? "") || youtubeIds.has(row.youtube))
    throw new Error("Missing, invalid or duplicate YouTube ID for " + row.slug);
  youtubeIds.add(row.youtube);
  const [kind, number, heading, figure, prompt] = placement[row.id];
  const label = (kind === "chapter" ? "Chapter " : "Week ") + number;
  const vtt = fs.readFileSync(source(row.slug + ".vtt"), "utf8").replaceAll("\r", "");
  const cues = vtt
    .trim()
    .split(/\n\n+/)
    .slice(1)
    .map((cue) => {
      const [range, ...lines] = cue.split("\n");
      const [start, end] = range
        .split(" --> ")
        .map((time) => time.split(":").reduce((total, n) => 60 * total + Number(n), 0));
      if (!(0 <= start && start < end && end <= row.seconds) || !lines.length)
        throw new Error("Invalid captions in " + row.slug);
      return { start, end, text: lines.join(" ") };
    });
  if (
    cues.at(-1)?.end < row.seconds - 3 ||
    ![row.pause, row.secondPause].filter(Number.isFinite).every((pause) =>
      cues.some((q) => q.start <= pause && q.end >= pause + 4.8))
  )
    throw new Error("Check the prediction and final cue in " + row.slug);
  const sections = row.parts.map((start, i) => {
    const until = row.parts[i + 1] ?? row.seconds;
    const text = cues
      .filter((cue) => cue.start >= start - 0.02 && cue.start < until - 0.02)
      .map((cue) => cue.text)
      .join(" ");
    if (!text) throw new Error("Empty transcript in " + row.slug);
    return { start, text };
  });
  if (sections.map((s) => s.text).join(" ") !== cues.map((c) => c.text).join(" "))
    throw new Error("Missing transcript passage in " + row.slug);
  return {
    ...row,
    shortFilm: shorts[row.id],
    kind,
    number,
    label,
    heading,
    figure,
    prompt,
    sections,
    short: shortTitles[row.id] ?? row.title,
    runtime: clock(row.seconds),
    cues,
  };
});

const target = (lesson, chapters, labs, route, relative) => {
  const list = lesson.kind === "chapter" ? chapters : labs;
  const item = list.find((page) => page.number === lesson.number);
  return relative(route, item.route) + "#video-" + lesson.id;
};

export function videoDirectory(chapters, labs, route, relative, esc) {
  const animations = videos.filter((v) => v.shortFilm).sort((a, b) => a.number - b.number || byLessonOrder(a, b));
  const walkthroughs = ["first-reading", "nodes", "meshes", "thevenin", "op-amp", "rc-cursors", "aladdin"]
    .map((id) => videos.find((v) => v.id === id));
  const card = (lesson) => {
    return `<a class="video-index-item"${lesson.shortFilm ? ` data-break="${lesson.shortFilm.style}"` : ""} href="${target(lesson, chapters, labs, route, relative)}">
      <span class="video-index-icon" aria-hidden="true">▶</span>
      <span><small>${lesson.label}${lesson.shortFilm ? " · " + esc(lesson.shortFilm.format) : ""}</small>${esc(lesson.title)}</span><time datetime="PT${lesson.seconds}S">${lesson.runtime}</time></a>`;
  };
  return `<section class="guide-block" id="videos"><h2>Video library</h2>
    <p>Use the five-second pause to make a prediction. Replay the question or jump to a moment in the transcript, then test your reasoning on the page.</p>
    <p>Videos need an internet connection. You can read the transcripts and try the activities without streaming.</p>
    <p>Captions below the video are off by default. If YouTube captions cover a circuit label, turn off <strong>CC</strong> inside the player and select <strong>CC below</strong> to read them under the diagram. In full screen, use YouTube’s own caption control.</p>
    <h3>Circuit Break</h3>
    <p>Choose a story to watch with its practice activity, or <a href="${playlist}" target="_blank" rel="noopener">watch the Circuit Break playlist on YouTube</a>.</p>
    <div class="video-index">${animations.map(card).join("")}</div>
    <h3>Worked examples and lab walkthroughs</h3>
    <p>Choose a lesson to follow along in the textbook, or <a href="${walkthroughPlaylist}" target="_blank" rel="noopener">watch all seven walkthroughs on YouTube</a> in course order.</p>
    <div class="video-index">${walkthroughs.map(card).join("")}</div></section>`;
}

function sensorCheck() {
  return '<p><a href="#walk-transform">Select 1 kΩ in the source transformation</a> and step through all six drawings. Does the reading change when you switch the supply?</p>' +
    '<p>Then select 2 kΩ to match <a href="#video-circuit-illusion">The Great Circuit Illusion</a>. Which change affected the reading?</p>';
}

function loadCheck() {
  return '<p>Check with Norton. Count currents into P as positive. In mA, +3 − v/2 − v/4 = 0 gives v = 4 V. The internal branch carries 2 mA and the sensor carries 1 mA.</p>' +
    '<p><a href="#walk-load">Select 4 kΩ and compare all three supplies</a>. Switch back to 10 kΩ to check Lea’s first reading. You can also <a href="#walk-thevenin">retrace both port measurements</a>.</p>';
}

function sourceDirection() {
  return '<fieldset class="node-balance source-direction" hidden>' +
    '<legend>Compare the two source directions</legend>' +
    '<label><input type="radio" name="source-sign" value="down"> ↓ Original</label>' +
    '<label><input type="radio" name="source-sign" value="up" checked> ↑ Reversed</label>' +
    '<output aria-live="polite"></output></fieldset>' +
    '<p>Compare <a href="#video-two-arrows">reversing a probe</a> with reversing a source. Which one changes the physical currents?</p>' +
    '<p>Review the <a href="#worked-supernode--a-floating-voltage-source">supernode calculation</a> or follow the <a href="#worked-supermesh--a-shared-current-source">supermesh calculation</a>.</p>';
}

function probeReading() {
  return '<fieldset class="node-balance probe-reading" hidden>' +
    '<legend>Choose the positive direction of the probe</legend>' +
    '<label><input type="radio" name="probe-sign" value="down"> ↓ A to ground</label>' +
    '<label><input type="radio" name="probe-sign" value="up" checked> ↑ Ground to A</label>' +
    '<output aria-live="polite"></output></fieldset>' +
    '<p><a href="#video-meshes">Trace the two mesh currents</a> or <a href="#video-how-many-node-equations">check the same circuit using node voltages</a>.</p>';
}

function nodeBalance() {
  return `<fieldset class="node-balance" hidden>
    <legend>What goes in the blank? &nbsp; +i₃ − i₄ ____ = 0</legend>
    <label><input type="radio" name="branch-at-b" value="in"> +i₅</label>
    <label><input type="radio" name="branch-at-b" value="out"> −i₅</label>
    <label><input type="radio" name="branch-at-b" value="none"> No new term</label>
    <output aria-live="polite"></output>
  </fieldset>`;
}

function nodeSolution() {
  return `<p>Each downward resistor has the same voltage drop V<sub>B</sub>. In volts and kilohms, the new equation at B is</p>
    <p><strong>(V<sub>A</sub> − V<sub>B</sub>)/2 − V<sub>B</sub>/2 − V<sub>B</sub>/2 = 0.</strong></p>
    <p>Multiply by 2 to get V<sub>A</sub> − 3V<sub>B</sub> = 0. The equation at A keeps its original form. Multiplying it by 4 gives 24 − 5V<sub>A</sub> + 2V<sub>B</sub> = 0.</p>
    <p>Substitute V<sub>A</sub> = 3V<sub>B</sub> into that equation. Now 24 − 13V<sub>B</sub> = 0, so V<sub>B</sub> = 24/13 V ≈ 1.85 V and V<sub>A</sub> = 72/13 V ≈ 5.54 V. Both voltages fell when we added the load.</p>
    <p><a href="#video-nodes">Work through the original circuit step by step</a> to see where the equation at A comes from.</p>`;
}

function recorderComparison(next) {
  return `<div class="recorder-comparison" hidden>
    <fieldset><legend>Resistance of each divider resistor</legend>
      <label><input type="radio" name="recorder-divider" value="6"> 6 kΩ</label>
      <label><input type="radio" name="recorder-divider" value="12" checked> 12 kΩ</label>
    </fieldset>
    <label for="recorder-load">Recorder input · <strong id="recorder-ohms">120 kΩ</strong></label>
    <input id="recorder-load" type="range" min="1" max="160" step="1" value="120">
    <div class="recorder-presets">
      <button type="button" data-load="47">47 kΩ</button>
      <button type="button" data-load="68">68 kΩ</button>
      <button type="button" data-load="120">120 kΩ</button>
    </div>
    <output for="recorder-load" aria-live="polite"></output>
    <p>Try to find the smallest input that passes with each divider. In Chapter 5, <a href="${next}">The Sensor Rescue</a> shows how a voltage follower can help when the recorder draws too much current.</p>
  </div>`;
}

function player(lesson, route, relative, esc, chapters, labs) {
  const src = relative(route, "media/videos/" + lesson.slug);
  const key = "video-" + lesson.id;
  const watch = "https://www.youtube.com/watch?v=" + lesson.youtube;
  const at = time => watch + "&amp;t=" + Math.floor(time) + "s";
  const film = lesson.shortFilm;
  const coil = lesson.id === "frozen-switch" ? lesson.parts[8] : null;
  const paragraphs = lesson.sections
    .map(
      ({ start, text }, i) =>
        `<p><a class="lesson-seek" href="${at(start)}" target="_blank" rel="noopener" data-time="${Math.max(0, start - 0.08).toFixed(2)}" aria-label="Play section ${i + 1} at ${clock(start)}">${clock(start)}</a> ${esc(text)}${film?.visuals[i] ? ` <em class="lesson-scene">${esc(film.visuals[i])}</em>` : ""}</p>`,
    )
    .join("");
  // Timestamp links also work when JavaScript is off or a chapter opens via file://.
  return `<section id="${key}" class="video-lesson"${film ? ` data-break="${film.style}"` : ""} aria-labelledby="${key}-title">
    <header><div class="lesson-kicker">${film ? `Circuit Break <span>·</span> ${film.format}` : "Video walkthrough"} <span>·</span> ${lesson.runtime}</div>
      <strong id="${key}-title">${esc(lesson.title)}</strong>
      <p>${esc(lesson.prompt)}</p></header>
    <div class="lesson-player" data-youtube="${lesson.youtube}" data-cues="${esc(JSON.stringify(lesson.cues))}">
      <a class="lesson-poster" href="${watch}" target="_blank" rel="noopener" data-time="0" aria-label="Play ${esc(lesson.title)} using YouTube">
        <img src="${src}.jpg" width="960" height="540" loading="lazy" alt="">
        <span><svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2L18 10 5 18Z" fill="currentColor"/></svg>Play video</span>
      </a>
    </div>
    <p class="lesson-status" role="status" hidden></p>
    ${film ? `<p class="lesson-follow"><strong>After watching</strong> ${esc(film.followUp)}</p>\n    ` : ""}<div class="lesson-actions">
      <a href="${at(lesson.replay)}" target="_blank" rel="noopener" data-time="${lesson.replay}">${esc(film?.replays?.[0] ?? "Replay prediction")}</a>${lesson.secondReplay ? `
      <a href="${at(lesson.secondReplay)}" target="_blank" rel="noopener" data-time="${lesson.secondReplay}">${esc(film.replays[1])}</a>` : ""}
      <a class="lesson-try" href="#${lesson.figure}"${lesson.kind === "chapter" ? " hidden" : ""}>${film?.action ?? "Try the figure"}</a>${coil == null ? "" : `
      <a class="lesson-try" href="#walk-coil" hidden>Try the inductor</a>
      <a href="${at(coil)}" target="_blank" rel="noopener" data-time="${coil}">Replay the coil</a>`}
      <a class="lesson-watch" href="${watch}" target="_blank" rel="noopener">Watch on YouTube <span aria-hidden="true">↗</span></a>
    </div>
    <details><summary>Transcript and captions</summary>
      <div class="lesson-text"><p class="lesson-credit">${film?.credit ?? "Narrated with the ElevenLabs Mentor AI voice."} <a href="${src}.vtt" download>Download captions</a></p>${paragraphs}</div>
    </details>
  </section>${film?.experiment ? `
  <div class="lesson-experiment" id="${lesson.figure}">
    <strong>${esc(film.experiment[0])}</strong>
    <p>${esc(film.experiment[1])}</p>
    ${lesson.id === "how-many-node-equations" ? nodeBalance() : ""}<details><summary>Check your prediction</summary><p>${esc(film.experiment[2])}</p>${lesson.id === "how-many-node-equations" ? nodeSolution() : lesson.id === "two-arrows" ? probeReading() : lesson.id === "same-load" ? sensorCheck() : lesson.id === "load-see" ? loadCheck() : lesson.id === "source-between-unknowns" ? sourceDirection() : lesson.id === "choose-the-recorder" ? recorderComparison(target(videos.find(v => v.id === "sensor-rescue"), chapters, labs, route, relative)) : ""}</details>
  </div>` : ""}`;
}

function insert(body, id, fragment, beforeParagraph = false) {
  const found = body.match(new RegExp('(<h[234] id="' + id + '">[^]*?</h[234]>)(?:\\s*<p>[^]*?</p>)?'));
  if (!found) throw new Error("Missing video placement at " + id);
  const i = found.index + (beforeParagraph ? found[1] : found[0]).length;
  return body.slice(0, i) + "\n" + fragment + body.slice(i);
}

function byLessonOrder(a, b) {
  return (a.shortFilm?.order ?? 0) - (b.shortFilm?.order ?? 0);
}

export function attachVideos(item, body, chapters, labs, relative, esc) {
  const local = videos.filter((v) => v.kind === item.kind && v.number === item.number).sort(byLessonOrder);
  for (const lesson of local) {
    // Place a prediction before any paragraph that reveals its answer.
    body = insert(body, lesson.heading, player(lesson, item.route, relative, esc, chapters, labs), lesson.id === "impossible-elevator" || Boolean(lesson.shortFilm?.predictFirst));
    if (lesson.id === "frozen-switch") {
      body = insert(body, "inductor-current-cannot-jump-instantaneously",
        '<p class="video-reference"><a href="#video-frozen-switch">Return to Circuit Break · The Switch That Stopped Time</a> and choose <strong>Replay the coil</strong> to start the second experiment.</p>');
    }
  }
  if (item.kind === "chapter" && item.number === 4) {
    body = insert(body, "worked-supernode--a-floating-voltage-source",
      '<p class="video-reference"><a href="#video-source-between-unknowns">Watch Mika trace the supernode in A Source Between Unknowns</a> · 1:49</p>', true);
  }
  if (item.kind === "chapter" && item.number === 5) {
    body = insert(body, "open-the-feedback-path-and-predict-the-output-rail",
      '<p class="video-reference"><a href="#video-equate-inputs">Watch Lea open the feedback switch</a> and compare the voltage at N before and after.</p>', true);
    body = insert(body, "preserve-polarity-or-buffer-a-sensor",
      '<p class="video-reference"><a href="#video-output-direction">Compare the two amplifiers with Kai and Mika</a>. Follow the sensor wire in the right-hand drawing.</p>', true);
  }
  const more = related[item.kind + "-" + item.number];
  if (more) {
    const [id, key] = more;
    const clip = videos.find((v) => v.id === key);
    const href = target(clip, chapters, labs, item.route, relative);
    body = insert(
      body,
      id,
      `<p class="video-reference"><a href="${href}"><span aria-hidden="true">▶</span> ${clip.shortFilm ? "Optional Circuit Break · " : ""}${esc(clip.title)}</a> · ${clip.runtime}</p>`,
    );
  }
  return { body, local };
}
