"use strict";

// Both plots start at rest. The series capacitor voltage and the parallel
// inductor current share the same normalized second-order step response.
function stepValue(seconds, alpha) {
  if (alpha === undefined) return 5 * (1 - Math.exp(-seconds / 0.02));
  const omega = 200;
  const decay = Math.exp(-alpha * seconds);
  if (alpha === omega) return 1 - decay * (1 + alpha * seconds);
  const beta = Math.sqrt(Math.abs(omega ** 2 - alpha ** 2));
  const angle = seconds * beta;
  if (alpha < omega)
    return 1 - decay * (Math.cos(angle) + (alpha / beta) * Math.sin(angle));
  return 1 - decay * (Math.cosh(angle) + (alpha / beta) * Math.sinh(angle));
}

function drawPlot(canvas) {
  const { alpha, time, quantity } = JSON.parse(canvas.dataset.curve);
  const width = canvas.clientWidth;
  if (!width) return;
  const height = canvas.clientHeight;
  const scale = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  const left = 36,
    right = width - 22,
    top = 32,
    bottom = height - 41;
  const x = (ms) => left + ((right - left) * ms) / 100;
  const y = (value) => bottom - ((bottom - top) * value) / (alpha ? 1.65 : 5.3);
  const trace = (ms) => stepValue(ms / 1000, alpha);
  ctx.font = '13px "DM Sans", sans-serif';
  ctx.fillStyle = "#28494d";
  ctx.fillText(quantity, 8, 18);
  ctx.textAlign = "right";
  for (const tick of alpha ? [0, 0.5, 1, 1.5] : [0, 1, 2, 3, 4, 5]) {
    ctx.fillText(tick, left - 8, y(tick) + 4);
    ctx.strokeStyle = "#cadbd7";
    ctx.beginPath();
    ctx.moveTo(left, y(tick));
    ctx.lineTo(right, y(tick));
    ctx.stroke();
  }
  ctx.textAlign = "center";
  for (const tick of [0, 25, 50, 75, 100])
    ctx.fillText(tick, x(tick), bottom + 17);
  ctx.fillText("Time (ms)", (left + right) / 2, height - 5);
  ctx.strokeStyle = "#00695f";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i <= 500; i++) ctx.lineTo(x(i / 5), y(trace(i / 5)));
  ctx.stroke();
  if (time !== undefined) {
    ctx.fillStyle = "#a8451b";
    ctx.beginPath();
    ctx.arc(x(time), y(trace(time)), 5, 0, 2 * Math.PI);
    ctx.fill();
  }
}

function enablePractice(section) {
  const picker = section.querySelector(".case-picker");
  const form = section.querySelector("form");
  const prediction = form.querySelector("#prediction");
  const solution = section.querySelector(".solution");
  const cases = solution.querySelectorAll("[data-answer]");
  const hint = section.querySelector(".hint");
  const feedback = section.querySelector(".feedback");
  const numerical = prediction.type === "text";
  const entry = () => cases[picker.selectedIndex];

  function changeCase() {
    for (const item of cases) item.hidden = item !== entry();
    prediction.value = "";
    feedback.textContent = "";
    solution.open = false;
    hint.open = false;
  }
  picker.addEventListener("change", changeCase);
  prediction.addEventListener("input", () => {
    feedback.textContent = "";
    solution.open = false;
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const answer = entry().dataset.answer;
    const input = prediction.value.trim().replace("−", "-").replace(",", ".");
    if (numerical && !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/.test(input)) {
      feedback.textContent =
        "Enter a number in the units shown. Include a minus sign for a negative reading.";
      return;
    }
    // Let an unrounded transient reading match its displayed hundredth.
    const correct = numerical
      ? Number(input).toFixed(2) === Number(answer).toFixed(2)
      : input === answer;
    solution.open = correct;
    if (correct) {
      hint.open = false;
      feedback.textContent =
        "Correct. Check the reasoning below, then change the setup and predict again.";
    } else if (
      numerical &&
      Number(answer) !== 0 &&
      Number(input) === -Number(answer)
    ) {
      feedback.textContent =
        "The magnitude matches. Check the marked polarity or arrow and try the sign again.";
    } else {
      feedback.textContent =
        "Try again. Use the hint below to check your first step, or open the worked solution.";
      hint.open = true;
    }
  });
  if ("ResizeObserver" in window) {
    const resize = new ResizeObserver((entries) => {
      for (const { target } of entries) drawPlot(target);
    });
    for (const canvas of section.querySelectorAll("[data-curve]")) {
      canvas.hidden = false;
      resize.observe(canvas);
    }
  }
  changeCase();
  form.hidden = false;
  picker.disabled = false;
}

for (const section of document.querySelectorAll(".practice"))
  enablePractice(section);

const tutorButton = document.getElementById("open-chapter-tutor");
if (tutorButton) {
  const status = document.getElementById("tutor-status");
  tutorButton.hidden = false;
  tutorButton.addEventListener("click", () => {
    tutorButton.disabled = true;
    status.textContent = "Connecting to PAT…";
    const embed = document.createElement("script");
    embed.src = "https://chatbot-embedding-ifi.onrender.com/chatbot-embed.js";
    embed.dataset.chatbotId = tutorButton.dataset.chatbotId;
    embed.onload = () => {
      status.textContent = "Use the PAT panel in the lower corner to chat or practice.";
      tutorButton.hidden = true;
    };
    embed.onerror = () => {
      embed.remove();
      status.textContent = "PAT could not connect. Check your connection and try again.";
      tutorButton.disabled = false;
    };
    document.body.append(embed);
  });
}
