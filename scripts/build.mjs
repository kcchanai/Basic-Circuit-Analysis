import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import MarkdownIt from "markdown-it";
import texmath from "markdown-it-texmath";
import katex from "katex";
import GithubSlugger from "github-slugger";
import { zipSync } from "fflate";
import { build as bundle } from "esbuild";
import { directory, esc, home, reader, relative, studyGuide } from "../site/layout.mjs";
import { videos } from "../site/videos.mjs";
import { checks, practiceBlock } from "../site/practice.mjs";
import { pdfArchive, quickTopics, starterArchive, studyRoute, unitOf } from "../site/course.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = path.join(root, "docs");
const posix = path.posix;
const files = new Map();
const pages = new Map();
const images = new Map();
const plots = JSON.parse(fs.readFileSync(path.join(root,"site/assets/plots/index.json"),"utf8"));
const plotFiles = new Map();
const references = [];
const source = (key) => path.join(root, "content", key);
const namesIn = (folder) => fs.readdirSync(source(folder)).sort();
const put = (route, data) =>
  files.set(route, Buffer.isBuffer(data) ? data : Buffer.from(data));
const copy = (file, route) => put(route, fs.readFileSync(file));

function register(folder, name, kind) {
  const key = posix.join(folder, name);
  const markdown = fs.readFileSync(source(key), "utf8");
  if (/\u2014|&(?:mdash|#8212|#x2014);/i.test(markdown))
    throw new Error("Unexpected em dash in " + key);
  const firstLine = markdown.split(/\r?\n/, 1)[0];
  if (!firstLine.startsWith("# ")) throw new Error("Missing title in " + key);
  let title = firstLine.slice(2);
  const number = Number.parseInt(name, 10);
  let route;
  if (kind === "chapter" || kind === "lab") {
    title =
      kind === "chapter"
        ? title.replace(/^Chapter \d+\.\s*/, "")
        : title.replace(/^Week \d+ · /, "");
    route =
      (kind === "chapter" ? "textbook/" : "labs/") +
      name.replace(/\.md$/, ".html");
  } else {
    route =
      kind === "report"
        ? "labs/report-guide.html"
        : "labs/semester-outline.html";
    title =
      kind === "report"
        ? "Writing your PDF lab report"
        : "16-week semester outline";
  }
  const item = {
    key,
    route,
    title,
    kind,
    number,
    markdown,
    headings: [],
    readChapters: [],
    starters: new Set(),
    figures: new Map(),
    figureCount: 0,
  };
  pages.set(key, item);
  copy(source(key), "downloads/" + key);
  return item;
}
const bookFolder = "Open Textbook",
  labFolder = "LTspice Lab Guide";
const chapters = namesIn(bookFolder)
  .filter((n) => /^\d\d-.*\.md$/.test(n))
  .map((n) => register(bookFolder, n, "chapter"));
const labs = namesIn(labFolder)
  .filter((n) => /^\d\d-.*\.md$/.test(n) && !n.startsWith("00-"))
  .map((n) => register(labFolder, n, "lab"));
register(labFolder, "00-semester-outline.md", "schedule");
register(labFolder, "pdf-lab-report-guide.md", "report");
if (chapters.length !== 8 || labs.length !== 16)
  throw new Error("Expected eight chapters and sixteen weekly labs.");

// Store the files side by side. The PDF topic index uses relative filenames,
// and LTspice looks for a plot file with the same base name as a schematic.
function archive(route, paths) {
  const entries = {};
  for (const file of [...paths].sort()) {
    const name = posix.basename(file);
    if (!files.has(file) || Object.hasOwn(entries, name))
      throw new Error("Missing or duplicate archive member: " + file);
    entries[name] = files.get(file);
  }
  // Stable timestamps keep unchanged archives identical across rebuilds.
  put(route, zipSync(entries, { mtime: new Date(2000, 0, 1), level: 6 }));
}

for (const chapter of chapters) {
  const filename = "ECE211-" + posix.basename(chapter.key, ".md") + ".pdf";
  chapter.pdf = "downloads/chapters/" + filename;
  chapter.check = checks[chapter.number];
  copy(source(posix.join(bookFolder, "Chapter PDFs", filename)), chapter.pdf);
}
archive(pdfArchive, chapters.map((c) => c.pdf));
const downloads = new Set();
for (const name of namesIn(labFolder + "/starters").filter((n) =>
  /\.(asc|plt)$/i.test(n),
)) {
  const key = labFolder + "/starters/" + name;
  downloads.add(key);
  copy(source(key), "downloads/" + key);
}
archive(starterArchive, [...downloads].map((key) => "downloads/" + key));

function storeImages(item) {
  return item.markdown.replace(
    /^(\[([^\]\n]+)\]:\s*)<data:image\/png;base64,([A-Za-z0-9+/=]+)>\r?$/gm,
    (_, prefix, label, base64) => {
      const bytes = Buffer.from(base64, "base64");
      if (bytes.subarray(1, 4).toString() !== "PNG")
        throw new Error("Invalid PNG in " + item.key);
      const hash = crypto
        .createHash("sha256")
        .update(bytes)
        .digest("hex")
        .slice(0, 22);
      // Use vector plots online. The same plots remain embedded as PNG in the Markdown.
      const plot = plots[label];
      const route = plot ? "media/" + plot.slug + ".svg" : "media/" + hash + ".png";
      item.figures.set(label, route);
      if (!images.has(route)) {
        images.set(route, {
          width: bytes.readUInt32BE(16),
          height: bytes.readUInt32BE(20),
        });
        if (plot) {
          const base = path.join(root,"site/assets/plots",plot.slug);
          copy(base+".svg", route);
          copy(base+".gif", "media/"+plot.slug+".gif");
          plotFiles.set(route, plot);
        } else put(route, bytes);
      }
      return prefix + relative(item.route, route);
    },
  );
}

const md = new MarkdownIt({
  html: false,
  linkify: false,
  typographer: false,
}).use(texmath, { engine: katex, delimiters: "dollars" });
// Render the tokens directly so invalid TeX fails the build and equations include MathML.
const renderMath = (display) => (tokens, idx) => {
  const markup = katex.renderToString(tokens[idx].content, {
    displayMode: display,
    // Several displays use a double quad to separate independent equations.
    // Keep that space on one line and allow a break there on narrow screens.
    macros: display ? { "\\qquad": "\\allowbreak\\hskip2em\\relax" } : {},
    output: "htmlAndMathml",
    throwOnError: true,
    strict: "ignore",
    trust: false,
  });
  return display
    ? '\n<div class="display-math">' + markup + "</div>\n"
    : '<span class="inline-math">' + markup + "</span>";
};
md.renderer.rules.math_inline = renderMath(false);
md.renderer.rules.math_block = renderMath(true);
md.renderer.rules.math_inline_double = renderMath(true);
md.renderer.rules.table_open = (tokens, idx, options, env) => {
  // Wide tables with few rows can turn on their side. Longer ones repeat
  // their column headings alongside the values when the reader is narrow.
  const headers = [];
  let rows = 0;
  for (let i = idx + 1; tokens[i].type !== "table_close"; i++) {
    if (tokens[i].type === "th_open") headers.push(tokens[i + 1]);
    if (tokens[i].type === "tr_open") rows++;
  }
  env.cellHeadings = [];
  let attributes = "";
  if (headers.length >= 3) {
    if (rows <= 3) {
      attributes = ` class="comparison-table" style="--columns: ${headers.length}"`;
    } else {
      attributes = ' class="record-table"';
      for (const header of headers) header.type = "record_heading";
    }
  }
  return `<div class="table-scroll"><table${attributes}>\n`;
};
md.renderer.rules.record_heading = (tokens, idx, options, env, renderer) => {
  const heading = renderer.renderInline(tokens[idx].children, options, env);
  env.cellHeadings.push(heading);
  return heading;
};
md.renderer.rules.tr_open = (tokens, idx, options, env, renderer) => {
  env.tableColumn = 0;
  return renderer.renderToken(tokens, idx, options);
};
md.renderer.rules.th_open = (tokens, idx, options, env, renderer) => {
  tokens[idx].attrSet("scope", "col");
  return renderer.renderToken(tokens, idx, options);
};
md.renderer.rules.td_open = (tokens, idx, options, env, renderer) => {
  const heading = env.cellHeadings[env.tableColumn++];
  const open = renderer.renderToken(tokens, idx, options);
  return heading
    ? open + `<span class="cell-heading" aria-hidden="true" inert>${heading}</span>`
    : open;
};
md.renderer.rules.table_close = () => "</table></div>\n";
const plain = (tokens = []) =>
  tokens
    .filter((t) => ["text", "code_inline", "math_inline"].includes(t.type))
    .map((t) => t.content)
    .join("");

function rewriteLink(token, item) {
  const original = token.attrGet("href");
  if (/^[a-z][\w+.-]*:/i.test(original) || original.startsWith("//")) return;
  const split = original.indexOf("#");
  const target = decodeURIComponent(
    split < 0 ? original : original.slice(0, split),
  );
  const fragment =
    split < 0 ? "" : decodeURIComponent(original.slice(split + 1));
  const key = target
    ? posix.normalize(posix.join(posix.dirname(item.key), target))
    : item.key;
  if (downloads.has(key)) {
    item.starters.add(key);
    token.attrSet("href", relative(item.route, "downloads/" + key));
    token.attrSet("download", posix.basename(key));
    return;
  }
  const match = pages.get(key);
  if (!match)
    throw new Error("Unresolved link in " + item.key + " to " + original);
  const href =
    (target ? relative(item.route, match.route) : "") +
    (fragment ? "#" + encodeURIComponent(fragment) : "");
  token.attrSet("href", href);
  references.push({ from: item.key, to: match.key, fragment });
}
md.renderer.rules.image = (tokens, idx, options, env, self) => {
  const t = tokens[idx],
    src = t.attrGet("src");
  const key = posix.normalize(posix.join(posix.dirname(env.item.route), src));
  const dimensions = images.get(key);
  if (!dimensions)
    throw new Error("Unknown figure in " + env.item.key + ": " + src);
  t.attrSet("alt", self.renderInlineAsText(t.children, options, env));
  t.attrSet("width", String(dimensions.width));
  t.attrSet("height", String(dimensions.height));
  t.attrSet("loading", "lazy");
  t.attrSet("decoding", "async");
  const movie = plotFiles.get(key);
  if (movie) {
    t.attrSet("data-clip",relative(env.item.route,"media/"+movie.slug+".gif"));
    t.attrSet("data-duration",String(movie.ms));
    t.attrSet("data-name",movie.title);
  }
  env.item.figureCount++;
  return (
    '<a class="figure-open" href="' +
    esc(src) +
    '" title="Open full-size figure">' +
    self.renderToken(tokens, idx, options) +
    "</a>"
  );
};

for (const item of pages.values()) {
  const slugger = new GithubSlugger();
  const env = { item };
  const tokens = md.parse(storeImages(item), env);
  let readingSection = false;
  let hasExternalReading = false;
  const assigned = new Set();
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.type === "heading_open") {
      const text = plain(tokens[i + 1].children) || tokens[i + 1].content;
      const level = Number(t.tag.slice(1)),
        id = slugger.slug(text);
      t.attrSet("id", id);
      item.headings.push({ level, id, text });
      if (level === 2) readingSection = text === "Read first";
    }
    for (const child of t.children ?? []) {
      if (child.type !== "link_open") continue;
      const original = decodeURIComponent(child.attrGet("href"));
      const reading = original.match(/^\.\.\/Open Textbook\/(\d\d)-/);
      if (readingSection && original.startsWith("https://"))
        hasExternalReading = true;
      if (item.kind === "lab" && readingSection && reading)
        assigned.add(Number(reading[1]));
      rewriteLink(child, item);
    }
  }
  item.readChapters = [...assigned].sort((a, b) => a - b);
  if (item.kind === "lab") {
    const needsChapter = unitOf(item).chapters.length > 0;
    if (needsChapter ? !item.readChapters.length : !hasExternalReading)
      throw new Error("Missing assigned reading in " + item.key);
  }
  if (tokens[0]?.tag !== "h1" || tokens[2]?.type !== "heading_close")
    throw new Error("Expected a top-level title in " + item.key);
  const render = (start, end) => md.renderer.render(tokens.slice(start, end), md.options, env);
  if (item.kind === "chapter") {
    const review = tokens.findIndex((token) => token.attrGet("id") === "chapter-review");
    const lab = labs.find((entry) => entry.number === item.check.week);
    if (review < 0 || !lab) throw new Error("Missing review or practice lab for " + item.key);
    const position = item.headings.findIndex((h) => h.id === "chapter-review");
    item.headings.splice(position, 0, { id: "self-check", level: 2, text: "Practice and feedback" });
    item.body = render(3, review) + practiceBlock(item, lab) + render(review);
  } else {
    item.body = render(3);
    if (item.kind === "lab") {
      // The Markdown links directly to this model. Mount it inline in the site.
      const href = "https://kcchanai.github.io/Basic-Circuit-Analysis/" + item.route + "#lab-visual";
      const [before, tail, ...extra] = item.body.split('<p><a href="' + href + '">Interactive figure · ');
      if (!tail || extra.length) throw new Error("Expected one interactive figure in " + item.key);
      const end = tail.indexOf("</a></p>");
      if (end < 1) throw new Error("Missing figure name in " + item.key);
      item.body = before + `<section id="lab-visual" data-week="${item.number}" aria-labelledby="lab-title" class="walk lab-visual">
        <header><span class="lab-kicker">Optional interactive figure</span><strong id="lab-title">${tail.slice(0,end)}</strong></header>
        <noscript>Enable JavaScript to try this model. The diagrams and directions on this page cover the full lab.</noscript></section>` + tail.slice(end+8);
      const next = item.headings.findIndex(h => /^part-(b|ii)--/.test(h.id));
      if (next < 0) throw new Error("Missing second lab section in " + item.key);
      item.headings.splice(next, 0, {level: 2, id: "lab-visual", text: "Interactive figure"});
    }
  }
  const expected = (item.markdown.match(/^!\[/gm) ?? []).length;
  if (item.figureCount !== expected)
    throw new Error("Figure count mismatch in " + item.key);
}
function checkFragment(item, id, from) {
  if (id && !item.headings.some((h) => h.id === id))
    throw new Error(
      "Missing heading #" + id + " in " + item.key + " linked from " + from,
    );
}
for (const ref of references)
  checkFragment(pages.get(ref.to), ref.fragment, ref.from);
