// A preset always operates the real figure controls. Values and plots stay in
// the original models. No responses are submitted, stored or added to a URL.
(() => {
  "use strict";
  const chapters = {
    signs: [
      "Keep + at A. Change the reference arrow from A → B to B → A. What will the signed current read?",
      ["−2 mA", "0 mA", "+2 mA"],
      ["+ at A", "B → A"],
      "Compare the blue reference arrow with the green arrow for the actual current.",
      "Why does absorbed power stay negative after the current reading changes sign?",
      "The new arrow agrees with the physical 2 mA flow. It enters the negative terminal, so absorbed power is −vi = −(6)(2) = −12 mW. Reversing a reference changes how we report a measurement. The device still delivers energy.",
    ],
    loop: [
      "Walk from 0 up through the 12 V source. Which term belongs in the sum of voltage drops?",
      ["+12 V", "−12 V", "0 V"],
      1,
      "Follow the highlighted path. Which source terminal do you reach first?",
      "How can the source term and both positive resistor drops bring you back to 0 V?",
      "You cross the source from − to +, a rise. Count it as a −12 V drop. The cable and sensor together drop 12 V. The full walk gives −12 + 2 + 10 = 0 in volts.",
    ],
    divider: [
      "The midpoint reads 6 V with the sensor removed. Connect a 3 kΩ sensor across the lower 6 kΩ resistor. Where will X settle?",
      ["3 V", "6 V", "9 V"],
      ["3 kΩ"],
      "Read X. Compare the incoming current with the currents in the two return paths.",
      "Why does an extra path lower the midpoint voltage even with a steady 12 V supply?",
      "The 6 kΩ and 3 kΩ paths together act like 2 kΩ. The top 6 kΩ now carries 1.5 mA and drops 9 V, leaving 3 V at X. In mA, the check at X is +1.5 − 0.5 − 1 = 0.",
    ],
    nodes: [
      "The arrow i₃ points from A to B. You wrote −i₃ at A. What term belongs at B?",
      ["−i₃", "+i₃", "No term"],
      4,
      "Read the first term at B. Use Back once to compare the same numerator at A.",
      "How can the same branch have opposite signs without reversing the actual current?",
      "One arrow leaves A and enters B. Keep i₃ = [V(A) − V(B)]/2 in mA. At B, +i₃ − i₄ = 0. If you add the two node equations, this internal current cancels. Each boundary current remains.",
    ],
    meshes: [
      "Mark the middle resistor + at A. Start the right clockwise walk from 0 up to A. What is its signed drop?",
      ["+4(I₁ − I₂)", "−4(I₁ − I₂)", "+4(I₁ + I₂)"],
      5,
      "Trace the shared resistor upward. Use Back to compare the previous downward crossing.",
      "Why does the shared term change sign between the two loops?",
      "The reference drop from A down to 0 is 4(I₁ − I₂) V for currents in mA. The right walk crosses from − to +. Its sum is −4(I₁ − I₂) + 2I₂ + 2I₂ = 0. Adding the loops removes the shared term.",
    ],
    transform: [
      "Replace 9 V in series with 3 kΩ by a parallel source pair. Which current arrow keeps P positive when the load is removed?",
      ["3 mA toward P", "3 mA toward 0", "9 mA toward P"],
      1,
      "Locate both ends of the new 3 kΩ resistor. Check where the original 6 kΩ return connects.",
      "Why must the 3 kΩ resistor stay in the circuit after the change?",
      "The 3 mA arrow points toward P since 9 V divided by 3 kΩ gives 3 mA. Current can still return through the 3 kΩ resistor. In parallel with 6 kΩ it gives 2 kΩ, so the open port reads 6 V. Removing it would change that reading.",
    ],
    thevenin: [
      "Disconnect just the external load. With the 9 V supply still active, what is the open-circuit voltage at P?",
      ["0 V", "6 V", "9 V"],
      1,
      "Trace the path still available to current. Choose Next to inspect the simulated short.",
      "Why can the port have voltage with zero load current? How does the short give the equivalent resistance?",
      "The permanent 6 kΩ resistor still draws 1 mA through the 3 kΩ feed. The drop across 6 kΩ is 6 V, so the Thévenin voltage is 6 V. The simulated short puts P at 0 V and carries 3 mA. The ratio 6 V / 3 mA gives 2 kΩ. Deactivating the independent source checks that resistance.",
    ],
    load: [
      "A 4 kΩ sensor reads 4 V on the original network. What will the same sensor read on its Norton equivalent?",
      ["2 V", "4 V", "6 V"],
      ["Norton", "4 kΩ"],
      "Read the port and load current. Switch back to Original with 4 kΩ still selected.",
      "Which readings must match, and which internal currents can differ?",
      "The load sees 4 V and carries 1 mA in both networks. The Norton source supplies 3 mA, of which 2 mA returns through its own 2 kΩ resistor. The original feed supplies (9 − 4)/3 ≈ 1.67 mA. Equivalence is measured at the port.",
    ],
    pinout: [
      "On this LM741, which pin should receive the output from pin 6 to make a voltage follower?",
      ["Pin 2", "Pin 3", "Pin 7"],
      ["6", "@wire"],
      "Follow the feedback wire from the output to the pin on the other side.",
      "Suppose the output rises slightly. How does the return connection oppose that change?",
      "Pin 2 is the inverting input. Feeding back an increase there reduces the difference between the signal on pin 3 and the voltage at pin 2. In the linear range the output follows pin 3. Pin 7 powers the device.",
    ],
    rails: [
      "A gain of −4 calls for −7.2 V at an input of +1.80 V. What can this amplifier actually produce?",
      ["−7.2 V", "−5 V", "+5 V"],
      ["1.80 V"],
      "Compare the requested output with the flat part of the curve and read N.",
      "Why is the inverting input no longer at 0 V?",
      "The output stops at the −5 V rail. It cannot drive the resistor network far enough to hold N at ground. With the output fixed, the divider gives N = [4(1.80) − 5]/5 = +0.44 V.",
    ],
    plates: [
      "At 2 ms the voltage turns downward. What changes abruptly in this capacitor?",
      ["Voltage", "Current", "Stored energy"],
      ["2 ms⁺"],
      "Compare 2 ms⁺ with 2 ms⁻. Check the height of the voltage trace and the slope on each side.",
      "How can the capacitor return energy while its voltage is still positive?",
      "The voltage stays at 3 V through the corner. Its slope changes from +1 to −0.5 V/ms, so the 2 µF capacitor current changes from +2 to −1 mA. Just after the corner, absorbed power is −3 mW.",
    ],
    coil: [
      "At 2 ms the inductor current starts decreasing. What will the current be immediately after that corner?",
      ["−150 mA", "0 mA", "+150 mA"],
      ["2 ms⁺"],
      "Compare the current at 2 ms⁻ and 2 ms⁺. Read the voltage at each side.",
      "How can the voltage reverse while current still flows in the same direction?",
      "The height stays at +150 mA. The slope changes from +50 to −25 mA/ms. Since v = L di/dt, the voltage jumps from +1 to −0.5 V. A finite voltage changes current over time.",
    ],
    settling: [
      "A capacitor starts at 0.60 V and approaches 3.00 V. About where is it after one time constant?",
      ["1.52 V", "1.90 V", "2.12 V"],
      ["1τ"],
      "Read both the voltage and the amount still to go at 30 ms.",
      "Why would multiplying 3.00 V by 0.632 give the wrong reading?",
      "The initial gap is 3.00 − 0.60 = 2.40 V. The change is 0.632 × 2.40 ≈ 1.52 V. Add the original 0.60 V to reach about 2.12 V. Roughly 0.88 V remains.",
    ],
    reversal: [
      "When the coil current first reaches zero, what is the coil voltage with a 12 V drive?",
      ["0 V", "+12 V", "−12 V"],
      ["Zero current"],
      "Read the coil voltage at the crossing. Look at the slope of the current there.",
      "Why does a zero current reading allow a nonzero voltage across an inductor?",
      "The resistor drop is zero at that instant. The loop gives −12 + 0 + vL = 0 in volts. The +12 V across the coil produces a positive current slope. The field reverses as current crosses zero.",
    ],
    energy: [
      "At the first zero of capacitor voltage, where is the energy still stored in the circuit?",
      ["Capacitor", "Inductor", "No energy left"],
      ["First zero"],
      "At about 13.84 ms, compare the two stored energies with the heat already released.",
      "Why does the capacitor voltage continue past zero?",
      "Zero volts means zero capacitor energy. The coil still carries about −15.2 mA and holds 0.029 mJ. That current continues to move charge. About 0.771 mJ has become heat, accounting for the original 0.800 mJ.",
    ],
  };
  const labs = {
    1: [
      "The red lead is at P and the black lead at ground. Swap the leads on the 5 V starter. What will the meter show?",
      ["+5 V", "−5 V", "0 V"],
      ["5 V starter", "@swap"],
      "Read the marker at each lead and the order of the two nodes on the display.",
      "Why does V(p) in LTspice keep its sign when the meter reading changes?",
      "The meter subtracts black from red. With red at ground it reads 0 − 5 = −5 V. V(p) always means the potential at P relative to node 0, which is still +5 V.",
    ],
    2: [
      "The starter supply delivers 3 mA. What will LTspice show for I(VS) with the source positive at the top?",
      ["+3 mA", "−3 mA", "0 mA"],
      ["9 V starter", "Source sign"],
      "Compare the source reference with the direction of current in the feed resistor.",
      "Which terminal does the actual current enter, and what does that tell you about power?",
      "The reference for I(VS) enters the positive terminal. Delivered current leaves there, so I(VS) = −3 mA. Absorbed power is (9 V)(−3 mA) = −27 mW. The resistors receive that power.",
    ],
    3: [
      "Use 9 V and two 3 kΩ resistors. The unloaded node is 4.50 V. Connect a 6 kΩ sensor. What will OUT read?",
      ["3.60 V", "4.50 V", "6.00 V"],
      ["9 V · 3 kΩ", "Connected"],
      "Read the loaded node and the total draw. Toggle Disconnected to check the change.",
      "Why should the school use the feed current to estimate the battery drain?",
      "The lower pair acts like 2 kΩ, giving 9 × 2/5 = 3.60 V at OUT. The battery supplies 1.8 mA. Only 0.6 mA goes through the sensor. The other 1.2 mA also costs energy.",
    ],
    4: [
      "Reduce the control in the student build from 1.00 V to 0.50 V. What will the A-to-B drop be?",
      ["0.50 V", "1.50 V", "3.00 V"],
      ["Build · 0.50 V", "3 · Boundary"],
      "Subtract B from A. Follow the wires that cross the supernode boundary.",
      "Why do you need both the boundary equation and a voltage constraint?",
      "The gain of 3 fixes A − B at 1.50 V. It does not set either voltage relative to ground. The boundary equation in mA is 3 − A/3 − B/1.5 = 0. Together these give A = 4 V and B = 2.5 V.",
    ],
    5: [
      "Put a downward 1 mA source between two clockwise meshes. Which constraint goes with the outer loop?",
      ["I₁ + I₂ = 1 mA", "I₁ − I₂ = 1 mA", "I₂ − I₁ = 1 mA"],
      ["05 · Supermesh", "Combine"],
      "Trace the perimeter and then the two directions on the middle branch.",
      "What information does the current source supply when you leave it out of the outer walk?",
      "The left mesh goes down through the source and the right mesh goes up. The difference I₁ − I₂ is 1 mA. With mA and kΩ, the outer KVL sum is −9 + I₁ + 2I₂ = 0. These are two independent equations.",
    ],
    6: [
      "Keep the 2 kΩ load connected. The original port reads 3 V. What should its Norton version read?",
      ["1.5 V", "3 V", "6 V"],
      ["PN · Norton", "2 kΩ load"],
      "Read PN, then switch to PO and PX without changing the load.",
      "Why does the full 3 mA from the Norton source fail to reach the load?",
      "The internal 2 kΩ and the load share both nodes. The current divides equally, so the load gets 1.5 mA and reads 3 V. At PN in mA, +3 − 1.5 − 1.5 = 0.",
    ],
    7: [
      "Replace the 4 kΩ load by 1 kΩ on the 6 V equivalent. What will the meter at T read?",
      ["2 V", "4 V", "6 V"],
      ["1 kΩ load"],
      "Read T and compare it with the source voltage.",
      "Which resistor now has the larger drop?",
      "The 2 kΩ series resistor and 1 kΩ load carry 2 mA. The series resistor drops 4 V, leaving 2 V across the load.",
    ],
    8: [
      "Increase the starter input to +1.00 V. Which output reaches a supply limit first?",
      ["OI", "ON", "Both together"],
      ["08 · Two stages", "1 V"],
      "Read both curves at 1 V. Move toward 1.25 V to see where the second curve flattens.",
      "How do the two gains explain the different corners on the plot?",
      "ON has gain +5 and reaches +5 V at 1 V input. OI has gain −4 and is only at −4 V. It reaches −5 V at 1.25 V input. The larger gain magnitude reaches the same size limit sooner.",
    ],
    9: [
      "The matched amplifier starts at +0.60 V output. Raise both inputs by 0.20 V. What happens to OUT?",
      ["It rises", "It falls", "It stays at +0.60 V"],
      ["Part B · Raise both", "Both +0.20 V"],
      "Compare the new signal levels. Subtract IN1 from IN2.",
      "How can the voltage at P change while the output holds steady?",
      "The signal difference is 0.75 − 0.45 = 0.30 V, the same as 0.55 − 0.25. With the matched ratios, OUT is twice the difference. P follows the divider fed by IN2.",
    ],
    10: [
      "At exactly 2 V, how much energy does 940 nF store compared with 470 nF?",
      ["Half as much", "The same", "Twice as much"],
      ["Compare · 940 nF", "2 V rising"],
      "Read the stored energy at 2 V. Select 470 nF and use 2 V rising again to compare the times.",
      "Why is it important to compare at a common voltage instead of a common clock time?",
      "Energy is ½CV². At 2 V the two readings are 1.88 µJ and 0.94 µJ. Doubling C also doubles RC, so the larger capacitor reaches 2 V later. Equal clock times would mix the effects of voltage and capacitance.",
    ],
    11: [
      "The two identical coils carry nearly +100 mA just before turn-off. What happens immediately afterward?",
      ["Current reverses", "Voltage reverses", "Both become zero"],
      ["Two coils · 40 + 40 mH", "Off⁺"],
      "Compare Off⁺ with Off⁻. Look at the current and each individual coil drop.",
      "Why is the voltage on each coil close to −2 V while the current is still positive?",
      "The 40 Ω resistor initially drops almost 4 V. With the drive at zero, the two coil drops must total about −4 V. The equal inductances carry the same changing current and split that voltage equally. Stored energy supplies the resistor.",
    ],
    12: [
      "The starter RC step begins at 1 ms and τ is 30 ms. At what clock time has 63.2% of the change occurred?",
      ["29 ms", "30 ms", "31 ms"],
      ["Starter RC", "31 ms"],
      "Read the clock and the time since the edge.",
      "Why do the two times differ by 1 ms?",
      "The response begins at the edge. The elapsed interval is 31 − 1 = 30 ms. At this point the voltage is about 2.12 V.",
    ],
    13: [
      "At the smooth voltage peak in the 20 mA parallel step, what is the capacitor current?",
      ["0 mA", "10 mA", "20 mA"],
      ["13b · Step", "Voltage peak"],
      "Read iC at the peak. Compare the other two branch currents with the source.",
      "How can the voltage be greatest when capacitor current is zero?",
      "The tangent is horizontal at the peak. The slope sets iC, so it is zero. At about 10 ms the resistor and inductor carry nearly 14.72 and 5.28 mA. The node check in mA is +20 − 14.72 − 5.28 − 0 = 0.",
    ],
    14: [
      "In the Part B release, what is the sign of the current when V(A) crosses zero for the first time?",
      ["Positive", "Zero", "Negative"],
      ["Part B · Release", "First zero"],
      "Read the current at the crossing. Look for the next low point of the voltage.",
      "Why do a zero voltage and a zero current occur at different times?",
      "The voltage crosses downward at about 6.31 ms. With the marked reference, i = C dv/dt is then about −50.5 mA. Current reaches zero when the voltage turns around and its slope becomes zero.",
    ],
    15: [
      "Which resistance gives overshoot in the Part B parallel circuit?",
      ["20 Ω", "40 Ω", "80 Ω"],
      ["Part B · Parallel", "4 ms"],
      "Compare the three currents with 12 mA at 4 ms. Follow each trace to the right.",
      "Why does increasing R here produce more ringing than it did in the series example?",
      "For parallel branches, the damping coefficient is 1/(2RC). A larger R draws less current at a given voltage. With 80 Ω the response passes 12 mA and rings. In a series loop the coefficient is R/(2L). Check the last entry into the band when comparing settling times.",
    ],
    16: [
      "Keep the wall construction fixed and increase rooftop solar coverage. Which yearly result would you check first?",
      ["Solar generation", "Wall heat loss", "Lighting demand"],
      ["More solar"],
      "Inspect the added panels. Run the same weather year in Aladdin and enter your own before and after net kWh below.",
      "Did your change bring the house closer to net zero? Cite two values and one thing you held fixed.",
      "Compare annual solar generation, then subtract it from annual use for each design. Compare the distances from zero. For instance, +300 kWh to −100 kWh crosses zero and finishes 200 kWh closer. This figure illustrates the change. Aladdin supplies your results.",
    ],
  };
  // Some controls are rebuilt as the learner changes lab tabs. Resolve each
  // button at the time of use, in the same order a student would press it.
  function observe(panel, preset) {
    if (typeof preset === "number") {
      const diagram = [...panel.querySelectorAll(".model-switch button")].find((b) => b.textContent === "Diagram");
      if (panel.id === "walk-nodes" && diagram && diagram.getAttribute("aria-pressed") !== "true") diagram.click();
      panel.showStep(preset);
      return;
    }
    for (let label of preset) {
      if (label === "@wire") {
        if (panel.circuitState.wire) continue;
        label = "Connect 6 to 2";
      }
      if (label === "@swap") {
        if (!panel.circuitState.plusAtA) continue;
        label = "Swap leads";
      }
      const buttons = panel.querySelectorAll(".lab-options button, .walk-tools button");
      const match = [...buttons].find((b) => b.textContent.trim() === label);
      if (!match) throw new Error("Missing control " + label + " for " + panel.id);
      match.click();
    }
  }

  function node(parent, tag, cls, text) {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text) el.textContent = text;
    if (tag === "button") el.type = "button";
    parent.append(el);
    return el;
  }
  function exercise(panel, [prompt, guesses, preset, cue, why, reasoning]) {
    const head = panel.querySelector("header");
    const answer = panel.querySelector(".walk-answer");
    const top = node(panel, "div", "inquiry");
    head.after(top);
    const row = node(top, "div", "iq-row");
    node(row, "strong", "iq-step", "1  Predict");
    node(row, "span", "iq-hint", "Optional · Ungraded");
    const question = node(top, "p", "iq-question", prompt);
    question.id = panel.id + "-predict";
    const actions = node(top, "div", "iq-actions");
    const choices = node(actions, "div", "iq-choices");
    choices.setAttribute("role", "group");
    choices.setAttribute("aria-labelledby", question.id);
    let pick = "";
    const buttons = guesses.map((text) => {
      const button = node(choices, "button", "iq-pick", text);
      button.setAttribute("aria-pressed", "false");
      button.onclick = () => {
        pick = text;
        buttons.forEach((b) => b.setAttribute("aria-pressed", String(button === b)));
      };
      return button;
    });
    const run = node(actions, "button", "iq-go", "2  Observe ↓");
    const read = node(top, "div", "iq-read");
    read.hidden = true;
    read.setAttribute("role", "status");
    node(read, "span", "", cue + " ");
    const link = node(read, "a", "", "3  Explain ↓");
    const bottom = node(panel, "div", "reflection");
    answer.after(bottom);
    bottom.hidden = true;
    bottom.id = panel.id + "-explain";
    bottom.tabIndex = -1;
    link.href = "#" + bottom.id;
    link.onclick = (e) => {
      e.preventDefault();
      bottom.focus({ preventScroll: true });
      bottom.scrollIntoView({ block: "nearest" });
    };
    const title = node(bottom, "div", "iq-row");
    node(title, "strong", "iq-step", "3  Explain");
    const prediction = node(title, "span", "iq-hint");
    const label = node(bottom, "label", "iq-why", why);
    const writing = node(label, "textarea", "iq-writing");
    writing.rows = 2;
    writing.autocomplete = "off";
    writing.spellcheck = false;
    writing.placeholder = "I expected … I saw … because …";
    node(
      bottom,
      "div",
      "iq-hint",
      "Explain aloud or jot a note here. This page does not save or submit your response.",
    );
    const detail = node(bottom, "details", "iq-reason");
    node(detail, "summary", "", "Compare your reasoning");
    node(detail, "p", "", reasoning);
    const reset = node(bottom, "button", "iq-clear", "Clear response");
    reset.onclick = () => {
      pick = writing.value = prediction.textContent = "";
      for (const b of buttons) {
        b.disabled = false;
        b.setAttribute("aria-pressed", "false");
      }
      detail.open = false;
      read.hidden = bottom.hidden = true;
      run.textContent = "2  Observe ↓";
      buttons[0].focus({ preventScroll: true });
      top.scrollIntoView({ block: "nearest" });
    };
    run.onclick = () => {
      observe(panel, preset);
      prediction.textContent = pick ? "Your prediction · " + pick : "Compare what you expected with the reading.";
      for (const b of buttons) b.disabled = true;
      read.hidden = bottom.hidden = false;
      run.textContent = "2  Replay ↓";
      run.focus({ preventScroll: true });
      top.scrollIntoView({ block: "start" });
    };
  }

  for (const panel of document.querySelectorAll("section.walk")) {
    const activity = panel.dataset.week ? labs[+panel.dataset.week] : chapters[panel.id.slice(5)];
    if (activity) exercise(panel, activity);
  }
})();
