import { weeks, deadline, finalExam, formatGuide, survey, recommendation } from "./weeks.mjs";
import { isShortLab } from "./course.mjs";
import { videos } from "./videos.mjs";
import { weeklyQuestions } from "./pat-study.mjs";

// Each story has one first viewing, even when a chapter spans several weeks.
const assigned = weeks.slice(1).flatMap(w => w.films);
const library = new Map(videos.filter(v => v.shortFilm).map(v => [v.id, v]));
if (weeks.length !== 17 || library.size !== 40 || assigned.length !== library.size ||
    new Set(assigned).size !== library.size || assigned.some(id => !library.has(id)))
  throw new Error("Check weekly assignments against the Circuit Break library.");

export function planIncludes(week, chapter) {
  return (week.number === 16 ? chapter === 8 : week.readChapters.includes(chapter)) ||
    weeks[week.number].films.some(id => library.get(id).number === chapter);
}

export function dueSummary(n) {
  const w = weeks[n];
  if (n === 16) return `Workbook due ${deadline(n)}. Submissions close then.`;
  const item = isShortLab(n) ? "One-page PDF due" : w.note ? "Lab PDF with design note due" : "Lab PDF due";
  return `${item} ${deadline(n)}.`;
}

export function practiceTips() {
  return `<p>Choose <strong>Open chapter tutor</strong>, then <strong>Learn</strong>. Pick your level, put this week’s topic or question in the optional box and choose <strong>Start Learning</strong>. Try each step before asking for a hint.</p>
  <p>Switch to <strong>Quiz → Start quiz</strong>. Try two or three priority questions total across the listed chapters. Use <strong>Skip</strong> to reach them. If the numbering changes, follow the topics. If you guessed or missed one, check the worked example, then change a value and try again without help.</p>`;
}

