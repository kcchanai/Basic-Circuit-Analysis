# ECE 211 LTspice Lab Guide — 16-week semester outline

Kapiʻolani Community College · ECE 211 Circuit Analysis

**A note from your instructor.** My role is to help you learn how to teach yourself. I want you to be able to face a circuit we never covered, ask a useful question and decide what measurement would settle it.

Bloom’s revised taxonomy is a framework for organizing educational goals and learning objectives by **cognitive complexity**, from recalling a circuit law to designing an experiment. My goal is for you to work at the **three highest levels**. Each lab opens with three prompts to help you **analyze** how the circuit works, **evaluate** a claim against evidence, and **create** a test or explanation of your own. If you get stuck, bring me your prediction and the reading that surprised you. [How to practice on your own or with an AI tutor](pdf-lab-report-guide.md#teach-yourself-a-new-circuit)

Each week pairs a supplied LTspice schematic with a circuit you draw yourself. Read the linked chapter sections first. In **Part A**, make a prediction and investigate the starter. In **Part B**, choose **File → New Schematic**, wire the related circuit from the drawing, and check your prediction with a measurement. Each handout’s **PDF lab report** section lists the readings, figures and explanation to include.

**Submit one PDF each week.** You may write by hand, type, or direct AI through a first draft and revisions. In each case, insert a labeled screenshot of your Part B LTspice schematic, check the final explanation against your own readings and keep the editable circuit in your work folder. [Writing options, PDF format and illustrated examples](pdf-lab-report-guide.md#choose-how-to-write-your-report)

**Weeks 1, 7, 12, and 16 use a one-page report.** Week 1 gives you time to get LTspice running, even if you register after classes begin. In Weeks 7 and 12, a short review lab leaves time to study for each midterm. Week 16 follows the same pattern for the final exam.

## Proposed exam schedule

| Exam | When | Material introduced | What students demonstrate |
|---|---|---|---|
| Exam 1 · DC circuit analysis | Week 7, after the review lab | Weeks 1–6 · Chapters 1–4 | Solve a DC network by node voltage and by mesh current, transform a source, and find and verify Thévenin and Norton equivalents. Assess Ohm’s law, KCL, KVL, divider behavior and the passive sign convention through those solutions. |
| Exam 2 · Op amps and first-order circuits | Week 12, after the review lab | Weeks 8–11 only · Chapters 5–7 | Interpret feedback and saturation, predict how an amplifier combines inputs, and analyze switched RC and RL circuits. A four-problem exam can use two op-amp problems, one RC problem and one RL problem. |
| Exam 3 · Final on second-order circuits | End of Week 16, after the review lab | Weeks 13–15 only · Chapter 8 | Analyze parallel RLC natural and step responses first, followed by series RLC natural and step responses. Assess initial conditions, damping and the measured voltage or current in those circuits. |

The first block gives students time to learn the simulator and four DC methods. The last block gives each RLC topology its own lab and reserves a third week to compare damping before the final. Exams 2 and 3 award points only for their own block’s outcomes. For example, give the equivalent resistance in an Exam 2 timing problem when the objective is interpreting a first-order response.

**Measurement conventions.** Mark the voltage polarity and current arrow before probing. For KCL, count currents entering a node as positive and write the signed sum equal to zero. For KVL, choose a walk, count a crossing from $+$ to $-$ as a positive drop and from $-$ to $+$ as a negative drop, and write the signed sum equal to zero. For power, a reference current entering the positive terminal gives $p_{\mathrm{absorbed}}=vi$. If the simulator’s current arrow is opposite to yours, reverse the sign of its reading before using it in an equation.

## Weeks 1–7 · DC circuits

### Week 1 · [Read one voltage](01-read-one-voltage.md)

**10–15 minutes after installation.** Read P relative to ground on a supplied 5 V circuit. Start a blank sheet, place a 3 V source and ground, label P and read its voltage. A recorded starter reading is available during registration or installation.

**Learning outcome.** Identify the two nodes behind a voltage reading and explain what the plus sign in +5 V means. Chapter 1 · [Give each measurement a reference](../Open%20Textbook/01-circuit-variables.md#give-each-measurement-a-reference).

### Week 2 · [Check three circuit laws with one set of readings](02-ohm-kcl-kvl.md)

Use the 9 V starter to mark resistor polarities, check incoming-positive KCL and positive-drop KVL, and identify the power delivered by the source. Build a 10 V circuit with two equal return branches. Use one operating point to check both signed sums on your own wiring.

**Learning outcome.** Use Ohm’s law to predict the 6 V node and its branch currents. At A the readings give $(+3-2-1)\,\mathrm{mA}=0$. Walking through the source and the 1 kΩ and 3 kΩ resistors gives $(-9+3+6)\,\mathrm{V}=0$. Chapter 1 · [The passive sign convention and absorbed power](../Open%20Textbook/01-circuit-variables.md#the-passive-sign-convention-and-absorbed-power). Chapter 2 · [Ohm's law](../Open%20Textbook/02-elements-and-circuit-laws.md#ohms-law), [Kirchhoff's current law (KCL)](../Open%20Textbook/02-elements-and-circuit-laws.md#kirchhoffs-current-law-kcl) and [Kirchhoff's voltage law (KVL)](../Open%20Textbook/02-elements-and-circuit-laws.md#kirchhoffs-voltage-law-kvl).

### Week 3 · [Why does a sensor pull a divider voltage down?](03-loaded-divider.md)

Compare the starter’s open and sensor-loaded 12 V dividers. Build a 9 V divider with two 3 kΩ resistors. Measure its midpoint, then add a 6 kΩ load. Use the change from the first reading to explain which sensor loads its divider more heavily.

**Learning outcome.** Predict the change from 6 V to 3 V by reducing the lower branches in parallel. Use current division to explain where the additional supply current goes. Chapter 3 · [Reduce by connections](../Open%20Textbook/03-resistive-networks.md#reduce-by-connections), [Predict how a load changes a divider](../Open%20Textbook/03-resistive-networks.md#predict-how-a-load-changes-a-divider) and [Voltage and current division](../Open%20Textbook/03-resistive-networks.md#voltage-and-current-division).

### Week 4 · [Solve two node voltages with a controlled source](04-nodes-and-supernodes.md)

Solve the ordinary two-node starter, then trace the sensing and output pins of its companion controlled-source circuit. Build a new four-pin voltage-controlled voltage source between two unknown nodes. Predict and measure how both node voltages change when the control drops from 1.00 to 0.50 V.

**Learning outcome.** Write an incoming-positive KCL equation at each ordinary node. For the floating source write one KCL equation around the supernode and one voltage constraint across its internal source. Use both to explain how A and B change. Chapter 2 · [Dependent sources and their four types](../Open%20Textbook/02-elements-and-circuit-laws.md#dependent-sources-and-their-four-types). Chapter 4 · [Node-voltage method](../Open%20Textbook/04-dc-analysis-methods.md#node-voltage-method), [Dependent sources in node-voltage equations](../Open%20Textbook/04-dc-analysis-methods.md#dependent-sources-in-node-voltage-equations) and [Known node voltages and supernodes](../Open%20Textbook/04-dc-analysis-methods.md#known-node-voltages-and-supernodes).

### Week 5 · [What current does the shared-resistor probe measure?](05-mesh-and-supermesh.md)

Use the two-mesh starter to distinguish a shared branch current from either mesh current. Follow the outer-loop path on the current-source starter. Build a 14 V supermesh with a 1 mA center source and use the two outer resistor currents to verify the shared-branch constraint.

**Learning outcome.** Explain why the probe reads 1.5 mA downward when the mesh currents are 3.0 and 1.5 mA. In the current-source example, identify which elements contribute drops to the supermesh KVL equation. Chapter 4 · [Loops and meshes](../Open%20Textbook/04-dc-analysis-methods.md#loops-and-meshes), [Mesh-current method](../Open%20Textbook/04-dc-analysis-methods.md#mesh-current-method) and [Known mesh currents and supermeshes](../Open%20Textbook/04-dc-analysis-methods.md#known-mesh-currents-and-supermeshes).

### Week 6 · [Can three different drawings power the same load?](06-equivalent-sources.md)

Transform the starter’s source first. Use its open and shorted terminals to obtain the voltage and current of its equivalent sources, then compare the loaded drawings. For a new 12 V network, derive both equivalents and build them on the same sheet with separate 6 kΩ loads. Verify their common terminal behavior.

**Learning outcome.** Obtain $V_{\mathrm{Th}}=V_{\mathrm{oc}}=6$ V, $I_{\mathrm{N}}=I_{\mathrm{sc}}=3$ mA and $R_{\mathrm{Th}}=V_{\mathrm{oc}}/I_{\mathrm{sc}}=2$ kΩ. Independently check the resistance by zeroing the independent voltage source and looking into the unloaded port. The original, transformed pair and both equivalents each give 3 V across their 2 kΩ loads. Chapter 4 · [Source transformations](../Open%20Textbook/04-dc-analysis-methods.md#source-transformations), [Finding the open-circuit voltage](../Open%20Textbook/04-dc-analysis-methods.md#finding-the-open-circuit-voltage), [Finding the short-circuit current](../Open%20Textbook/04-dc-analysis-methods.md#finding-the-short-circuit-current), [Deactivating independent sources](../Open%20Textbook/04-dc-analysis-methods.md#deactivating-independent-sources) and [Norton equivalent](../Open%20Textbook/04-dc-analysis-methods.md#norton-equivalent).

### Week 7 · [Exam 1 review — one load check](07-dc-review.md)

**10–15 minutes before Exam 1.** Read the original and equivalent outputs with 4 kΩ loads on the starter. Build the three-component Thévenin loop from a blank sheet, attach a 1 kΩ load and check one new output voltage.

**Learning outcome.** Verify that the equivalent still matches the original after the load changes. The starter gives 4 V across each 4 kΩ load. Predict the effect of a 1 kΩ load in your own drawing. Chapter 4 · [Reconnect a load to check both equivalents](../Open%20Textbook/04-dc-analysis-methods.md#reconnect-a-load-to-check-both-equivalents).

## Weeks 8–12 · Op amps and first-order circuits

### Week 8 · [Where does an amplifier reach its rail?](08-op-amp-gain-and-rails.md)

Read the linear gains and clipping thresholds of the starter’s ±5 V amplifiers. Build a noninverting gain-of-three amplifier with ±6 V rails. Sweep the input and compare the two input-pin voltages before and after the output reaches a rail.

**Learning outcome.** Distinguish the signed gains of −4 and +5. Predict where the inverting stage reaches a rail, then explain why its inverting input can move away from 0 V even while the feedback wire is connected. Chapter 5 · [Ideal op amps](../Open%20Textbook/05-operational-amplifiers.md#ideal-op-amps), [Inverting an input signal](../Open%20Textbook/05-operational-amplifiers.md#inverting-an-input-signal), [Output saturation and clipping](../Open%20Textbook/05-operational-amplifiers.md#output-saturation-and-clipping) and [Preserve polarity or buffer a sensor](../Open%20Textbook/05-operational-amplifiers.md#preserve-polarity-or-buffer-a-sensor).

### Week 9 · [What does an amplifier do with two sensor readings?](09-two-input-amplifiers.md)

Trace each input’s contribution in a weighted summer and a matched-ratio difference-amplifier starter. Build a gain-of-two subtractor. Raise both sensor voltages by +0.20 V and measure what happens at the noninverting pin and at the output.

**Learning outcome.** Predict each input’s contribution to the summer. Verify that raising both inputs equally preserves their difference and explain the measured difference-amplifier output. Chapter 5 · [Add signals with chosen weights](../Open%20Textbook/05-operational-amplifiers.md#add-signals-with-chosen-weights) and [Subtract two measurements](../Open%20Textbook/05-operational-amplifiers.md#subtract-two-measurements).

### Week 10 · [Follow a capacitor through both edges of a pulse](10-rc-switching.md)

Measure capacitor voltage and current at both edges of the loaded RC starter. Compare integrated current with the change in charge. Build an unloaded RC with a 10 kΩ resistor and a 470 nF capacitor. Find the one-time-constant voltage on both edges of your own pulse. Chapter 1 · [Work with a waveform](../Open%20Textbook/01-circuit-variables.md#work-with-a-waveform).

**Learning outcome.** Explain how current can change abruptly while capacitor voltage stays continuous. Measure $\tau=R_{\mathrm{eq}}C=30$ ms on both the rising step and the natural decay. At one $\tau$, 63.2% of the transition is complete and 36.8% of the original gap remains. An optional integrator trace asks which way the output ramps during a positive input pulse. Chapter 6 · [Capacitor voltage cannot jump instantaneously](../Open%20Textbook/06-energy-storage-and-coupling.md#capacitor-voltage-cannot-jump-instantaneously). Chapter 7 · [RC natural response](../Open%20Textbook/07-first-order-transients.md#rc-natural-response), [RC step response](../Open%20Textbook/07-first-order-transients.md#rc-step-response) and [The integrating amplifier](../Open%20Textbook/07-first-order-transients.md#the-integrating-amplifier).

### Week 11 · [Where does the coil’s energy go when the drive turns off?](11-rl-switching.md)

Trace current and coil voltage during the starter’s rise from negative current and its subsequent natural decay. Build a pulse-driven loop with two uncoupled 40 mH coils in series. Compare their individual drops with the total voltage at turn-off and account for their stored energy. Chapter 6 · [Combine elements while keeping track of their state](../Open%20Textbook/06-energy-storage-and-coupling.md#combine-elements-while-keeping-track-of-their-state).

**Learning outcome.** Measure $\tau=L/R_{\mathrm{eq}}=4$ ms during the step and the natural decay. Use the voltage reversal and continuing current to explain why the coil starts delivering its stored energy to the resistor. Chapter 6 · [Inductor current cannot jump instantaneously](../Open%20Textbook/06-energy-storage-and-coupling.md#inductor-current-cannot-jump-instantaneously) and [Carry the state through a switch](../Open%20Textbook/06-energy-storage-and-coupling.md#carry-the-state-through-a-switch). Chapter 7 · [RL natural response](../Open%20Textbook/07-first-order-transients.md#rl-natural-response) and [RL step response](../Open%20Textbook/07-first-order-transients.md#rl-step-response).

### Week 12 · [Exam 2 review — mark two familiar plots](12-op-amp-rc-review.md)

**10–15 minutes before Exam 2.** Mark the start of op amp clipping and one RC time constant on two familiar plots. Reproduce one reading with a starter. Build a one-source, one-resistor, one-capacitor circuit and use one cursor to measure its time constant.

**Learning outcome.** Read a clipping threshold from a sweep and measure a time constant on both a familiar trace and your own RC circuit. Chapter 5 · [Output saturation and clipping](../Open%20Textbook/05-operational-amplifiers.md#output-saturation-and-clipping). Chapter 7 · [Measure the time constant on the voltage trace](../Open%20Textbook/07-first-order-transients.md#measure-the-time-constant-on-the-voltage-trace).

## Weeks 13–16 · Second-order RLC circuits

### Week 13 · [Why can a sustained current step produce a voltage pulse?](13-parallel-rlc.md)

Run the source-free parallel RLC and the 20 mA step starter. Use KCL to predict the initial slope and interpret the currents at the voltage maximum. Build a parallel network driven by an 8 mA step and check the three branch currents at its peak and the inductor current at final DC.

**Learning outcome.** Use initial conditions and KCL to explain both responses. For the step, show that the capacitor initially takes all 20 mA, its current is zero at peak voltage, and the inductor eventually carries all 20 mA. Chapter 8 · [Second-order series and parallel RLC circuits](../Open%20Textbook/08-second-order-transients.md#second-order-series-and-parallel-rlc-circuits), [Parallel RLC natural response](../Open%20Textbook/08-second-order-transients.md#parallel-rlc-natural-response) and [Parallel RLC step response](../Open%20Textbook/08-second-order-transients.md#parallel-rlc-step-response).

### Week 14 · [Where does the energy go in a series RLC loop?](14-series-rlc.md)

Compare the initial slopes in the natural and driven series RLC starters. Build a source-free loop with a 100 µF capacitor initially at +3 V. Read current at the first capacitor-voltage zero and account for the initial energy using the capacitor, inductor and resistor.

**Learning outcome.** Use positive-drop KVL to predict the initial current slope. Explain how the inductor can still store energy at zero capacitor voltage and why the driven capacitor ultimately holds 5 V. Chapter 8 · [Series RLC natural response](../Open%20Textbook/08-second-order-transients.md#series-rlc-natural-response), [Series RLC step response](../Open%20Textbook/08-second-order-transients.md#series-rlc-step-response) and [Use the initial value and slope to fit the response](../Open%20Textbook/08-second-order-transients.md#use-the-initial-value-and-slope-to-fit-the-response).

### Week 15 · [Does adding resistance always suppress ringing?](15-damping-and-roots.md)

Identify the starter’s series and parallel damping curves and extract a decay rate and frequency from two peaks. Build a parallel circuit with 64 mH and 10 µF. Sweep three resistances around its calculated critical value and label the inductor-current curves.

**Learning outcome.** Match each trace to its characteristic roots and classify it as underdamped, critically damped or overdamped. Use peak spacing and heights to estimate the damped frequency and decay rate. Explain why increasing $R$ increases damping in series and decreases damping in parallel. Chapter 8 · [Predict the waveform from the roots](../Open%20Textbook/08-second-order-transients.md#predict-the-waveform-from-the-roots), [What changes when only the series resistance changes?](../Open%20Textbook/08-second-order-transients.md#what-changes-when-only-the-series-resistance-changes) and [Estimate frequency and damping from two peaks](../Open%20Textbook/08-second-order-transients.md#estimate-frequency-and-damping-from-two-peaks).

### Week 16 · [Final review — identify four familiar RLC cases](16-rlc-final-review.md)

**About 15 minutes before the final.** Use the recorded circuit-and-waveform sheet to identify four familiar cases, then check one endpoint with its starter. Build one driven series RLC loop, classify its damping and read its final capacitor voltage. The review draws on the same Chapter 8 material as the final.

**Learning outcome.** Use circuit connections and excitation to identify each case. Use the DC limiting circuit to defend the final reading on your own RLC trace. Chapter 8 · [Compare the four worked responses](../Open%20Textbook/08-second-order-transients.md#compare-the-four-worked-responses).

## Using the starter files

The numbered Markdown handouts sit beside this outline. Download the linked **.asc** schematic and, when offered, the matching **.plt** saved-trace file into the same local folder. Keep both filenames intact. Open the schematic from LTspice with **File → Open**, then choose **Simulate → Run**. The analysis is already set up. A DC operating point gives a list of readings. A DC sweep plots against the swept source. A transient run plots against time. For a transient or sweep with an empty pane, use **Plot Settings → Add a Trace** and enter the expression in the handout. Click its trace name to attach a cursor. [Analog Devices’ LTspice quick-start](https://ez.analog.com/design-tools-and-calculators/ltspice/a/faqs-docs/c/getting-started-with-ltspice) · [Using a parameter sweep](https://www.analog.com/en/resources/technical-articles/ltspice-using-the-step-command-to-perform-repeated-analysis.html)

## Building a schematic in LTspice

1. Choose **File → New Schematic**, then **Save As** the filename given in Part B. Use **Place Component** to search for a voltage source, current source, resistor, capacitor, inductor or the specified op amp. Rotate a part before placing it to line up its pins with the drawing. Press **Esc** to finish placing copies.
2. Select **Wire** and click from one pin to the next. Look for a junction dot where a branch joins an existing wire. Place **Ground** on the reference node and use **Label Net** on a pin or wire for each named node. Matching labels connect points electrically on the sheet. Give separate model outputs different names when measuring them side by side.
3. Right-click each part to enter its value. Type *3k* for 3 kΩ, *40m* for 40 mH on an inductor, *1u* for 1 µF on a capacitor and *470n* for 470 nF. In LTspice *m* means milli. For a pulse, right-click the source, choose **Advanced → PULSE** and enter the seven arguments in the given order (initial level, pulsed level, delay, rise, fall, on time, period). Enter a minus sign for a negative DC supply.
4. Use **SPICE Directive** to place the analysis from the handout. In a **DC operating point** (`.op`), read node voltages relative to 0 and device currents in amperes. A **DC sweep** (`.dc`) uses source value for the horizontal axis. A **transient** run (`.tran`) uses seconds. For `.tran 0 70m 0 10u`, the stop time is 70 ms and the maximum time step is 10 µs. Place each additional directive, such as `.ic` or `.step`, on its own line.
5. **Run**, then probe the requested wire or component. For sweeps and transients, use **Add a Trace** for an expression such as `V(A,M)`, the drop from A to M. In an operating-point listing use `V(a) − V(m)` for the same drop. Check the current-probe arrow before reading a device. If it points opposite the assigned direction, negate the reading or plot `-I(R1)`. To align voltage and current, add a second plot pane, select it and add the second trace. Click a trace name to attach a cursor and read its coordinates.
6. Save your completed **.asc** in your work folder for later runs. Insert an image of that schematic and the week’s requested results into your report. A legible hand-drawn prediction can go in the same document. Export the report as a single PDF.

If a newly wired circuit gives an unexpected reading, trace from the labeled node to ground, verify that each wire ends on a pin and recheck the source polarity or arrow. If a named trace is missing, inspect its net label or the component’s actual instance name.

## Reuse and attribution

The original lab text, figures and circuit designs accompany *ECE 211 Circuit Analysis*, prepared for Kapiʻolani Community College with AI-assisted drafting. These course materials use the [Creative Commons Attribution 4.0 International license](https://creativecommons.org/licenses/by/4.0/). The starter circuits use symbols provided by LTspice.
