// The original link remains available with modifier-click, a context menu or no JS.
(() => {
  const links = document.querySelectorAll("a.figure-open, a.guide-figure");
  if (!links.length || typeof HTMLDialogElement === "undefined") return;
  const viewer = document.createElement("dialog");
  viewer.className = "figure-viewer";
  viewer.setAttribute("aria-label", "Enlarged figure");
  viewer.innerHTML = `<div class="figure-commands">
    <div class="viewer-animation"></div>
    <button type="button" aria-label="Zoom out of figure">−</button>
    <button type="button" aria-label="Fit figure to window">Fit</button>
    <button type="button" aria-label="Zoom in on figure">+</button>
    <a target="_blank" rel="noopener">Original ↗</a>
    <button type="button" autofocus>Close</button></div>
    <div class="figure-pan" tabindex="0" role="group" aria-label="Figure. Use arrow keys to pan when zoomed in."><img alt="" draggable="false"></div>`;
  document.body.append(viewer);
  const pan = viewer.querySelector(".figure-pan"),
    full = pan.querySelector("img");
  const [less, fit, more, close] = viewer.querySelectorAll("button"),
    original = viewer.querySelector("a");
  const animation = viewer.querySelector(".viewer-animation");
  let zoom = 1,
    moving,
    active,
    drag;

  function movieControls(slot, img, source) {
    const { clip, duration, name } = source.dataset;
    if (!clip) return;
    const play = document.createElement("button"),
      gif = document.createElement("a");
    play.type = "button";
    const label = "▶ Play trace · " + Math.round(+duration / 1000) + " s";
    play.textContent = label;
    play.title = name;
    gif.href = clip;
    gif.download = clip.split("/").pop();
    gif.textContent = "GIF ↓";
    gif.setAttribute("aria-label", "Download animation of " + name);
    const still = img.src;
    function stop() {
      clearTimeout(timer);
      img.onload = img.onerror = null;
      img.src = still;
      play.textContent = label;
      moving = null;
    }
    let timer;
    play.onclick = () => {
      if (moving?.img === img) return stop();
      moving?.stop();
      moving = { img, stop };
      play.textContent = "■ Stop trace";
      img.onload = () => {
        timer = setTimeout(stop, Number(duration) + 150);
      };
      img.onerror = () => {
        stop();
        play.textContent = "Animation unavailable";
        play.disabled = true;
      };
      img.src = clip;
    };
    slot.append(play, gif);
  }
  function resize(next) {
    if (!viewer.open || !active) return;
    const w = pan.clientWidth,
      h = pan.clientHeight;
    const cx = (pan.scrollLeft + w / 2) / Math.max(w, pan.scrollWidth);
    const cy = (pan.scrollTop + h / 2) / Math.max(h, pan.scrollHeight);
    zoom = Math.max(1, Math.min(6, next));
    const aspect = active.naturalWidth / active.naturalHeight || active.width / active.height || 1;
    full.style.width = Math.floor(Math.min(w, h * aspect) * zoom) + "px";
    pan.scrollLeft = pan.scrollWidth * cx - w / 2;
    pan.scrollTop = pan.scrollHeight * cy - h / 2;
    less.disabled = zoom <= 1;
    more.disabled = zoom >= 6;
    fit.textContent = zoom === 1 ? "Fit" : Math.round(zoom * 100) + "%";
    pan.classList.toggle("pannable", zoom > 1);
  }
  more.onclick = () => resize(zoom * 1.5);
  less.onclick = () => resize(zoom / 1.5);
  fit.onclick = () => resize(1);
  close.onclick = () => viewer.close();
  viewer.onclose = () => {
    moving?.stop();
    full.removeAttribute("src");
    animation.replaceChildren();
    active = null;
  };
  viewer.onkeydown = (e) => {
    if (e.key === "+" || e.key === "=") more.click();
    if (e.key === "-") less.click();
    if (e.key === "0") fit.click();
  };
  window.addEventListener("resize", () => resize(zoom));
  pan.onpointerdown = (e) => {
    if (zoom <= 1 || e.pointerType === "touch") return;
    pan.setPointerCapture(e.pointerId);
    drag = { x: pan.scrollLeft + e.clientX, y: pan.scrollTop + e.clientY };
  };
  pan.onpointermove = (e) => {
    if (!drag || !pan.hasPointerCapture(e.pointerId)) return;
    pan.scrollLeft = drag.x - e.clientX;
    pan.scrollTop = drag.y - e.clientY;
  };
  pan.onlostpointercapture = () => {
    drag = null;
  };
  for (const link of links) {
    const image = link.querySelector("img");
    if (!image) continue;
    link.title = "Enlarge figure";
    link.setAttribute("aria-haspopup", "dialog");
    function open(e) {
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      moving?.stop();
      active = image;
      full.src = original.href = link.href;
      full.alt = image.alt;
      movieControls(animation, full, image);
      viewer.showModal();
      resize(1);
    }
    link.addEventListener("click", open);
    if (image.dataset.clip) {
      const bar = document.createElement("span");
      bar.className = "figure-bar";
      movieControls(bar, image, image);
      const expand = document.createElement("button");
      expand.type = "button";
      expand.textContent = "Enlarge ↗";
      expand.onclick = open;
      bar.append(expand);
      link.after(bar);
    }
  }
  window.addEventListener("beforeprint", () => moving?.stop());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) moving?.stop();
  });
})();
