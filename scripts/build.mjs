import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import MarkdownIt from "markdown-it";
import texmath from "markdown-it-texmath";
import katex from "katex";
import GithubSlugger from "github-slugger";
import { directory, esc, home, reader, relative } from "../site/layout.mjs";
import { quickTopics, unitOf } from "../site/course.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const output = path.join(root, "docs");
const posix = path.posix;
const files = new Map();
const pages = new Map();
const images = new Map();
const references = [];
const source = (key) => path.join(root, "content", key);
const namesIn = (folder) => fs.readdirSync(source(folder)).sort();
const put = (route, data) =>
  files.set(route, Buffer.isBuffer(data) ? data : Buffer.from(data));
const copy = (file, route) => put(route, fs.readFileSync(file));

function register(folder, name, kind) {
  const key = posix.join(folder, name);
  const markdown = fs.readFileSync(source(key), "utf8");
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
const downloads = new Set();
for (const name of namesIn(labFolder + "/starters").filter((n) =>
  /\.(asc|plt)$/i.test(n),
)) {
  const key = labFolder + "/starters/" + name;
  downloads.add(key);
  copy(source(key), "downloads/" + key);
}

function storeImages(item) {
  return item.markdown.replace(
    /^(\[[^\]\n]+\]:\s*)<data:image\/png;base64,([A-Za-z0-9+/=]+)>\r?$/gm,
    (_, prefix, base64) => {
      const bytes = Buffer.from(base64, "base64");
      if (bytes.subarray(1, 4).toString() !== "PNG")
        throw new Error("Invalid PNG in " + item.key);
      const hash = crypto
        .createHash("sha256")
        .update(bytes)
        .digest("hex")
        .slice(0, 22);
      const route = "media/" + hash + ".png";
      if (!images.has(route)) {
        images.set(route, {
          width: bytes.readUInt32BE(16),
          height: bytes.readUInt32BE(20),
        });
        put(route, bytes);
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
  item.body = md.renderer.render(tokens.slice(3), md.options, env);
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
for (const [n, , id] of [
  ...quickTopics,
  [1, "", "book-topic-index"],
  [8, "", "what-changes-when-only-the-series-resistance-changes"],
]) {
  checkFragment(
    chapters.find((p) => p.number === n),
    id,
    "home",
  );
}
for (const item of pages.values())
  put(item.route, reader(item, item.body, chapters, labs));
put("index.html", home(chapters));
put("textbook/index.html", directory("chapter", chapters));
put("labs/index.html", directory("lab", labs));

// Keep existing Week 16 bookmarks pointed at the current lab.
const formerReview = "labs/16-rlc-final-review.html";
const finalLab = relative(formerReview, labs.find((item) => item.number === 16).route);
put(formerReview, `<!doctype html><html lang="en"><meta charset="utf-8"><title>Week 16 · Aladdin</title><meta http-equiv="refresh" content="0;url=${esc(finalLab)}"><p><a href="${esc(finalLab)}">Open the Week 16 Aladdin lab</a></p></html>`);

copy(path.join(root, "site/course.css"), "assets/course.css");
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
  `Built ${chapters.length} chapters, ${labs.length} labs, the semester outline and report guide. Verified ${references.length} content links, ${figures} figure placements and ${downloads.size} LTspice downloads.`,
);
