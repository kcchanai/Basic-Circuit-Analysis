# Basic Circuit Analysis

An open educational textbook and weekly lab guide for ECE 211 at Kapiʻolani Community College. [Read the textbook](https://kcchanai.github.io/Basic-Circuit-Analysis/textbook/) or [browse the weekly labs](https://kcchanai.github.io/Basic-Circuit-Analysis/labs/).

For offline reading, clone the repository or extract its ZIP download and open **docs/index.html** in a browser.

| Course unit | Textbook | Weekly labs |
|---|---|---|
| DC circuit analysis | Chapters 1–4 | Weeks 1–7 |
| Op amps and first-order circuits | Chapters 5–7 | Weeks 8–12 |
| Second-order RLC circuits | Chapter 8 | Weeks 13–15 |
| Net-zero house design | [Aladdin student materials](https://intofuture.org/aladdin-gencad-house-unit.html) | Week 16 |

The textbook pages include section navigation and links to the labs that assign each chapter. The first 15 labs link to OER readings, starter schematics and PDF report requirements. Download an **.asc** and its matching **.plt** into the same folder when using saved traces. Week 16 links to Aladdin and its student workbook. Students submit their completed workbook as a PDF.

## Editing the course

- [Textbook Markdown](content/Open%20Textbook/) contains the eight chapters with embedded figures.
- [Lab guide Markdown and starters](content/LTspice%20Lab%20Guide/) contains the 16 handouts, semester outline, report guide and simulation files.
- [Site layout](site/) contains the navigation, course units, styling and cover chart. The chart uses the Chapter 8 series RLC example with a 1 V step, a 0.25 H inductor and a 100 µF capacitor.

After changing the Markdown or layout, use Node.js 22 or newer to rebuild the reader.

```sh
npm ci
npm run build
```

The build writes **docs/**, renders equations with KaTeX, resolves links to section headings and includes downloadable copies of the Markdown and LTspice files. Commit the source changes and the rebuilt pages together. All assets needed to read the site are local.

For a local HTTP preview from the repository root, run `python -m http.server 8000 --bind 127.0.0.1 --directory docs` and open `http://127.0.0.1:8000`. The build runs locally and does not deploy the site.

## Reuse

Credit the course materials to *ECE 211 Circuit Analysis*, prepared for Kapiʻolani Community College with AI-assisted drafting. The original course text and figures use the [Creative Commons Attribution 4.0 International license](https://creativecommons.org/licenses/by/4.0/). Bundled typefaces and KaTeX include their own license notices in [the site assets](docs/assets/).
