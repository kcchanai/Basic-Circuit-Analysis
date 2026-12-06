import path from "node:path";
import {
  units,
  chapterDescriptions,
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
const navItems = [
  ["index.html", "Overview"],
  [chapterIndex, "Textbook"],
  [labIndex, "Weekly labs"],
  [report, "Report guide"],
];

function page(route, title, active, content, description) {
  const current = (entry) =>
    entry === active
      ? ' aria-current="' + (route === entry ? "page" : "location") + '"'
      : "";
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · ECE 211</title><meta name="description" content="${esc(description)}">
<link rel="stylesheet" href="${relative(route, "assets/katex/katex.min.css")}"><link rel="stylesheet" href="${relative(route, "assets/course.css")}">
</head><body><a class="skip" href="#main">Skip to content</a>
<header class="mast"><div class="wrap mast-inner"><a class="brand" href="${relative(route, "index.html")}"><span class="brand-mark" aria-hidden="true">Ω</span><span>Circuit Analysis</span></a>
<nav class="primary-nav" aria-label="Main navigation">${navItems.map(([to, label]) => navLink(route, to, label, current(to))).join("")}</nav></div></header>
<main id="main" tabindex="-1">${content}</main>
<footer><div class="wrap foot-inner"><span><b>ECE 211</b> · Kapiʻolani Community College</span><span>Course materials · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></span></div></footer></body></html>`;
}
const rangeLink = (route, to, unit, label) =>
  `<a href="${relative(route, to)}#${unit.id}">${label}</a>`;
export function home(chapters) {
  const route = "index.html";
  const chapter = (n) => chapters.find((item) => item.number === n);
  const topics = quickTopics
    .map(
      ([n, label, id]) =>
        `<a href="${relative(route, chapter(n).route)}#${esc(id)}">${esc(label)}</a>`,
    )
    .join("");
  const unitsHtml = units
    .map(
      (u, i) => `<article class="unit-card unit-${i + 1}">
<p class="range">${rangeName("Week", u.weeks)}</p><h3>${esc(u.title)}</h3><p>${esc(u.blurb)}</p>
<div class="unit-links">${u.chapters.length ? rangeLink(route, chapterIndex, u, rangeName("Chapter", u.chapters)) : ""}${rangeLink(route, labIndex, u, rangeName("Lab", u.weeks))}</div></article>`,
    )
    .join("");
  return page(
    route,
    "Basic Circuit Analysis",
    route,
    `<div class="hero-band"><div class="wrap hero">
<div class="hero-copy"><p class="eyebrow">ECE 211 <span>·</span> Kapiʻolani Community College</p>
<h1>Basic Circuit<br>Analysis</h1>
<p class="hero-intro">Learn to predict what a circuit will do, then test your reasoning in LTspice. Follow the eight chapters in order or go straight to this week’s experiment.</p>
<div class="actions">${navLink(route, chapters[0].route, "Read Chapter 1", ' class="button primary"')}${navLink(route, labIndex, "Find a weekly lab", ' class="button secondary"')}</div></div>
<figure class="cover"><div class="plot-title"><div><p>Series RLC</p><h2>Step response</h2></div><span>1 V step</span></div>
<img src="assets/series-step.png" width="1080" height="520" alt="For a 1 V step, the 20 ohm series RLC overshoots and rings. The 100 ohm response is critical and the 250 ohm response approaches 1 V more slowly.">
<div class="plot-legend" aria-label="Series resistances"><span><i></i>20 Ω</span><span><i></i>100 Ω</span><span><i></i>250 Ω</span></div>
<figcaption><span>L = 0.25 H · C = 100 µF</span><a href="${relative(route, chapter(8).route)}#what-changes-when-only-the-series-resistance-changes">Damping in Chapter 8</a></figcaption></figure>
</div></div>
<section class="wrap home-units"><div class="section-top"><h2>Course units</h2>${navLink(route, semester, "16-week schedule")}</div>
<div class="unit-grid">${unitsHtml}</div></section>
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
          return `<li><a class="catalog-row" href="${relative(route, item.route)}"><span class="entry-number">${book ? "Chapter" : "Week"} ${String(item.number).padStart(2, "0")}</span><div><h3>${esc(item.title)}</h3>${description}</div></a></li>`;
        })
        .join("");
      return `<section id="${u.id}" class="catalog-section unit-${i + 1}"><p class="range">${rangeName("Week", u.weeks)}</p><h2>${esc(u.title)}</h2><ul class="catalog-list">${rows}</ul></section>`;
    })
    .join("");
  const jumps = shownUnits
    .map((u) => `<a href="#${u.id}">${esc(u.title)}</a>`)
    .join("");
  const title = book ? "Textbook" : "Weekly labs";
  return page(
    route,
    title,
    route,
    `<div class="wrap directory"><p class="eyebrow">ECE 211 · ${book ? "Open textbook" : "Lab guide"}</p><h1>${title}</h1>
<p class="lede">${book ? "Eight chapters, from voltage references to second-order RLC transients. Each chapter links to the labs that use its sections." : "Weeks 1–15 use LTspice. Week 16 uses Aladdin to design a net-zero house. Choose a week for the activity and PDF submission instructions."}</p>
<div class="directory-tools">${book ? navLink(route, items[0].route, "Read Chapter 1", ' class="button primary"') : navLink(route, semester, "Semester outline", ' class="button primary"')}
${book ? `<a class="text-link" href="${relative(route, items[0].route)}#book-topic-index">Book topic index</a>` : navLink(route, report, "PDF report instructions", ' class="text-link"')}</div>
<div class="catalog-layout"><aside class="catalog-rail"><p class="rail-title">Course units</p><nav aria-label="Course units">${jumps}</nav></aside><div>${groups}</div></div></div>`,
    book
      ? "Browse the eight open textbook chapters by course unit."
      : "Browse fifteen LTspice experiments and the Week 16 Aladdin design workbook.",
  );
}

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
    ? labs.filter((l) => l.readChapters.includes(item.number))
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
  const chapterResource = `<a href="${relative(route, "downloads/" + item.key)}" download="${esc(path.posix.basename(item.key))}">Download Markdown</a>`;
  return page(
    route,
    (book || weekly ? prefix(item) + " · " : "") + item.title,
    book ? chapterIndex : kind === "report" ? report : labIndex,
    `<div class="wrap read-head"><div class="crumb">${navLink(route, book ? chapterIndex : labIndex, book ? "Textbook" : "Weekly labs")}<span aria-hidden="true">/</span><span>${book || weekly ? prefix(item) : section}</span></div>
  <h1 id="${esc(item.headings[0].id)}">${esc(item.title)}</h1>
  <div class="read-meta">${book || weekly ? `<span>${esc(unitOf(item).title)}</span>` : ""}${weekly && isShortLab(item.number) ? "<span>One-page report</span>" : ""}${chapterResource}</div></div>
  <div class="wrap reader-layout"><aside class="reader-rail">
  <div class="desktop-contents"><p class="rail-title">On this page</p><nav aria-label="On this page">${tocLinks}</nav></div>
  <details class="mobile-contents"><summary>On this page</summary><nav aria-label="On this page">${tocLinks}</nav></details>
  </aside><div class="read-column"><article class="prose">${body}</article>
${related.length ? `<section class="related"><div class="section-top"><h2>${secondary}</h2>${navLink(route, context, book ? "All weekly labs" : "All chapters")}</div><div>${relatedLinks}</div></section>` : ""}
${previous || next ? `<nav class="pager" aria-label="Reading order">${nav("Previous", previous)}${nav("Next", next)}</nav>` : ""}
  </div></div>`,
    item.title + " · ECE 211 Circuit Analysis course materials.",
  );
}