for (const chapter of chapters) {
  checkFragment(chapter, chapter.check.section, "self-check");
  if (!labs.some((lab) => lab.number === chapter.check.week && lab.readChapters.includes(chapter.number)))
    throw new Error("Practice lab does not assign " + chapter.key);
}
for (const lab of labs) {
  checkFragment(lab, "read-first", "lab shortcuts");
  checkFragment(lab, lab.starters.size ? "pdf-lab-report" : "submit-your-workbook", "lab shortcuts");
  for (const key of lab.starters) {
    if (key.endsWith(".asc")) {
      const plot = key.replace(/\.asc$/, ".plt");
      if (downloads.has(plot)) lab.starters.add(plot);
    }
  }
  if (lab.starters.size > 1) {
    lab.bundle = `downloads/ECE211-week-${String(lab.number).padStart(2, "0")}.zip`;
    archive(lab.bundle, [...lab.starters].map((key) => "downloads/" + key));
  } else if (lab.starters.size === 1) {
    lab.bundle = "downloads/" + [...lab.starters][0];
  } else if (unitOf(lab).chapters.length) {
    throw new Error("Missing LTspice starter for " + lab.key);
  }
}
checkFragment(chapters[0], "book-topic-index", "textbook index");
checkFragment(chapters[0], "give-each-measurement-a-reference", "study guide");
checkFragment(pages.get(labFolder + "/00-semester-outline.md"), "building-a-schematic-in-ltspice", "study guide");
for (const [n, , id] of quickTopics) {
  checkFragment(
    chapters.find((p) => p.number === n),
    id,
    "home",
  );
}
for (const item of pages.values())
  put(item.route, reader(item, item.body, chapters, labs));
