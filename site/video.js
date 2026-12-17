// Video controls, caption tracks and downloads also work without this enhancement.
(() => {
  const lessons = [...document.querySelectorAll(".video-lesson")];
  for (const section of lessons) {
    const media = section.querySelector("video");
    // Keep the diagram unobstructed at reading width. Switch to native text
    // tracks when the browser puts the video alone in full screen.
    const track = media.textTracks[0];
    if (track) {
      const strip = document.createElement("div");
      strip.className = "lesson-captions";
      strip.hidden = true;
      const label = document.createElement("button");
      label.type = "button";
      label.textContent = "CC";
      label.className = "lesson-toggle";
      label.setAttribute("aria-label", "English captions");
      label.title = "Show or hide English captions";
      section.querySelector(".lesson-actions").prepend(label);
      media.after(strip);
      let started = false;
      let captions = false;
      let full = false;
      function paint() {
        strip.hidden = !started || !captions || full || track.mode !== "hidden" || media.ended;
        strip.textContent = Array.from(track.activeCues || [], (cue) => cue.text).join(" ");
      }
      function sync() {
        const next = captions ? (full ? "showing" : "hidden") : "disabled";
        if (track.mode !== next) track.mode = next;
        label.setAttribute("aria-pressed", String(captions));
        paint();
      }
      function fullscreen(on) {
        if (on === full) return;
        full = on;
        sync();
      }
      label.onclick = () => {
        captions = !captions;
        sync();
      };
      media.addEventListener("play", () => {
        started = true;
        sync();
      });
      media.addEventListener("ended", paint);
      media.addEventListener("loadedmetadata", sync);
      track.addEventListener("cuechange", paint);
      media.textTracks.addEventListener("change", () => {
        // Honor a viewer changing captions via the native controls.
        if (started && track.mode !== "hidden") {
          captions = track.mode === "showing";
          label.setAttribute("aria-pressed", String(captions));
        }
        paint();
      });
      document.addEventListener("fullscreenchange", () => fullscreen(document.fullscreenElement === media));
      media.addEventListener("webkitbeginfullscreen", () => fullscreen(true));
      media.addEventListener("webkitendfullscreen", () => fullscreen(false));
      sync();
    }
    for (const modelLink of section.querySelectorAll(".lesson-try")) {
      modelLink.hidden = !document.getElementById(modelLink.hash.slice(1));
      modelLink.addEventListener("click", () => media.pause());
    }
    media.addEventListener("play", () => {
      for (const other of lessons) if (other !== section) other.querySelector("video").pause();
    });
    for (const jump of section.querySelectorAll("a[data-time]")) {
      jump.addEventListener("click", (e) => {
        if (e.ctrlKey || e.shiftKey || e.altKey || e.metaKey || e.button !== 0) return;
        e.preventDefault();
        media.currentTime = Number(jump.dataset.time);
        media.focus({ preventScroll: true });
        media.scrollIntoView({ block: "center" });
        media.play().catch(() => {
          // Native playback and the direct media link remain available.
        });
      });
    }
  }
  const balance = document.querySelector(".node-balance");
  if (balance) {
    const feedback = {
      in: "A plus sign counts an entering current. Which way does the new arrow point at B?",
      out: "Correct. The new current leaves B, so subtract i₅ in the equation at B.",
      none: "Trace each branch touching B. Have you counted all three currents?",
    };
    balance.addEventListener("change", (event) => {
      balance.querySelector("output").textContent = feedback[event.target.value];
    });
    balance.hidden = false;
  }
  const recorder = document.querySelector(".recorder-comparison");
  if (recorder) {
    const load = recorder.querySelector("#recorder-load");
    const reading = recorder.querySelector("output");
    function compare() {
      const r = Number(recorder.querySelector("input:checked").value);
      const input = Number(load.value);
      const lower = (r * input) / (r + input);
      const volts = 12 * lower / (r + lower);
      // Compare the exact 95% condition before rounding the displayed voltage.
      const pass = 2 * input >= 19 * r;
      recorder.querySelector("#recorder-ohms").textContent = input + " kΩ";
      load.setAttribute("aria-valuetext", input + " kilohms");
      reading.classList.toggle("low", !pass);
      reading.textContent = `${volts.toFixed(3)} V · ${pass ? "Pass" : "Below 5.70 V"}. Idle current ${(6 / r).toFixed(2)} mA. Lower pair ${lower.toFixed(3)} kΩ.`;
    }
    recorder.addEventListener("input", compare);
    for (const button of recorder.querySelectorAll("[data-load]")) {
      button.onclick = () => {
        load.value = button.dataset.load;
        compare();
      };
    }
    compare();
    recorder.hidden = false;
  }
  if (location.hash.startsWith("#video-"))
    requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
})();
