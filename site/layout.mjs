import path from "node:path";
import { labModes } from "./lab-scenes.mjs";
import { attachVideos, videoDirectory, videos } from "./videos.mjs";
import { dueSummary, planIncludes, practiceTips, weeklyPlan } from "./weekly-plan.mjs";
import { chapterQuestions, questionDirectory } from "./pat-study.mjs";
import { finalExam, formatGuide, recommendation, weeks } from "./weeks.mjs";
import {
  units,
  chapterDescriptions,
  pdfArchive,
  starterArchive,
  studyRoute,
  quickTopics,
  unitOf,
  rangeName,
  isShortLab,
} from "./course.mjs";

export const esc = (value) =>
  String(value).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export const relative = (from, to) =>
  path.posix
    .relative(path.posix.dirname(from), to)
    .split("/")
    .map(encodeURIComponent)
    .join("/");
const chapterIndex = "textbook/index.html",
  labIndex = "labs/index.html";
const report = "labs/report-guide.html",
  semester = "labs/semester-outline.html";
const prefix = (item) =>
  item.kind === "chapter" ? "Chapter " + item.number : "Week " + item.number;
const navLink = (route, target, label, extra = "") =>
  `<a href="${esc(relative(route, target))}"${extra}>${esc(label)}</a>`;
const inUnit = (items, unit) => items.filter((item) => unitOf(item) === unit);
const bookIcon = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40">' +
  '<rect width="40" height="40" rx="8" fill="#064e4b"/>' +
  '<path fill="white" d="M7 31v-6h2l1 3h5C4 20 8 7 20 7s16 13 5 21h5l1-3h2v6H22v-3c8-6 7-19-2-19s-10 13-2 19v3Z"/></svg>'
);
const navItems = [
  ["index.html", "Overview"],
  [chapterIndex, "Textbook"],
  [labIndex, "Weekly plan & labs"],
  [studyRoute, "Study guide"],
  [report, "Report guide"],
];