put("index.html", home(chapters, labs));
put(studyRoute, studyGuide(chapters, labs));
put("textbook/index.html", directory("chapter", chapters));
put("labs/index.html", directory("lab", labs));

// Keep existing Week 16 bookmarks pointed at the current lab.
const formerReview = "labs/16-rlc-final-review.html";
const finalLab = relative(formerReview, labs.find((item) => item.number === 16).route);
put(formerReview, `<!doctype html><html lang="en"><meta charset="utf-8"><title>Week 16 · Aladdin</title><meta http-equiv="refresh" content="0;url=${esc(finalLab)}"><p><a href="${esc(finalLab)}">Open the Week 16 Aladdin lab</a></p></html>`);

if (plotFiles.size !== Object.keys(plots).length) throw new Error("Unlinked plot in manifest.");
for (const { slug, id } of videos) {
  for (const ext of ["mp4", "jpg", "vtt"]) {
    const name = slug + "." + ext;
    copy(path.join(root, "site/assets/videos", name), "media/videos/" + name);
  }
  const count = [...pages.values()].filter(p => files.get(p.route).includes('id="video-' + id + '"')).length;
  if (count !== 1) throw new Error("Expected one player for " + slug);
}
copy(path.join(root, "site/video.js"), "assets/video.js");
copy(path.join(root, "site/course.css"), "assets/course.css");
copy(path.join(root, "site/figures.js"), "assets/figures.js");
copy(path.join(root, "site/practice.js"), "assets/practice.js");
copy(path.join(root, "site/walkthroughs.js"), "assets/walkthroughs.js");
copy(path.join(root, "site/walkthroughs.css"), "assets/walkthroughs.css");
copy(path.join(root, "site/inquiry.js"), "assets/inquiry.js");
copy(path.join(root, "site/inquiry.css"), "assets/inquiry.css");
copy(path.join(root, "site/lab-tools.css"), "assets/lab-tools.css");
const labsUI = await bundle({
  entryPoints: [path.join(root, "site/lab-tools.mjs")], bundle: true, write: false,
  format: "iife", target: "es2020", charset: "utf8",
});
put("assets/lab-tools.js", labsUI.outputFiles[0].contents);
// Use a classic local script so the models work even from a file:// copy.
const models = await bundle({
  entryPoints: [path.join(root, "site/models.mjs")],
  bundle: true, write: false, minify: true, format: "iife", target: "es2020",
  supported: { "template-literal": false }, lineLimit: 140,
  banner: { js: "/* Contains Three.js (MIT). See three-LICENSE.txt in this directory. */" },
});
put("assets/models.js", models.outputFiles[0].contents);
copy(path.join(root, "node_modules/three/LICENSE"), "assets/three-LICENSE.txt");
copy(path.join(root, "site/models.css"), "assets/models.css");
copy(path.join(root, "site/assets/series-step.png"), "assets/series-step.png");
const pkg = (p) => path.join(root, "node_modules", p);
copy(
  pkg("@fontsource-variable/dm-sans/files/dm-sans-latin-wght-normal.woff2"),
  "assets/fonts/dm-sans.woff2",
);
copy(
  pkg("@fontsource/stix-two-text/files/stix-two-text-latin-400-normal.woff2"),
  "assets/fonts/stix-two-text.woff2",
);
copy(
  pkg("@fontsource-variable/dm-sans/LICENSE"),
  "assets/fonts/DM-Sans-LICENSE.txt",
);
copy(
  pkg("@fontsource/stix-two-text/LICENSE"),
  "assets/fonts/STIX-Two-Text-LICENSE.txt",
);
copy(pkg("katex/dist/katex.min.css"), "assets/katex/katex.min.css");
copy(pkg("katex/LICENSE"), "assets/katex/LICENSE.txt");
copy(
  path.join(root, "site/assets/KaTeX-fonts-LICENSE.txt"),
  "assets/katex/fonts/LICENSE.txt",
);
for (const name of fs.readdirSync(pkg("katex/dist/fonts")))
  copy(pkg("katex/dist/fonts/" + name), "assets/katex/fonts/" + name);
