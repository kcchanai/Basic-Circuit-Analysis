import fs from "node:fs";

// Each lesson has one full player. Other sections link to that same player.
const source = (file) => new URL("./assets/videos/" + file, import.meta.url);
const placement = {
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
  "sensor-mystery": {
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
  nodes: "Node voltage",
  meshes: "Mesh current",
  thevenin: "Source transformations and Thévenin",
};
const related = {
  "chapter-1": ["give-each-measurement-a-reference", "first-reading"],
  "chapter-4": ["worked-example--transform-the-source-in-a-bias-supply", "thevenin"],
  "chapter-5": ["worked-example--when-the-virtual-ground-moves", "op-amp"],
  "chapter-6": ["capacitor-voltage-cannot-jump-instantaneously", "rc-cursors"],
  "chapter-7": ["measure-the-time-constant-on-the-voltage-trace", "rc-cursors"],
  "lab-3": ["read-first", "sensor-mystery"],
  "lab-15": ["read-first", "one-volt-dash"],
  "lab-4": ["read-first", "nodes"],
  "lab-5": ["read-first", "meshes"],
  "lab-6": ["read-first", "thevenin"],
};
const clock = (s) => Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0");

export const videos = JSON.parse(fs.readFileSync(source("index.json"), "utf8")).map((row) => {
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
    !cues.some((q) => q.start <= row.pause && q.end >= row.pause + 4.8)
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
    track: Buffer.from(vtt).toString("base64"),
  };
});

const target = (lesson, chapters, labs, route, relative) => {
  const list = lesson.kind === "chapter" ? chapters : labs;
  const item = list.find((page) => page.number === lesson.number);
  return relative(route, item.route) + "#video-" + lesson.id;
};

export function videoDirectory(chapters, labs, route, relative, esc) {
  const order = ["first-reading", "sensor-mystery", "nodes", "meshes", "thevenin", "op-amp", "rc-cursors", "one-volt-dash", "aladdin"];
  const cards = order.map((id) => {
    const lesson = videos.find((v) => v.id === id);
    return `<a class="video-index-item"${lesson.shortFilm ? ` data-break="${lesson.shortFilm.style}"` : ""} href="${target(lesson, chapters, labs, route, relative)}">
      <span class="video-index-icon" aria-hidden="true">▶</span>
      <span><small>${lesson.label}${lesson.shortFilm ? " · Circuit Break" : ""}</small>${esc(lesson.title)}</span><time datetime="PT${lesson.seconds}S">${lesson.runtime}</time></a>`;
  });
  return `<section class="guide-block" id="videos"><h2>Walkthroughs and Circuit Breaks</h2>
    <p>Use a walkthrough to follow a calculation or lab step. For a quick challenge, try the optional Circuit Break animations in Chapters 3 and 8. Make a prediction during the five-second pause, then test your reasoning on the page.</p>
    <div class="video-index">${cards.join("")}</div></section>`;
}

function player(lesson, route, relative, esc) {
  const src = relative(route, "media/videos/" + lesson.slug);
  const key = "video-" + lesson.id;
  const film = lesson.shortFilm;
  const paragraphs = lesson.sections
    .map(
      ({ start, text }, i) =>
        `<p><a class="lesson-seek" href="${src}.mp4#t=${start}" data-time="${Math.max(0, start - 0.08).toFixed(2)}" aria-label="Play section ${i + 1} at ${clock(start)}">${clock(start)}</a> ${esc(text)}${film?.visuals[i] ? ` <em class="lesson-scene">${esc(film.visuals[i])}</em>` : ""}</p>`,
    )
    .join("");
  // A data track works both on GitHub Pages and when a student opens the saved site with file://.
  return `<section id="${key}" class="video-lesson"${film ? ` data-break="${film.style}"` : ""} aria-labelledby="${key}-title">
    <header><div class="lesson-kicker">${film ? `Circuit Break <span>·</span> ${film.format}` : "Video walkthrough"} <span>·</span> ${lesson.runtime}</div>
      <strong id="${key}-title">${esc(lesson.title)}</strong>
      <p>${esc(lesson.prompt)}</p></header>
    <video width="1920" height="1080" controls playsinline preload="none" poster="${src}.jpg"
      aria-labelledby="${key}-title" src="${src}.mp4">
      <track kind="captions" srclang="en" label="English" default src="data:text/vtt;base64,${lesson.track}">
      <a href="${src}.mp4">Open the MP4</a>
    </video>
    ${film ? `<p class="lesson-follow"><strong>After watching</strong> ${esc(film.followUp)}</p>\n    ` : ""}<div class="lesson-actions">
      <a href="${src}.mp4#t=${lesson.replay}" data-time="${lesson.replay}">Replay prediction</a>
      <a class="lesson-try" href="#${lesson.figure}"${lesson.kind === "chapter" ? " hidden" : ""}>${film?.action ?? "Try the figure"}</a>
      <a href="${src}.mp4" download>Download MP4</a>
    </div>
    <details><summary>Transcript and captions</summary>
      <div class="lesson-text"><p class="lesson-credit">${film?.credit ?? "Narrated with the ElevenLabs Mentor AI voice."} <a href="${src}.vtt" download>Download captions</a></p>${paragraphs}</div>
    </details>
  </section>`;
}

function insert(body, id, fragment) {
  const found = body.match(new RegExp('<h[234] id="' + id + '">[^]*?</h[234]>(?:\\s*<p>[^]*?</p>)?'));
  if (!found) throw new Error("Missing video placement at " + id);
  const i = found.index + found[0].length;
  return body.slice(0, i) + "\n" + fragment + body.slice(i);
}

export function attachVideos(item, body, chapters, labs, relative, esc) {
  const local = videos.filter((v) => v.kind === item.kind && v.number === item.number);
  for (const lesson of local) body = insert(body, lesson.heading, player(lesson, item.route, relative, esc));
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
