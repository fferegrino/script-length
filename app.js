const scriptEl = document.getElementById("script");
const cleanScriptBtn = document.getElementById("clean-script");
const wpmEl = document.getElementById("wpm");
const durationMinutesEl = document.getElementById("duration-minutes");
const durationSecondsEl = document.getElementById("duration-seconds");
const wordCountEl = document.getElementById("word-count");
const charCountEl = document.getElementById("char-count");

function isCleanableLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) return true;
  return /^-+$/.test(trimmed);
}

function hasCleanableLines(text) {
  return text.split("\n").some(isCleanableLine);
}

function cleanedText(text) {
  return text
    .split("\n")
    .filter((line) => !isCleanableLine(line))
    .join("\n");
}

function cleanScript() {
  scriptEl.value = cleanedText(scriptEl.value);
  update();
}

function countWords(text) {
  const trimmed = cleanedText(text).trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

function getWpm() {
  const value = Number.parseInt(wpmEl.value, 10);
  if (!Number.isFinite(value) || value < 1) return 120;
  return value;
}

function formatDuration(words, wpm) {
  if (words === 0) {
    return { minutes: 0, seconds: 0, totalSeconds: 0 };
  }
  const totalSeconds = Math.round((words / wpm) * 60);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return { minutes, seconds, totalSeconds };
}

function update() {
  const text = scriptEl.value;
  const words = countWords(text);
  const chars = text.length;
  const wpm = getWpm();
  const { minutes, seconds } = formatDuration(words, wpm);

  durationMinutesEl.textContent = String(minutes);
  durationSecondsEl.textContent =
    seconds === 0 && minutes === 0 ? "0 sec" : `${seconds} sec`;
  wordCountEl.textContent = words.toLocaleString();
  charCountEl.textContent = chars.toLocaleString();
  cleanScriptBtn.disabled = !hasCleanableLines(text);
}

scriptEl.addEventListener("input", update);
wpmEl.addEventListener("input", update);
cleanScriptBtn.addEventListener("click", cleanScript);
update();