put(".nojekyll", "");

// Only retire files listed by a previous successful build. Preserve unrelated files in docs.
const manifestPath = path.join(output, ".generated-files.json");
const manifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, "utf8"))
  : [];
function destination(rel) {
  const absolute = path.resolve(output, rel);
  if (
    !absolute.startsWith(output + path.sep) ||
    rel.includes("\\") ||
    posix.isAbsolute(rel)
  )
    throw new Error("Invalid output path: " + rel);
  return absolute;
}
for (const [route, data] of files) {
  if (/\.(html|svg|js|css|vtt)$/i.test(route) && /\u2014|&(?:mdash|#8212|#x2014);/i.test(data.toString("utf8")))
    throw new Error("Unexpected em dash in " + route);
  const file = destination(route);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  if (!fs.existsSync(file) || !fs.readFileSync(file).equals(data))
    fs.writeFileSync(file, data);
}
for (const rel of manifest)
  if (!files.has(rel) && fs.existsSync(destination(rel)))
    fs.unlinkSync(destination(rel));
fs.writeFileSync(
  manifestPath,
  JSON.stringify([...files.keys()].sort(), null, 2) + "\n",
);
const figures = [...pages.values()].reduce(
  (total, p) => total + p.figureCount,
  0,
);
console.log(
  `Built ${chapters.length} chapters, ${labs.length} labs, the study guide, semester outline and report guide. Verified ${references.length} content links, ${figures} figure placements and ${downloads.size} LTspice downloads.`,
);
