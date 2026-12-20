# ECE 211 Lab Guide · 16-week semester outline

Kapiʻolani Community College · ECE 211 Circuit Analysis

**A note from your instructor.** My role is to help you learn how to teach yourself. I want you to be able to face a circuit we never covered, ask a useful question and decide what measurement would settle it.

Bloom’s revised taxonomy is a framework for organizing educational goals and learning objectives by **cognitive complexity**, from recalling a circuit law to designing an experiment. My goal is for you to work at the **three highest levels**. Each lab opens with three prompts to help you **analyze** how a design works, **evaluate** a claim against evidence, and **create** a test or explanation of your own. If you get stuck, bring me your prediction and the reading that surprised you. [How to practice on your own or with an AI tutor](pdf-lab-report-guide.md#teach-yourself-a-new-circuit)

**Start with this week’s page.** Watch the first assigned Circuit Break story. Pause and predict, then read the sections under **Read first** with the other assigned stories or transcripts. Use the week’s list to see where to stop. Review weeks have no new stories.

**My first choice for study and exam preparation is PAT.** Choose **Open chapter tutor → Learn**, select a level and try the week’s question. In **Quiz → Start quiz**, try two or three [weekly priority questions](https://kcchanai.github.io/Basic-Circuit-Analysis/study-guide.html#pat-weeks) total without hints. Select **Skip** to reach them. Check the study tips, explain any correction and try a new value. Enrichment is for an extra challenge. PAT is optional and ungraded. No scores, screenshots or practice logs are due. Leave personal details out. You can also use a chapter self-check.

**After studying, allow about 30 minutes for the lab, PDF and upload.** In Weeks 1–15, open the report template, run Part A, then draw Part B from a blank LTspice sheet and test your prediction. Include one labeled screenshot of your own Part B schematic. Use a short caption or the assigned design note. One page is enough, with a second available for legibility on standard weeks. [PDF guide and examples](pdf-lab-report-guide.md#standard-report)

**Submit one PDF per week in Lamakū.** Check for confirmation. Lab 16 uses the workbook’s two assigned entries and Part III reflection.

**Weeks 1, 7 and 12 use a one-page report.** Plan about 20 minutes including the PDF and upload after setup. Week 1 gives you time to get LTspice running, even if you register after classes begin. In Weeks 7 and 12, a short review lab leaves time to study for each midterm.

**One design case across Weeks 1–15.** A Hawaiʻi school wants a battery-powered station that can track heat at two locations. Your circuits model individual parts of that station. Each week starts with a question the school team could answer using that lab’s measurements. Three short design notes go in their regular lab PDFs, each worth 5% of the course grade. In [Week 3](03-loaded-divider.md#sustainability-design-note-on-standby-power), weigh standby energy against sensor accuracy. In [Week 10](10-rc-switching.md#sustainability-design-note-on-energy-and-response-time), weigh filtering against response time. In [Week 15](15-damping-and-roots.md#sustainability-design-note--damping-and-loss), weigh settling time against resistor heating. In Week 16, use the Aladdin workbook to make a recommendation at the scale of a house.

**What difference could your advice make?** In Engineering for One Planet (EOP), consider who benefits from a design, who pays and which requirements must still be met. Start with the short Circuit Break lesson in your weekly guide or use its transcript. Predict a result, test it and use the measurement to decide whether you would change your advice. In the Week 3 Handprint activity, compare your recommendation with the school’s existing plan. Use that same reasoning in Weeks 10 and 15 and in the homeowner’s Week 16 workbook. No separate video reports are due.

## Exam schedule

All times are HST. Take each exam in Lamakū with Honorlock from **6 a.m. to 11:59 p.m.** Enter answers directly. Close PAT and other AI tools before starting.

| Exam day | Material to study |
|---|---|
| Exam 1 · Friday, February 26 | Weeks 1–6 · Chapters 1–4, DC circuits |
| Exam 2 · Friday, April 9 | Weeks 8–11 · Chapters 5–7, op amps and first-order circuits |
| Final · Wednesday, May 12 | Weeks 13–15 · Chapter 8, series and parallel RLC |

PAT gives practice with similar reasoning. Question difficulty varies. To see the target level and response formats, try the **ungraded sample** in Lamakū in Weeks 7, 12 and 16 before revealing the solution. The required, ungraded **Honorlock Practice Exam** in Week 2 checks your setup.

**Measurement conventions.** Mark the voltage polarity and current arrow before probing. For KCL, count currents entering a node as positive and write the signed sum equal to zero. For KVL, choose a walk, count a crossing from $+$ to $-$ as a positive drop and from $-$ to $+$ as a negative drop, and write the signed sum equal to zero. For power, a reference current entering the positive terminal gives $p_{\mathrm{absorbed}}=vi$. If the simulator’s current arrow is opposite to yours, reverse the sign of its reading before using it in an equation.

## Weeks 1–7 · DC circuits

### Week 1 · [Read one voltage](01-read-one-voltage.md)

**Due Sunday, January 17 at 11:55 p.m. HST.** Install LTspice. Read P relative to ground on the 5 V starter, then build and probe your own 3 V circuit.

Lab 1 establishes participation. If setup stalls, label the supplied Part A reading “recorded” and email your instructor for help with Part B. If you added late, email for your deadline.

### Week 2 · [Check three circuit laws with one set of readings](02-ohm-kcl-kvl.md)

**Due Sunday, January 24 at 11:55 p.m. HST.** Check the 9 V starter, then build the 10 V split. Count incoming currents and voltage drops as positive. Write each signed sum equal to zero.

Also complete the ungraded Honorlock Practice Exam in Lamakū by January 24 at 11:59 p.m. HST. Use your exam computer, try all three question types and confirm submission. PAT does not complete this setup.

### Week 3 · [Why does a sensor pull a divider voltage down?](03-loaded-divider.md)

**Due Sunday, January 31 at 11:55 p.m. HST.** Compare the unloaded and loaded dividers. Use your 9 V circuit to advise the school about voltage error and energy use over 24 hours.

Do the private Handprint prediction in the Week 3 guide before the two Handprint examples. Use the school’s existing plan as your baseline.

### Week 4 · [Solve two node voltages with a controlled source](04-nodes-and-supernodes.md)

**Due Sunday, February 7 at 11:55 p.m. HST.** Solve the two-node starter. Build the controlled source between two nodes and measure both voltages as the control changes.

### Week 5 · [What current does the shared-resistor probe measure?](05-mesh-and-supermesh.md)

**Due Sunday, February 14 at 11:55 p.m. HST.** Check the shared branch on the Week 4 starter. Build the 14 V supermesh and use two measured currents to verify the source constraint.

### Week 6 · [Can three different drawings power the same load?](06-equivalent-sources.md)

**Due Sunday, February 21 at 11:55 p.m. HST.** Transform the supply. Solve the 12 V network on paper. Build both equivalents and compare their 6 kΩ load readings with your prediction.

### Week 7 · [Exam 1 review · One load check](07-dc-review.md)

**Due Friday, February 26, before starting Exam 1.** Compare the 4 kΩ readings. Draw the Thévenin loop with a 1 kΩ load and check its voltage.

## Weeks 8–12 · Op amps and first-order circuits

### Week 8 · [Where does an amplifier reach its rail?](08-op-amp-gain-and-rails.md)

**Due Sunday, March 7 at 11:55 p.m. HST.** Measure the starter gains and clipping limits. Sweep your gain-of-three circuit and compare the input pins before and after clipping.

### Week 9 · [What does an amplifier do with two sensor readings?](09-two-input-amplifiers.md)

**Due Sunday, March 14 at 11:55 p.m. HST.** Check each input’s contribution to the sum. Build a matched subtractor and raise both sensor inputs equally.

Spring recess is March 15–19. No new lab or practice is assigned during the break. Week 10 begins March 22.

### Week 10 · [Follow a capacitor through both edges of a pulse](10-rc-switching.md)

**Due Sunday, March 28 at 11:55 p.m. HST.** Trace both pulse edges. Compare the 470 nF and 940 nF filters at 20 Hz, then check timing and stored energy. Use the linked Laplace and filter notes.

### Week 11 · [Where does the coil’s energy go when the drive turns off?](11-rl-switching.md)

**Due Sunday, April 4 at 11:55 p.m. HST.** Trace the RL rise and decay. Build the two-coil circuit, compare the voltage drops and account for the stored energy.

### Week 12 · [Exam 2 review · Mark two familiar plots](12-op-amp-rc-review.md)

**Due Friday, April 9, before starting Exam 2.** Mark the clipping point and one time constant. Reproduce a starter reading and time your own RC circuit.

## Weeks 13–15 · Second-order RLC circuits

### Week 13 · [Why can a sustained current step produce a voltage pulse?](13-parallel-rlc.md)

**Due Sunday, April 18 at 11:55 p.m. HST.** Compare the natural and driven traces. Build the 8 mA step circuit and check branch currents at the voltage peak and at steady state. Keep the readings for Week 15.

### Week 14 · [Where does the energy go in a series RLC loop?](14-series-rlc.md)

**Due Sunday, April 25 at 11:55 p.m. HST.** Trace the charged loop through its first voltage zero. Compare the 5 V starter with your 2 V step at 100 ms. Save the results for Week 15.

### Week 15 · [Does adding resistance always suppress ringing?](15-damping-and-roots.md)

**Due Sunday, May 2 at 11:55 p.m. HST.** Match the four responses. Sweep the parallel resistance, compare settling and resistor loss over 4 ms, then find resonance using the impedance notes.

**Optional bonus.** If you choose the Course Evaluation Survey, submit its screenshot separately by May 5 at 11:59 p.m. HST.

## Week 16 · Aladdin house design

### [Design a net-zero house with Aladdin](16-aladdin-net-zero-house.md)

**Due Sunday, May 9 at 11:55 p.m. HST.** Record the original house and one change. Compare signed net kWh per year and each result’s distance from zero in Part III. Further rounds and the automated sweep are optional.

The workbook closes at the deadline. The final is Wednesday, May 12. There is no lab in finals week.

## Using the starter files

Download the linked **.asc** schematic and, when offered, the matching **.plt** saved-trace file into the same local folder. Keep both filenames intact. Open the schematic from LTspice with **File → Open**, then choose **Simulate → Run**. The analysis is already set up. A DC operating point gives a list of readings. A DC sweep plots against the swept source. A transient run plots against time. For a transient or sweep with an empty pane, use **Plot Settings → Add a Trace** and enter the expression in the handout. Click its trace name to attach a cursor. [Analog Devices’ LTspice quick-start](https://ez.analog.com/design-tools-and-calculators/ltspice/a/faqs-docs/c/getting-started-with-ltspice) · [Using a parameter sweep](https://www.analog.com/en/resources/technical-articles/ltspice-using-the-step-command-to-perform-repeated-analysis.html)

## Building a schematic in LTspice

1. Choose **File → New Schematic**, then **Save As** the filename given in Part B. Use **Place Component** to search for a voltage source, current source, resistor, capacitor, inductor or the specified op amp. Rotate a part before placing it to line up its pins with the drawing. Press **Esc** to finish placing copies.
2. Select **Wire** and click from one pin to the next. Look for a junction dot where a branch joins an existing wire. Place **Ground** on the reference node and use **Label Net** on a pin or wire for each named node. Matching labels connect points electrically on the sheet. Give separate model outputs different names when measuring them side by side.
3. Right-click each part to enter its value. Type *3k* for 3 kΩ, *40m* for 40 mH on an inductor, *1u* for 1 µF on a capacitor and *470n* for 470 nF. In LTspice *m* means milli. For a pulse, right-click the source, choose **Advanced → PULSE** and enter the seven arguments in the given order (initial level, pulsed level, delay, rise, fall, on time, period). Enter a minus sign for a negative DC supply.
4. Use **SPICE Directive** to place the analysis from the handout. In a **DC operating point** (`.op`), read node voltages relative to 0 and device currents in amperes. A **DC sweep** (`.dc`) uses source value for the horizontal axis. A **transient** run (`.tran`) uses seconds. For `.tran 0 70m 0 10u`, the stop time is 70 ms and the maximum time step is 10 µs. Place each additional directive, such as `.ic` or `.step`, on its own line.
5. **Run**, then probe the requested wire or component. For sweeps and transients, use **Add a Trace** for an expression such as `V(A,M)`, the drop from A to M. In an operating-point listing use `V(a) − V(m)` for the same drop. Check the current-probe arrow before reading a device. If it points opposite the assigned direction, negate the reading or plot `-I(R1)`. To align voltage and current, add a second plot pane, select it and add the second trace. Click a trace name to attach a cursor and read its coordinates.
6. Save your completed **.asc** in your work folder for later runs. Insert an image of that schematic and the week’s requested results into your report. A legible hand-drawn prediction can go in the same document. Export the report as a single PDF.

If a newly wired circuit gives an unexpected reading, trace from the labeled node to ground, verify that each wire ends on a pin and recheck the source polarity or arrow. If a named trace is missing, inspect its net label or the component’s actual instance name.

## Reuse and attribution

The original lab text, figures and circuit designs accompany *ECE 211 Circuit Analysis*, prepared for Kapiʻolani Community College with AI-assisted drafting. These course materials use the [Creative Commons Attribution 4.0 International license](https://creativecommons.org/licenses/by/4.0/). The starter circuits use symbols provided by LTspice. The linked Aladdin workbook is published separately by the Institute for Future Intelligence.
