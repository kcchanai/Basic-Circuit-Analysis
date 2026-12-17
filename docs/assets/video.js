// Keep the page and its worked examples independent of the video host.
(() => {
  let api;
  let active;
  function youtubeAPI() {
    if (window.YT?.Player) return Promise.resolve(window.YT);
    if (!api) {
      api = new Promise((resolve, reject) => {
        const previous = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          resolve(window.YT);
          previous?.();
        };
        const script = document.createElement("script");
        script.src = "https://www.youtube.com/iframe_api";
        script.onerror = () => {
          api = null;
          reject(new Error("YouTube API unavailable"));
        };
        document.head.append(script);
      });
    }
    return api;
  }

  for (const section of document.querySelectorAll(".video-lesson")) {
    const box = section.querySelector(".lesson-player");
    const status = section.querySelector(".lesson-status");
    const links = section.querySelectorAll("a[data-time]");
    const watch = section.querySelector(".lesson-watch");
    const watchURL = watch.href;
    const poster = box.querySelector(".lesson-poster");
    const cues = JSON.parse(box.dataset.cues);
    let frame, player, timer, timeout;
    let captions = false;
    let lastTime = 0;

    // Keep the authored captions outside the picture so a bottom label stays visible.
    const strip = document.createElement("div");
    strip.className = "lesson-captions";
    strip.hidden = true;
    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.textContent = "CC below";
    toggle.className = "lesson-toggle";
    toggle.setAttribute("aria-label", "English captions below the video");
    toggle.setAttribute("aria-pressed", "false");
    toggle.title = "Show or hide English captions below the video";
    function paint() {
      const time = player?.getCurrentTime?.();
      const cue = captions && Number.isFinite(time) && player.getPlayerState() !== 0
        ? cues.find(c => c.start <= time && time < c.end) : null;
      strip.hidden = !cue;
      if (strip.textContent !== (cue?.text ?? "")) strip.textContent = cue?.text ?? "";
    }
    function updateCaptions() {
      clearInterval(timer);
      paint();
      if (captions && player) timer = setInterval(paint, 120);
    }
    toggle.onclick = () => {
      captions = !captions;
      toggle.setAttribute("aria-pressed", String(captions));
      updateCaptions();
    };
    function notice(message) {
      status.textContent = message;
      status.hidden = !message;
    }
    function reset() {
      clearTimeout(timeout);
      clearInterval(timer);
      player?.destroy?.();
      player = frame = null;
      box.replaceChildren(poster);
      strip.hidden = true;
      if (active === pause) active = null;
    }
    function pause() {
      clearTimeout(timeout);
      if (player) player.pauseVideo();
      else if (frame) reset();
      clearInterval(timer);
      if (active === pause) active = null;
    }
    function activate() {
      if (active && active !== pause) active();
      active = pause;
    }
    function failed() {
      reset();
      notice("The player could not load. Use the YouTube link below to open this moment, or read the transcript.");
    }
    function checkStart() {
      clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (frame && ![0, 1, 2].includes(player?.getPlayerState?.())) {
          notice("Still waiting? The YouTube link below opens this moment directly. The transcript is also available.");
        }
      }, 8000);
    }
    function load(time) {
      const iframe = document.createElement("iframe");
      const params = new URLSearchParams({
        enablejsapi: "1", origin: location.origin, playsinline: "1",
        autoplay: "1", rel: "0", start: String(Math.floor(time))
      });
      iframe.title = section.querySelector("header strong").textContent + " · YouTube";
      iframe.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen; web-share";
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = "strict-origin-when-cross-origin";
      iframe.src = "https://www.youtube-nocookie.com/embed/" + box.dataset.youtube + "?" + params;
      frame = iframe;
      box.replaceChildren(iframe);

      youtubeAPI().then(YT => {
        if (frame !== iframe) return;
        new YT.Player(iframe, { events: {
          onReady(event) {
            if (frame !== iframe) return;
            player = event.target;
            if (lastTime !== time) player.seekTo(lastTime, true);
            updateCaptions();
          },
          onStateChange(event) {
            if (frame !== iframe || !player) return;
            if (event.data === YT.PlayerState.PLAYING) {
              clearTimeout(timeout);
              activate();
              notice("");
              updateCaptions();
            } else if (event.data === YT.PlayerState.BUFFERING) {
              checkStart();
            } else if (event.data === YT.PlayerState.ENDED) {
              clearInterval(timer);
              strip.hidden = true;
            } else paint();
          },
          onError() { if (frame === iframe) failed(); },
          onAutoplayBlocked() {
            if (frame === iframe) notice("Press play in the YouTube player to continue.");
          }
        } });
      }).catch(() => {
        if (frame === iframe) notice("For replay and captions, use Watch on YouTube or the transcript.");
      });
    }

    for (const link of section.querySelectorAll(".lesson-try")) {
      link.hidden = !document.getElementById(link.hash.slice(1));
      link.addEventListener("click", pause);
    }
    // YouTube requires an HTTP(S) referrer. Keep the original watch links on file://.
    if (!/^https?:$/.test(location.protocol)) continue;
    section.querySelector(".lesson-actions").prepend(toggle);
    box.after(strip);
    for (const link of links) {
      link.addEventListener("click", event => {
        if (event.ctrlKey || event.shiftKey || event.altKey || event.metaKey || event.button !== 0) return;
        if (box.clientWidth < 200) return;
        event.preventDefault();
        activate();
        notice("");
        lastTime = Number(link.dataset.time);
        const seconds = Math.floor(lastTime);
        const stamp = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
        watch.href = seconds ? watchURL + "&t=" + seconds + "s" : watchURL;
        watch.textContent = seconds ? "Watch on YouTube at " + stamp + " ↗" : "Watch on YouTube ↗";
        checkStart();
        if (player) {
          player.seekTo(lastTime, true);
          if (player.getPlayerState() !== 1) player.playVideo();
        } else if (!frame) load(lastTime);
        frame?.focus({ preventScroll: true });
        box.scrollIntoView({ block: "center" });
      });
    }
  }
  const sourceDirection = document.querySelector(".source-direction");
  if (sourceDirection) {
    const updateSource = () => {
      const down = sourceDirection.querySelector("input:checked").value === "down";
      const signed = down ? 1 : -1;
      // −9 + I₁ + 2I₂ = 0 and I₁ − I₂ = signed, with currents in mA.
      const right = 9 - signed;
      const left = right + 3 * signed;
      sourceDirection.querySelector("output").textContent =
        (down ? "Downward. I₁ − I₂ = +1 mA." : "Upward. I₁ − I₂ = −1 mA.") +
        " I₁ = " + left + "/3 mA and I₂ = " + right + "/3 mA. The outer loop still gives −9 + I₁ + 2I₂ = 0.";
    };
    sourceDirection.addEventListener("change", updateSource);
    updateSource();
    sourceDirection.hidden = false;
  }
  const probe = document.querySelector(".probe-reading");
  if (probe) {
    const showReading = () => {
      const down = probe.querySelector("input:checked").value === "down";
      probe.querySelector("output").textContent = down
        ? "↓ Down positive. 3.0 − 1.5 = +1.5 mA. Current flows from A to ground."
        : "↑ Up positive. 1.5 − 3.0 = −1.5 mA. Current still flows from A to ground.";
    };
    probe.addEventListener("change", showReading);
    showReading();
    probe.hidden = false;
  }
  const balance = document.querySelector("#try-how-many-node-equations .node-balance");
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