export function weeklyPlan(lab, chapters, relative, esc) {
  const n = lab.number, w = weeks[n], midterm = w.exam, house = n === 16;
  if (!w || (!house && !lab.readChapters.includes(w.tutor))) throw new Error("Check tutor for week " + n);
  const chapter = ch => relative(lab.route, chapters[ch - 1].route);
  const link = (href, title) => `<a href="${esc(href)}">${esc(title)}</a>`;
  const section = (start, title) => {
    const item = lab.headings.find(h => h.id.startsWith(start));
    if (!item) throw new Error("Missing " + start + " in " + lab.key);
    return link("#" + item.id, title);
  };
  const action = (label, body, id = "") => `<li${id ? ` id="${id}"` : ""}><strong>${label}</strong> ${body}</li>`;
  const stories = w.films.map(id => {
    const v = library.get(id);
    return `<li>${link(chapter(v.number) + "#video-" + id, v.title)} <span>${v.runtime}</span></li>`;
  }).join("");
  const reading = link("#read-first", "Read first");
  // Use one primary tutor and let students switch for a prerequisite or review.
  const review = midterm === 1 ? [1, 2, 3] : midterm === 2 ? [5, 6] :
    lab.readChapters.filter(ch => ch !== w.tutor);
  const otherTutors = review.map(ch => link(chapter(ch) + "#chapter-tutor", "Chapter " + ch)).join(" · ");
  const practice = `${link(chapter(w.tutor) + "#chapter-tutor", "Chapter " + w.tutor + " PAT")} · ${esc(w.focus)}.
    <p class="week-question">“${esc(w.question)}”</p>
    <p>Try this in <strong>Learn</strong>. Then select <strong>Quiz → Start quiz</strong>. Try two or three questions total without hints. Use <strong>Skip</strong> to reach them. Explain any correction in your own words.</p>
    ${weeklyQuestions(n, ch => chapter(ch) + "#chapter-tutor", esc)}
    <details><summary>How to use Learn and Quiz</summary>${practiceTips()}${otherTutors ? `<p>For a different topic, switch to the relevant tutor. ${otherTutors}</p>` : ""}
    <p>Use only circuit details. Leave out personal information. You can also cover a worked solution and solve it on paper or try the ${link(chapter(w.tutor) + "#self-check","chapter self-check")}.</p>
    <p>${formatGuide} <a href="../study-guide.html#pat-weeks">See all weekly quiz priorities</a>.</p></details>`;
  const pat = action(house ? "Optional final practice." : "Recommended practice (optional).", practice, house ? "final-practice" : "");
  const actions = [];
  if (house) {
    actions.push(action("Start with Aladdin.", `No new chapter or Circuit Break lesson. Use ${reading} to copy the workbook and open Aladdin. ${link("#video-aladdin", "Watch the workbook walkthrough")} or read its transcript if you need help.`));
    actions.push(action("Advise the homeowner.", `Follow ${section("part-i--", "Parts I–III")}. ${esc(w.lab)}`));
    actions.push(action("Submit in Lamakū.", `Upload ${link("#submit-your-workbook","one workbook PDF with both runs and your reflection")} to Lab 16. Part III is your report.`));
    actions.push(pat);
  } else {
    if (midterm) {
      actions.push(action("Review only.", `No new chapter or video. Review ${w.scope}. Use ${reading} for the lab topics. Try the ungraded Exam ${midterm} sample problem in Lamakū before revealing its solution.`));
    } else {
      actions.push(action("Watch and read.", `Start with the first Circuit Break story or its transcript. Pause and predict the outcome. Read the sections under ${reading} and use the other listed stories as you go. Each story counts once. Save other sections for later.
        <ul class="week-stories">${stories}</ul>${n === 3 ? `<p>${w.extra}</p>` : ""}${n === 14 ? '<p>Also review the <a href="https://ocw.mit.edu/courses/6-002-circuits-and-electronics-spring-2007/pages/lecture-notes/">sinusoidal steady-state and impedance notes</a> for Week 15.</p>' : ""}`));
    }
    actions.push(pat);
    actions.push(action("Test your prediction in LTspice.", `Get the ${link("#starter-files", "starter files")}, follow ${section("part-a--", "Part A")} and draw ${section("part-b--", "Part B")} from scratch. ${esc(w.lab)}`));
    actions.push(action("Submit in Lamakū.", `Upload ${link("#pdf-lab-report", isShortLab(n) ? "a one-page PDF" : "one PDF report")} to Lab ${n}. ${w.note ? `Include the ${section("sustainability-design-note", w.note + " design note")} in that PDF. ` : ""}Confirm submission.${midterm ? ` Do this before you start Exam ${midterm}.` : ""}`));
    if (midterm) actions.push(action(`Take Exam ${midterm}.`, `Friday, ${w.due}, 6 a.m. to 11:59 p.m. HST. Use Honorlock and enter answers directly in Lamakū. Close PAT before the exam. No AI assistance is allowed.`));
  }
  const extras = [
    w.extra && n !== 3 ? esc(w.extra) : "",
    n >= 15 ? survey : "",
    house ? `${finalExam} Try the ungraded final sample in Lamakū before opening its solution. Close PAT before the Honorlock exam. No AI assistance is allowed.` : "",
  ].filter(Boolean);
  return `<section class="week-plan" id="week-plan" aria-labelledby="week-title">
    <p class="eyebrow">Spring 2027 · Week ${n}</p>
    <h2 id="week-title">${house ? "Your Aladdin assignment" : midterm ? "Before and during Exam " + midterm : "What to do this week"}</h2>
    <p class="week-due">${dueSummary(n)}</p>
    <p class="week-budget">About ${isShortLab(n) ? 20 : 30} minutes for the lab, PDF and upload after studying${n === 1 ? " and installing LTspice" : ""}.</p>
    <ol class="week-actions">${actions.join("")}</ol>
    <p class="week-advice">${recommendation}</p>${extras.map(t => `<p class="week-extra">${t}</p>`).join("")}
  </section>`;
}