function page(route, title, active, content, description, script = "", includeModels = true) {
  const lab = script === "assets/lab-tools.js";
  const current = (entry) =>
    entry === active
      ? ' aria-current="' + (route === entry ? "page" : "location") + '"'
      : "";
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · ECE 211</title><meta name="description" content="${esc(description)}">
<meta name="theme-color" content="#064e4b">${route === "index.html" || route.startsWith("textbook/") || lab ? `
<link rel="icon" type="image/svg+xml" href="${bookIcon}">` : ""}
${script ? `<script src="${relative(route, script)}" defer></script>
<link rel="stylesheet" href="${relative(route, "assets/walkthroughs.css")}">` : ""}
<link rel="stylesheet" href="${relative(route, "assets/katex/katex.min.css")}"><link rel="stylesheet" href="${relative(route, "assets/course.css")}">${script || route === "index.html" ? `
<link rel="stylesheet" href="${relative(route, "assets/models.css")}">
${lab ? `<link rel="stylesheet" href="${relative(route, "assets/lab-tools.css")}">` : `<script src="${relative(route, "assets/walkthroughs.js")}" defer></script>`}
${includeModels ? `<script src="${relative(route, "assets/models.js")}" defer></script>` : ""}
${script ? `<link rel="stylesheet" href="${relative(route, "assets/inquiry.css")}"><script src="${relative(route, "assets/inquiry.js")}" defer></script>` : ""}` : ""}
<script src="${relative(route, "assets/figures.js")}" defer></script>${content.includes('class="video-lesson"') ? `\n<script src="${relative(route, "assets/video.js")}" defer></script>` : ""}
</head><body><a class="skip" href="#main">Skip to content</a>
<header class="mast"><div class="wrap mast-inner"><a class="brand" href="${relative(route, "index.html")}"><span class="brand-mark" aria-hidden="true">Ω</span><span>Circuit Analysis</span></a>
<nav class="primary-nav" aria-label="Main navigation">${navItems.map(([to, label]) => navLink(route, to, label, current(to))).join("")}</nav></div></header>
<main id="main" tabindex="-1">${content}</main>
<footer><div class="wrap foot-inner"><span><b>ECE 211</b> · Kapiʻolani Community College</span><nav aria-label="Course resources"><a href="${relative(route, studyRoute)}#practice-by-chapter">Practice by chapter</a>${navLink(route, semester, "Semester outline")}<a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></nav></div></footer></body></html>`;
}
const labsFor = (item, labs) => labs.filter((l) => planIncludes(l, item.number));
const fileLink = (route, target, label) =>
  navLink(route, target, label, ` download="${esc(path.posix.basename(target))}"`);

// Small visual cues for the same eight activities students will open.
function topicIcon(i) {
  const paths = [
    '<circle cx="29" cy="21" r="14"/><path d="M21 17Q29 9 37 17M29 24l6-8M5 20h10m28 0h11M7 12v6m-3-3h6m39 0h6"/>',
    '<path d="M7 17V8h12l3-4 5 8 5-8 5 8 3-4h11v24H7v-8m-5-7h10m-8 6h6m13-3h12m-4-4 4 4-4 4"/>',
    '<path d="M10 6h15v4l-5 2 10 3-5 2v6l-5 2 10 3-5 2v5H10m15-15h22"/><circle cx="25" cy="20" r="2"/><circle cx="50" cy="20" r="3"/>',
    '<path d="M4 7h50v26H4zM29 7v26M21 23a6 6 0 1 1 0-6l-4 1m4-1-1-4m26 10a6 6 0 1 1 0-6l-4 1m4-1-1-4"/>',
    '<path d="M14 10h30v20H14v-7a3 3 0 0 0 0-6zM18 5v5m7-5v5m8-5v5m7-5v5M18 30v5m7-5v5m8-5v5m7-5v5"/><circle cx="21" cy="24" r="1"/>',
    '<path d="M3 24h7c0-14 10-14 10 0 0-14 10-14 10 0 0-14 10-14 10 0 0-14 10-14 10 0h6M11 9h38"/>',
    '<path d="M4 32h7V8h42" stroke-dasharray="2 4" opacity=".6"/><path d="M4 32h7Q18 8 53 8"/>',
    '<path d="M3 20h52" stroke-dasharray="2 4" opacity=".6"/><path d="M3 20Q7-12 15 20T27 20Q32 4 38 20T48 20Q51 13 55 20"/>',
  ];
  return `<svg class="model-icon" width="58" height="40" viewBox="0 0 58 40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round">${paths[i]}</svg>`;
}

export function home(chapters, labs) {
  const route = "index.html";
  const chapter = (n) => chapters.find((item) => item.number === n);
  const topics = quickTopics
    .map(
      ([n, label, id]) =>
        `<a href="${relative(route, chapter(n).route)}#${esc(id)}">${esc(label)}</a>`,
    )
    .join("");
  const rows = chapters.map((item) => {
    const weeks = labsFor(item, labs).map((lab) =>
      navLink(route, lab.route, prefix(lab), ` aria-label="Week ${lab.number} lab · ${esc(lab.title)}"`)
    ).join("");
    return `<li><a class="chapter-link" href="${relative(route, item.route)}"><span class="entry-number">${String(item.number).padStart(2, "0")}</span>${esc(item.title)}</a><div class="week-links">${weeks}</div></li>`;
  }).join("");
  return page(
    route,
    "Basic Circuit Analysis",
    route,
    `<div class="hero-band"><div class="wrap hero">
<div class="hero-copy"><p class="eyebrow">ECE 211 <span>·</span> Kapiʻolani Community College</p>
<h1>Basic Circuit<br>Analysis</h1>
<p class="hero-intro">Start with your week. Watch Circuit Break as you read, try the optional chapter tutor and test your prediction in the lab.</p>
<div class="actions">${navLink(route, labIndex, "Find my week", ' class="button primary"')}${navLink(route, chapters[0].route, "Read Chapter 1", ' class="button secondary"')}</div></div>
<figure class="cover home-model" id="walk-preview" hidden>
<div class="plot-title"><div><p>Series RLC · Chapter 8</p><h2>Where does the energy go?</h2></div></div>
<p class="preview-question"><b>Predict</b> whether current stops at zero volts. <b>Observe</b> the reading at First zero. <b>Explain</b> what keeps charge moving.</p>
<div class="walk-stage"></div><div class="walk-tools"></div>
<div class="walk-answer" aria-live="polite"></div>
<figcaption><span>60 Ω · 0.25 H · 100 µF</span><a href="${relative(route, chapter(8).route)}#walk-energy">See the waveforms →</a></figcaption></figure>
<figure class="cover cover-static"><div class="plot-title"><div><p>Series RLC · Chapter 8</p><h2>Which trace rings?</h2></div><span>1 V step</span></div>
<img src="assets/series-step.png" width="1080" height="520" alt="For a 1 V step, the 20 ohm series RLC overshoots and rings. The 100 ohm response is critical and the 250 ohm response approaches 1 V more slowly.">
<div class="plot-legend" aria-label="Series resistances"><span><i></i>20 Ω</span><span><i></i>100 Ω</span><span><i></i>250 Ω</span></div>
<figcaption><span>L = 0.25 H · C = 100 µF</span><a href="${relative(route, chapter(8).route)}#self-check">Try a different resistance →</a></figcaption></figure>
</div></div>
<div class="wrap home-body">
  <section id="chapters"><div class="section-top"><h2>Chapters and labs</h2>${navLink(route, semester, "16-week schedule")}</div>
    <ol class="home-chapters">${rows}</ol>
    <div class="capstone"><span class="range">Week 16</span>${navLink(route, labs.at(-1).route, "Design a net-zero house with Aladdin →")}</div>
  </section>
  <aside class="resources"><h2>Study materials</h2>
    <p><a href="${studyRoute}#pat-weeks">PAT quiz priorities by week</a><span>${recommendation}</span></p>
    <p>${navLink(route, studyRoute, "How to study a circuit")}<span>Start with a voltmeter, then try a self-check for each chapter.</span></p>
    <p><a href="${relative(route, chapter(4).route)}#node-voltage-method">Walk through a circuit</a><span>Follow the same sensor through node voltages, mesh currents and equivalent circuits.</span></p>
    <p><a href="${relative(route, chapter(6).route)}#capacitor-voltage-cannot-jump-instantaneously">Explore a capacitor in 3D</a><span>Rotate the plates and follow the voltage as current reverses.</span></p>
    <p>${fileLink(route, pdfArchive, "All eight chapter PDFs (ZIP)")}<span>Keep the extracted files together to use the chapter links offline.</span></p>
    <p>${fileLink(route, starterArchive, "All LTspice starters (ZIP)")}<span>Get the schematics and saved plots for Weeks 1–15.</span></p>
    <p>${navLink(route, report, "Writing your lab report")}<span>See an example and check what belongs in your PDF.</span></p>
  </aside>
</div>
<section class="wrap quick"><div class="section-top"><h2>Explore the models</h2><div class="practice-links"><a href="${relative(route, chapter(8).route)}#self-check">Try the damping self-check →</a><a href="${relative(route, studyRoute)}#videos">Explore all ${videos.length} videos →</a></div></div>
  <div class="model-index">${[
    ["Reverse the probes","signs"], ["Walk a voltage loop","loop"], ["Load a divider","divider"], ["Walk both meshes","meshes"],
    ["Turn over an op amp","pinout"], ["Look inside a coil","coil"], ["Reverse the current","reversal"], ["Trace stored energy","energy"]
  ].map(([title,id],i)=>`<a href="${relative(route,chapter(i+1).route)}#walk-${id}">${topicIcon(i)}<small>Chapter ${i+1}</small>${title} →</a>`).join("")}</div>
</section>
<section class="wrap quick"><div class="section-top"><h2>Find a concept</h2><a href="${relative(route, chapter(1).route)}#book-topic-index">Full topic index</a></div><div class="topic-links">${topics}</div></section>`,
    "Open textbook, fifteen LTspice labs and an Aladdin design workbook for ECE 211 Circuit Analysis at Kapiʻolani Community College.",
  );
}

export function directory(kind, items) {
  const book = kind === "chapter",
    route = book ? chapterIndex : labIndex;
  const shownUnits = book ? units.filter((unit) => unit.chapters.length) : units;
  const groups = shownUnits
    .map((u, i) => {
      const rows = inUnit(items, u)
        .map((item) => {
          const description = book
            ? `<p>${esc(chapterDescriptions[item.number - 1])}</p>`
            : `<p>${item.readChapters.length ? esc(item.readChapters.map((n) => "Ch. " + n).join(" · ")) : "Aladdin student workbook"}${isShortLab(item.number) ? ' <span class="short-label">One-page report</span>' : ""}</p>`;
          const when = book ? "" : `<p class="row-deadline">${dueSummary(item.number)}</p>`;
          const notice = !book && [2,9].includes(item.number) ? `<p class="week-event">${weeks[item.number].extra}</p>` : "";
          return `<li><a class="catalog-row" href="${relative(route, item.route)}"><span class="entry-number">${book ? "Chapter" : "Week"} ${String(item.number).padStart(2, "0")}</span><div><h3>${esc(item.title)}</h3>${description}${when}</div></a>${notice}</li>`;
        })
        .join("");
      return `<section id="${u.id}" class="catalog-section unit-${i + 1}"><p class="range">${rangeName("Week", u.weeks)}</p><h2>${esc(u.title)}</h2><p class="unit-intro">${esc(u.blurb)}</p><ul class="catalog-list">${rows}</ul></section>`;
    })
    .join("");
  const jumps = shownUnits
    .map((u) => `<a href="#${u.id}">${esc(u.title)}</a>`)
    .join("");
  const title = book ? "Textbook" : "Weekly plan and labs";
  return page(
    route,
    title,
    route,
    `<div class="wrap directory"><p class="eyebrow">ECE 211 · ${book ? "Open textbook" : "Lab guide"}</p><h1>${title}</h1>
<p class="lede">${book ? "Some chapters span several weeks. Use the weekly plan to find your sections, Circuit Break stories and recommended PAT practice." : "Spring 2027 · Choose a week for the assigned reading, videos, recommended PAT practice and lab. Allow about 30 minutes for the lab and PDF after studying. Submit in Lamakū."}</p>
<p class="weekly-intro">${recommendation} <a href="../study-guide.html#pat-weeks">Find your weekly PAT questions</a> or <a href="../study-guide.html#pat-practice">see how to use Learn and Quiz</a>.</p>
<div class="directory-tools">${book ? navLink(route, items[0].route, "Read Chapter 1", ' class="button primary"') : navLink(route, semester, "Semester outline", ' class="button primary"')}
${book ? `<a class="text-link" href="${relative(route, items[0].route)}#book-topic-index">Book topic index</a>` : navLink(route, report, "PDF report instructions", ' class="text-link"')}
${book ? fileLink(route, pdfArchive, "All chapter PDFs (ZIP)") : fileLink(route, starterArchive, "All LTspice starters (ZIP)")}</div>
<div class="catalog-layout"><aside class="catalog-rail"><p class="rail-title">Course units</p><nav aria-label="Course units">${jumps}${book ? "" : '<a href="#finals">Finals week</a>'}</nav></aside><div>${groups}${book ? "" : `<section class="catalog-section" id="finals"><p class="range">Week 17</p><h2>Finals week</h2><p>${finalExam.split(" · ")[1]}</p><p>Try the final sample problem in Lamakū before revealing the solution. Use the <a href="${relative(route, items.at(-1).route)}#final-practice">Week 16 review</a> for PAT practice. Take the exam independently in Lamakū with Honorlock. Close all AI tools first.</p></section>`}</div></div></div>`,
    book
      ? "Browse the eight open textbook chapters by course unit."
      : "Browse fifteen LTspice experiments and the Week 16 Aladdin design workbook.",
  );
}

export function studyGuide(chapters, labs) {
  const route = studyRoute;
  const diagram = labs[0].figures.get("a01");
  if (!diagram) throw new Error("The study guide needs the Week 1 starter diagram.");
  const skills = chapters.map((chapter) => {
    const { check } = chapter;
    const url = relative(route, chapter.route);
    return `<li>
      <div><a href="${url}#self-check">Chapter ${chapter.number} · ${esc(check.title)}</a><p>${esc(check.skill)}</p></div>
      <div><a href="${url}#${esc(check.section)}">${esc(check.concept)}</a>${navLink(route, labs[check.week - 1].route, `Week ${check.week} lab`)}</div>
    </li>`;
  }).join("");
  return page(
    route,
    "How to study a circuit",
    route,
    `<div class="wrap directory guide">
      <p class="eyebrow">ECE 211 · Study guide</p>
      <h1>How to study a circuit</h1>
      <p class="lede">Try one small change at a time. If you are new to circuits, a prediction as simple as “the voltage will fall” is a good place to start.</p>
      <div class="directory-tools">${navLink(route, labIndex, "Find my week", ' class="button primary"')}<a href="#pat-weeks">Weekly PAT questions</a><a href="#pat-practice">Learn and Quiz</a><a href="#practice-by-chapter">Practice by chapter</a><a href="#videos">All videos</a></div>
      <section class="guide-block" id="pat-practice">
        <h2>Study with PAT</h2>
        <p>${recommendation} Start with your weekly guide in Lamakū. Watch the first Circuit Break story or read its transcript, pause to predict the result and read the assigned sections with the remaining stories. Explain one result in your own words.</p>
        <div class="guide-pair"><div><h3>Learn one topic at a time</h3>${practiceTips()}
        <p>Each tutor covers a full chapter. Work on this week’s topic. You can stop when you can solve a fresh example and explain your answer without a hint.</p></div>
        <div><h3>Get ready for an exam</h3><p>${formatGuide}</p>
        <p>Try the sample before revealing its solution. For another problem, try asking PAT Chat, “Give me a medium question on divider loading. Ask for a choice, a number with units and a short explanation. Wait for my answer.” Change the topic to match your week.</p>
        <p>Use the Honorlock Practice Exam for setup. Close PAT and all other AI tools before a graded exam. For independent practice, cover a worked solution or use a chapter self-check.</p></div></div>
        <div class="topic-links">${chapters.map(c => `<a href="${c.route}#chapter-tutor">Chapter ${c.number} PAT</a>`).join("")}</div>
      </section>
      ${questionDirectory(chapters, labs, esc)}
      <div class="first-reading">
        <div><p class="eyebrow">Your first measurement</p>
          <h2>What if you swap the leads?</h2>
          <p>A Hawaiʻi school is building a monitoring station. Its battery supplies 5 V. Point to P and ground on the drawing.</p>
          <p><strong>1 · Predict.</strong> Read the red lead relative to the black lead. What sign will you get if you swap the two?</p>
          <p><strong>2 · Observe.</strong> <a href="${labs[0].route}#lab-visual">Swap the leads on the Week 1 meter</a>. Compare the display with your prediction.</p>
          <p><strong>3 · Explain.</strong> What changed on the meter? What stayed the same in the circuit?</p>
          <details><summary>Compare your reasoning</summary>
          <p>The meter subtracts the reference lead’s potential from the positive lead’s potential. As drawn, 5 V − 0 V gives +5 V. Reversing the leads gives 0 V − 5 V, or −5 V. You changed the reference. The battery still drives the same current.</p>
          </details>
          <div class="practice-links"><a href="${chapters[0].route}#give-each-measurement-a-reference">Voltage references</a>${navLink(route, labs[0].route, "Try Week 1 in LTspice")}</div>
        </div>
        <a class="guide-figure" href="${diagram}" title="Open full-size diagram"><img src="${diagram}" alt="A 5 V source and 1 kΩ resistor connect between P and ground. The meter’s positive lead touches P and its reference lead touches ground."></a>
      </div>
      ${videoDirectory(chapters, labs, route, relative, esc)}
      <section class="guide-block" id="practice-by-chapter"><h2>Practice by chapter</h2>
        <p>Select any textbook diagram to enlarge it. On graphs with <strong>Play trace</strong>, predict where the marker will go next. Watch once, then explain the change in your own words.</p>
        <p>Use the same three steps in the chapter figures and weekly labs. Pick a prediction or say it aloud. Choose <strong>Observe</strong> to set the controls for that experiment. Read the value, sign and units, then explain the change in your own words before opening the comparison. These exercises are ungraded. The notes disappear when you reload the page.</p>
        <p>Each chapter also has a self-check with a hint, a worked solution and a setting you can change. Try a second setting to see if your explanation still works.</p>
        <ol class="skills-list">${skills}</ol>
      </section>
      <section class="guide-block"><h2>When the numbers disagree</h2>
        <div class="guide-pair"><div>
          <h3>Check the signs</h3>
          <p>For <strong>KCL</strong>, count current entering a node as positive. A 3 mA input splitting into 2 mA and 1 mA gives <strong>+3 mA − 2 mA − 1 mA = 0</strong>.</p>
          <p>For <strong>KVL</strong>, choose a loop direction. Count each crossing from + to − as a positive drop. A 9 V rise and two drops give <strong>−9 V + 3 V + 6 V = 0</strong>. <a href="${labs[1].route}">Check both laws in Week 2</a>.</p>
        </div><div>
          <h3>Test one explanation</h3>
          <p>A 12 V divider gave 6 V yesterday and 3 V today. Did the supply change, or did a sensor draw current? Measure the supply, disconnect the sensor, then compare the two midpoint readings. <a href="${chapters[2].route}#predict-how-a-load-changes-a-divider">Review the divider model</a>.</p>
          <p>When asking a classmate, instructor or AI tutor for help, give your prediction and measurement. Try “I expected 6 V at X relative to ground and measured 3 V with the sensor connected. Which two connections should I check first? Give me one hint and wait.”</p>
        </div></div>
      </section>
      <section class="guide-block"><h2>From a prediction to a lab report</h2>
        <div class="guide-pair"><div>
          <h3>Analyze the starter</h3>
          <p>For Weeks 1–15, open the lab’s assigned reading and download its starter. Extract ZIP files first. Keep each <code>.plt</code> with its matching <code>.asc</code>. Open the schematic in LTspice, run it and compare the same two nodes or the same branch arrow you used on paper.</p>
          <p>${fileLink(route, starterArchive, "All LTspice starters (ZIP)")} · <a href="${semester}#building-a-schematic-in-ltspice">Schematic controls</a></p>
        </div><div>
          <h3>Evaluate and create</h3>
          <p>Build Part B on a blank sheet. Decide what evidence would distinguish two explanations. In your report, connect the measured value to the decision it supports. Include the design note in Weeks 3, 10 and 15. ${navLink(route, report, "PDF report guide")}</p>
          <p>In Week 16, apply the same reasoning to a house. Change one design choice, compare annual net energy in kWh and recommend an option to the homeowner. ${navLink(route, labs.at(-1).route, "Aladdin workbook activity")}</p>
        </div></div>
      </section>
    </div>`,
    "Practice a voltage reading, work through eight ungraded circuit checks and connect predictions to the lab reports.",
  );
}

const chapterTutors = {
  1: { id: "1a0173a2-7839-4643-a542-e48b8993f3a0", prompt: "Reverse only the reference arrow. Explain why the signed current changes while the absorbed power stays the same." },
  2: { id: "e5f89f73-422a-44ac-895e-703c0cb0c45d", prompt: "Choose a loop direction and explain the sign of each voltage drop before writing KVL." },
  3: { id: "df81fa62-e96e-40fd-9502-0af4565285bd", prompt: "Predict what happens to a voltage divider’s output when you connect a sensor across its lower resistor." },
  4: { id: "0ce3be4f-dfaf-4385-ab1e-a9dc0d7818d2", prompt: "Choose a reference node and decide how many independent node-voltage equations your circuit needs." },
  5: { id: "7ddb6393-0349-4604-bae0-a2d43ead67ef", prompt: "Predict whether the requested output voltage of an amplifier is within its supply limits." },
  6: { id: "7a747026-d59b-4de8-bd35-a8ae4084b24c", prompt: "Sketch the current through a capacitor as its voltage ramps up and then holds steady." },
  7: { id: "5dbbcc72-7719-4d8f-a3b5-0de20bb13759", prompt: "Predict how doubling the resistance changes the time required for a series RC circuit to charge." },
  8: { id: "6dbeea57-bf53-43c8-807b-ea1ffe5da021", prompt: "Predict how increasing series resistance changes the ringing in a series RLC step response." },
};

export function reader(item, body, chapters, labs) {
  const { route, kind } = item,
    book = kind === "chapter",
    weekly = kind === "lab";
  const section = book
    ? "Textbook"
    : kind === "report"
      ? "PDF lab report"
      : weekly
        ? "Weekly lab"
        : "Semester outline";
  const entries = book ? chapters : labs;
  const sequence = book || weekly ? entries.indexOf(item) : -1;
  const previous = sequence > 0 ? entries[sequence - 1] : null;
  const next =
    sequence >= 0 && sequence + 1 < entries.length
      ? entries[sequence + 1]
      : null;
  const context = book ? labIndex : chapterIndex;
  const related = book
    ? labsFor(item, labs)
    : weekly
      ? chapters.filter((c) => item.readChapters.includes(c.number))
      : [];
  const toc = item.headings.filter(
    (h) => h.level === 2 || (book && h.level === 3),
  );
  const tocLinks = toc
    .map(
      (h) =>
        `<a class="depth-${h.level}" href="#${esc(h.id)}">${esc(h.text)}</a>`,
    )
    .join("");
  const relatedLinks = related
    .map((x) => navLink(route, x.route, prefix(x) + " · " + x.title))
    .join("");
  const nav = (part, x) =>
    x
      ? `<a href="${relative(route, x.route)}"><small>${part} · ${prefix(x)}</small><span>${esc(x.title)}</span></a>`
      : "";
  const secondary = book ? "Related weekly labs" : "Assigned chapters";
  const chapterTutor = book && chapterTutors[item.number];
  const weeklyLinks = book ? related.map(l => `<a href="${relative(route, l.route)}#week-plan">Week ${l.number}</a>`).join(" · ") : "";
  const tutor = chapterTutor ? `<aside class="chapter-tutor" id="chapter-tutor" aria-labelledby="tutor-title">
    <h2 id="tutor-title">Study with the Chapter ${item.number} tutor</h2>
    <p><strong>Find your sections and videos</strong> · ${weeklyLinks}</p>
    <p>${recommendation}</p>
    <p><strong>Learn</strong> one topic, then try <strong>Quiz</strong> without hints. ${esc(chapterTutor.prompt)}</p>
    ${chapterQuestions(item.number, ch => (ch === item.number ? "" : relative(route, chapters[ch - 1].route)) + "#chapter-tutor", n => relative(route, labs[n - 1].route), esc)}
    <details><summary>Using Learn and Quiz for exam practice</summary>${practiceTips()}<p>${formatGuide} <a href="../study-guide.html#pat-practice">Study tips</a></p></details>
    <p>Opening PAT connects to IFI’s tutor service, which uses Gemini and saves conversations for review. Leave out names, student IDs and other personal details.</p>
    <button type="button" class="button secondary" id="open-chapter-tutor" data-chatbot-id="${chapterTutor.id}" hidden>Open chapter tutor</button>
    <span id="tutor-status" role="status"></span>
    <noscript>Enable JavaScript to open PAT, or use the chapter’s worked examples.</noscript>
  </aside>` : "";
  const tools = [];
  if (book) {
    tools.push('<a href="#chapter-tutor" class="button primary">Practice with PAT</a>');
    tools.push('<a href="#self-check">Try a self-check</a>');
    tools.push(navLink(route, item.pdf, "Chapter PDF"));
    tools.push('<a href="#related">Related labs</a>');
  }
  if (weekly) {
    tools.push('<a href="#week-plan">This week’s plan</a>');
    tools.push(`<a href="#read-first" class="button primary">${item.bundle ? "Assigned reading" : "Aladdin and workbook"}</a>`);
    if (item.bundle)
      tools.push(fileLink(route, item.bundle, item.bundle.endsWith(".zip") ? "Starter files (ZIP)" : "Starter schematic (.asc)"));
    tools.push('<a href="#lab-visual">Interactive figure</a>');
    tools.push(`<a href="#${item.bundle ? "pdf-lab-report" : "submit-your-workbook"}">What to submit</a>`);
  }
  const lessons = attachVideos(item, body, chapters, labs, relative, esc);
  body = lessons.body;
  if (lessons.local.length === 1) tools.push(`<a href="#video-${lessons.local[0].id}">${lessons.local[0].shortFilm ? "Circuit Break" : "Watch video"} · ${lessons.local[0].runtime}</a>`);
  if (lessons.local.filter((clip) => clip.shortFilm).length > 1) {
    const clips = lessons.local.slice().sort((a, b) => body.indexOf('id="video-' + a.id + '"') - body.indexOf('id="video-' + b.id + '"'));
    for (const clip of clips.filter((c) => c.shortFilm)) {
      tools.push(`<a href="#video-${clip.id}">${esc(clip.title)} · ${clip.runtime}</a>`);
    }
  }
  tools.push(fileLink(route, "downloads/" + item.key, "Download Markdown"));
  return page(
    route,
    (book || weekly ? prefix(item) + " · " : "") + item.title,
    book ? chapterIndex : kind === "report" ? report : labIndex,
    `<div class="wrap read-head"><div class="crumb">${navLink(route, book ? chapterIndex : labIndex, book ? "Textbook" : "Weekly labs")}<span aria-hidden="true">/</span><span>${book || weekly ? prefix(item) : section}</span></div>
  <h1 id="${esc(item.headings[0].id)}">${esc(item.title)}</h1>
  <div class="read-meta">${book || weekly ? `<span>${esc(unitOf(item).title)}</span>` : ""}${book ? `<span>Related weeks · ${related.map((l) => l.number).join(", ")}</span>` : ""}${weekly && isShortLab(item.number) ? "<span>One-page report</span>" : ""}</div>
  <nav class="reader-tools" aria-label="Page resources">${tools.join("")}</nav></div>${lessons.local.length > 1 ? `\n  <nav class="wrap chapter-videos" id="chapter-videos" aria-label="Chapter videos"><strong>Videos</strong>${lessons.local.map(v => `<a href="#video-${v.id}">${esc(v.short)} · ${v.runtime}</a>`).join("")}</nav>` : ""}
  <div class="wrap reader-layout"><aside class="reader-rail">
  <div class="desktop-contents"><p class="rail-title">On this page</p><nav aria-label="On this page">${tocLinks}</nav></div>
  <details class="mobile-contents"><summary>On this page</summary><nav aria-label="On this page">${tocLinks}</nav></details>
  </aside><div class="read-column">${tutor}${weekly ? weeklyPlan(item,chapters,relative,esc) : ""}<article class="prose">${body}</article>
${related.length ? `<section id="related" class="related"><div class="section-top"><h2>${secondary}</h2>${navLink(route, context, book ? "All weekly labs" : "All chapters")}</div><div>${relatedLinks}</div></section>` : ""}
${previous || next ? `<nav class="pager" aria-label="Reading order">${nav("Previous", previous)}${nav("Next", next)}</nav>` : ""}
  </div></div>`,
    item.title + " · ECE 211 Circuit Analysis course materials.",
    book ? "assets/practice.js" : weekly ? "assets/lab-tools.js" : "",
    !weekly || Boolean(labModes[item.number]),
  );
}
