# Basic Circuit Analysis

An open educational textbook and weekly lab guide for ECE 211 at Kapiʻolani Community College. [Read the textbook](https://kcchanai.github.io/Basic-Circuit-Analysis/textbook/), [try a chapter self-check](https://kcchanai.github.io/Basic-Circuit-Analysis/study-guide.html#practice-by-chapter) or [browse the weekly labs](https://kcchanai.github.io/Basic-Circuit-Analysis/labs/).

The [video library](https://kcchanai.github.io/Basic-Circuit-Analysis/study-guide.html#videos) includes seven walkthroughs and 40 Circuit Break lessons. In [Two Sensors, One Reading](https://kcchanai.github.io/Basic-Circuit-Analysis/textbook/05-operational-amplifiers.html#video-two-sensors), predict how swapping two light sensors changes the sign of a difference amplifier’s output. In [Where Did the 12 Volts Go?](https://kcchanai.github.io/Basic-Circuit-Analysis/textbook/02-elements-and-circuit-laws.html#video-twelve-volts), follow Kit’s probes from a supply to a weather sensor and predict the effect of a longer lead. In [What Does the Load See?](https://kcchanai.github.io/Basic-Circuit-Analysis/textbook/04-dc-analysis-methods.html#video-load-see), use an open port and a simulated short to predict what happens when a sensor changes. In [Same Load, Different Source](https://kcchanai.github.io/Basic-Circuit-Analysis/textbook/04-dc-analysis-methods.html#video-same-load), follow Kit through a source transformation, then test a different sensor. In [Which Branch Gets More?](https://kcchanai.github.io/Basic-Circuit-Analysis/textbook/03-resistive-networks.html#video-which-branch), follow Lea through two current splits and predict what happens when the supply changes. In [Choose the Recorder](https://kcchanai.github.io/Basic-Circuit-Analysis/textbook/03-resistive-networks.html#video-choose-the-recorder), compare two recorder inputs with Noa and try a lower-power divider. In [How Many Node Equations?](https://kcchanai.github.io/Basic-Circuit-Analysis/textbook/04-dc-analysis-methods.html#video-how-many-node-equations), count the unknown voltages with Lea, then add a branch at B and check the current signs. In [Two Arrows, One Resistor](https://kcchanai.github.io/Basic-Circuit-Analysis/textbook/04-dc-analysis-methods.html#video-two-arrows), walk both meshes with Mina and Sol and reverse the probe to check the sign of the shared current. In [A Source Between Unknowns](https://kcchanai.github.io/Basic-Circuit-Analysis/textbook/04-dc-analysis-methods.html#video-source-between-unknowns), trace a supernode and a supermesh, then test what changes when you reverse a current source. Each video includes a five-second prediction, English captions, a transcript with timestamps, a YouTube player and a link to a related activity. The stories range from a courtroom debate about power signs to a race driven by three series RLC step responses. The Circuit Break transcripts describe key visual evidence alongside the dialogue. The walkthroughs use the ElevenLabs Mentor AI voice and the shorts credit their ElevenLabs casts in the transcripts. The LTspice screens are illustrated demonstrations using values from the starter simulations. Week 16 uses an illustrative energy comparison.

[Circuit Break on YouTube](https://www.youtube.com/playlist?list=PLOwHQTrtBDe4) contains the 40 animated stories in chapter order. [Worked Examples & Lab Walkthroughs](https://www.youtube.com/playlist?list=PLAyEfXC6FcNk) contains the seven instructional videos in course order. The textbook loads a privacy-enhanced YouTube player only when a reader chooses to watch or replay a lesson. The textbook caption strip starts off. YouTube follows the viewer’s own caption preference. Video playback requires an internet connection. Local transcripts, caption files and practice remain available offline.

For offline reading, extract the [eight chapter PDFs](https://kcchanai.github.io/Basic-Circuit-Analysis/downloads/ECE211-chapters.zip) in one folder. To use the interactive checks offline, download and extract the repository and open **docs/index.html** in a browser. The checks and 3D models run locally and collect no scores. Drag a model or use the arrow keys to rotate it. Home restores the initial view. The diagrams and graphs also work without WebGL 2.

| Course unit | Textbook | Weekly labs |
|---|---|---|
| DC circuit analysis | Chapters 1–4 | Weeks 1–7 |
| Op amps and first-order circuits | Chapters 5–7 | Weeks 8–12 |
| Second-order RLC circuits | Chapter 8 | Weeks 13–15 |
| Net-zero house design | [Aladdin student materials](https://intofuture.org/aladdin-gencad-house-unit.html) | Week 16 |

Each chapter links to the labs that assign it. For Weeks 1–15, use the download at the top of the lab or extract [all LTspice starters](https://kcchanai.github.io/Basic-Circuit-Analysis/downloads/ECE211-LTspice-starters.zip). Keep each **.asc** and its matching **.plt** together. Week 16 links to Aladdin and its student workbook. Students submit their completed workbook as a PDF.

Choose **Interactive figure** at the top of any weekly lab to check a prediction before building your own circuit or house. Try [tracing a loop](https://kcchanai.github.io/Basic-Circuit-Analysis/labs/02-ohm-kcl-kvl.html#lab-visual), [comparing capacitor values](https://kcchanai.github.io/Basic-Circuit-Analysis/labs/10-rc-switching.html#lab-visual) or [changing the roof array](https://kcchanai.github.io/Basic-Circuit-Analysis/labs/16-aladdin-net-zero-house.html#lab-visual). These optional models run in the browser. Collect your lab observations in LTspice or Aladdin.

Select a figure to enlarge it. Use **+** and **−** to zoom, drag to pan, and press **Esc** to return. Choose **Play trace** for a single pass through an animated graph. Each trace also has a GIF download. The static charts remain visible until you press Play.

## Editing the course

Each of the 15 chapter figures and 16 lab figures has an optional **Predict → Observe → Explain** exercise. Students choose an outcome, apply a preset to the actual figure and explain the observation before comparing their reasoning. The exercises do not store responses or send them to a server. Keep the [exercise presets](site/inquiry.js) in sync with control labels and the underlying circuits.

- [Textbook sources](content/Open%20Textbook/) contain the eight chapters with embedded figures. Update the corresponding file in `Chapter PDFs/` whenever a chapter changes. Keep the PDF filenames together so cross-chapter links resolve.
- [Lab guide Markdown and starters](content/LTspice%20Lab%20Guide/) contains the 16 handouts, semester outline, report guide and simulation files.
- Each handout links to its own `#lab-visual`. The build turns that link into an inline [lab figure](site/lab-tools.mjs). The [circuit equations](site/lab-math.mjs) drive both the plots and [lab models](site/lab-scenes.mjs). Keep model settings and test cases in sync with the schematics.
- [Site layout](site/) contains the navigation, course units, styling and cover. The cover uses the same series RLC natural response as the Chapter 8 energy model. Its fallback chart compares three 1 V step responses.
- [Interactive figures](site/walkthroughs.js) share calculated quantities with the [3D views](site/models.mjs). The model geometry is in [objects](site/objects.mjs), [measurements and circuits](site/bench.mjs), [mesh paths and voltage gauges](site/experiments.mjs), and [energy storage](site/storage.mjs). The build bundles Three.js for offline use. For a quick check, select **First zero** on the cover. The capacitor has released its energy, the inductor holds 0.029 mJ, and 0.771 mJ has become heat.
- [Graph sources](scripts/make-plots.mjs) generate the vector plots, GIFs and matching embedded PNGs. Run `npm run figures` when changing the graph functions. Check axis labels and the marked values before rebuilding the PDFs and running `npm run build`. Normal builds use the committed images.
- [Video placements](site/videos.mjs) pair each player with a chapter heading or lab step. Keep the YouTube ID, poster, English WebVTT captions and timing data in [the video folder](site/assets/videos/). Store video masters outside the repository. Test with `python scripts/check-videos.py` after building. Use an HTTP server to preview embedded videos. When opened as local files, video controls link directly to YouTube.
- [Practice cases](site/practice.mjs) define the questions, hints, worked answers and reading targets. [Browser behavior](site/practice.js) checks predictions and draws the transient plots. These activities supplement the source chapters on the website.
- [PAT quiz priorities](site/pat-study.mjs) supply the chapter tutors, [weekly study guide](https://kcchanai.github.io/Basic-Circuit-Analysis/study-guide.html#pat-weeks) and all 16 lab plans. After regenerating a PAT quiz, check its question numbers against the weekly Lamakū instructions and update this file. Keep the lab page anchors `#pat-week-1` through `#pat-week-16` stable for the Spring 2027 syllabus.

After changing the Markdown or layout, use Node.js 22 or newer to rebuild the reader.

```sh
npm ci
npm test
npm run build
```

The build writes **docs/**, renders equations with KaTeX and checks section links. The homepage uses each lab’s **Read first** links to match chapters to weeks. Weekly downloads use the linked schematics, including reused earlier circuits and their matching plots. The build also bundles the full PDF and LTspice collections. Commit the source changes and rebuilt pages together. GitHub Pages publishes `/docs` from `main`.

For a local HTTP preview from the repository root, run `python -m http.server 8000 --bind 127.0.0.1 --directory docs` and open `http://127.0.0.1:8000`. The build runs locally and does not deploy the site.

For optional browser checks after the build, run `python scripts/check-exercises.py` with Chrome and Python Playwright available. Run again with `--fallback` to check the phone layout without WebGL. Both runs compare the displayed readings and all chapter self-checks with expected results. Run `python scripts/check-figures.py` to test the zoom controls, on-demand animations and 3D views at desktop and phone widths.

## Reuse

Credit the course materials to *ECE 211 Circuit Analysis*, prepared for Kapiʻolani Community College with AI-assisted drafting. The original course text and figures use the [Creative Commons Attribution 4.0 International license](https://creativecommons.org/licenses/by/4.0/). Bundled typefaces, Three.js and KaTeX include their own license notices in [the site assets](docs/assets/).
