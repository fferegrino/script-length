const scriptEl = document.getElementById("script");
const cleanScriptBtn = document.getElementById("clean-script");
const renderMarkdownBtn = document.getElementById("render-markdown");
const markdownDialog = document.getElementById("markdown-dialog");
const closeMarkdownBtn = document.getElementById("close-markdown");
const copyMarkdownBtn = document.getElementById("copy-markdown");
const downloadMarkdownBtn = document.getElementById("download-markdown");
const markdownPreviewEl = document.getElementById("markdown-preview");
const markdownSourceEl = document.getElementById("markdown-source");
const wpmEl = document.getElementById("wpm");
const durationMinutesEl = document.getElementById("duration-minutes");
const durationSecondsEl = document.getElementById("duration-seconds");
const wordCountEl = document.getElementById("word-count");
const charCountEl = document.getElementById("char-count");

let latestMarkdown = "";

function isBracketLine(trimmed) {
  return trimmed.startsWith("[") && trimmed.endsWith("]");
}

function isDividerLine(trimmed) {
  return /^-+$/.test(trimmed);
}

function isCleanableLine(line) {
  const trimmed = line.trim();
  if (!trimmed) return false;
  return isBracketLine(trimmed) || isDividerLine(trimmed);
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

function escapeMarkdown(text) {
  return text.replace(/([\\`*_{}[\]()#+.!-])/g, "\\$1");
}

function lineToMarkdown(line) {
  const trimmed = line.trim();
  if (!trimmed) return "";
  if (isBracketLine(trimmed)) {
    return `> ${escapeMarkdown(trimmed.slice(1, -1))}`;
  }
  if (isDividerLine(trimmed)) return "---";
  return escapeMarkdown(line);
}

function scriptToMarkdown(text) {
  const words = countWords(text);
  const wpm = getWpm();
  const { minutes, seconds } = formatDuration(words, wpm);
  const body = text
    .split("\n")
    .map(lineToMarkdown)
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  const meta = `> **${minutes} min ${seconds} sec** · ${words.toLocaleString()} words · ${wpm} wpm`;
  return body ? `# Script\n\n${meta}\n\n${body}` : `# Script\n\n${meta}`;
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function renderInlineMarkdown(text) {
  return escapeHtml(text).replace(
    /\*\*(.+?)\*\*/g,
    "<strong>$1</strong>"
  );
}

function renderMarkdownToHtml(markdown) {
  const lines = markdown.split("\n");
  const parts = [];
  let blockquoteLines = [];

  function flushBlockquote() {
    if (blockquoteLines.length === 0) return;
    const inner = blockquoteLines
      .map((line) => `<p>${renderInlineMarkdown(line)}</p>`)
      .join("");
    parts.push(`<blockquote>${inner}</blockquote>`);
    blockquoteLines = [];
  }

  for (const line of lines) {
    const trimmed = line.trim();

    if (trimmed === "---") {
      flushBlockquote();
      parts.push("<hr>");
      continue;
    }

    if (line.startsWith("> ")) {
      blockquoteLines.push(line.slice(2));
      continue;
    }

    flushBlockquote();

    if (!trimmed) continue;

    if (trimmed.startsWith("# ")) {
      parts.push(`<h1>${renderInlineMarkdown(trimmed.slice(2))}</h1>`);
      continue;
    }

    parts.push(`<p>${renderInlineMarkdown(line)}</p>`);
  }

  flushBlockquote();
  return parts.join("");
}

function openMarkdownDialog() {
  latestMarkdown = scriptToMarkdown(scriptEl.value);
  markdownSourceEl.textContent = latestMarkdown;
  markdownPreviewEl.innerHTML = renderMarkdownToHtml(latestMarkdown);
  markdownDialog.showModal();
}

async function copyMarkdown() {
  await navigator.clipboard.writeText(latestMarkdown);
  const label = copyMarkdownBtn.textContent;
  copyMarkdownBtn.textContent = "Copied!";
  setTimeout(() => {
    copyMarkdownBtn.textContent = label;
  }, 1500);
}

function downloadMarkdown() {
  const blob = new Blob([latestMarkdown], { type: "text/markdown;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "script.md";
  link.click();
  URL.revokeObjectURL(url);
}

function update() {
  const text = scriptEl.value;
  const words = countWords(text);
  const chars = text.length;
  const wpm = getWpm();
  const { minutes, seconds } = formatDuration(words, wpm);
  const hasScript = text.trim().length > 0;

  durationMinutesEl.textContent = String(minutes);
  durationSecondsEl.textContent =
    seconds === 0 && minutes === 0 ? "0 sec" : `${seconds} sec`;
  wordCountEl.textContent = words.toLocaleString();
  charCountEl.textContent = chars.toLocaleString();
  cleanScriptBtn.disabled = !hasCleanableLines(text);
  renderMarkdownBtn.disabled = !hasScript;
}

scriptEl.addEventListener("input", update);
wpmEl.addEventListener("input", update);
cleanScriptBtn.addEventListener("click", cleanScript);
renderMarkdownBtn.addEventListener("click", openMarkdownDialog);
closeMarkdownBtn.addEventListener("click", () => markdownDialog.close());
copyMarkdownBtn.addEventListener("click", copyMarkdown);
downloadMarkdownBtn.addEventListener("click", downloadMarkdown);
update();
