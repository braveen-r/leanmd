export const LEANMD_VERSION = "1.1.0";

import { convertFileToMarkdown } from "./converters/index.js";
import { cleanMarkdown } from "./cleanup/cleanup.js";
import { computeStats } from "./tokens/estimator.js";

const $ = (id) => document.getElementById(id);

let originalMarkdown = "";
let currentFileName = "untitled.md";

const CLEANUP_IDS = [
  "optSpaces",
  "optEmptyLines",
  "optPageNumbers",
  "optHeadersFooters",
  "optHeadings",
];

function showError(msg) {
  $("errorText").textContent = msg;
  $("errorBanner").classList.remove("hidden");
}

function hideError() {
  $("errorBanner").classList.add("hidden");
}

function formatSizeKB(bytes) {
  if (!bytes || bytes <= 0) return "0 KB";
  const kb = bytes / 1024;
  return `${kb.toFixed(kb < 1 ? 2 : 1)} KB`;
}

function updateThemeUI(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  $("themeToggle").textContent = theme === "dark" ? "Light Mode" : "Dark Mode";
}

function updateCleanupCount() {
  const count = CLEANUP_IDS.filter((id) => $(id).checked).length;
  $("cleanupCountBadge").textContent = String(count);
}

function updateCursorAndSelection() {
  const el = $("mdEditor");
  const pos = el.selectionStart || 0;
  const before = el.value.slice(0, pos);
  const lines = before.split("\n");
  const ln = lines.length;
  const col = lines[lines.length - 1].length + 1;
  $("cursorPos").textContent = `Ln ${ln}, Col ${col}`;

  const selStart = el.selectionStart || 0;
  const selEnd = el.selectionEnd || 0;
  if (selEnd > selStart) {
    const selText = el.value.slice(selStart, selEnd);
    const tokens = Math.ceil(selText.length / 4);
    $("selectionInfo").textContent = `${selText.length} sel · ~${tokens} tok`;
  } else {
    $("selectionInfo").textContent = "";
  }
}

function renderPreviewAndStats() {
  const md = $("mdEditor").value;
  const html = window.marked ? window.marked.parse(md) : md;
  $("mdPreview").innerHTML = window.DOMPurify ? window.DOMPurify.sanitize(html) : html;

  const s = computeStats(md);
  $("statTokens").textContent = s.approxTokens.toLocaleString();
  $("statWords").textContent = s.words.toLocaleString();
  $("statChars").textContent = s.chars.toLocaleString();
  $("statLines").textContent = s.lines.toLocaleString();
  $("statSize").textContent = `${s.kb} KB`;
  updateCursorAndSelection();
}

function applyCleanup() {
  updateCleanupCount();
  const cleaned = cleanMarkdown(originalMarkdown, {
    extraSpaces: $("optSpaces").checked,
    emptyLines: $("optEmptyLines").checked,
    pageNumbers: $("optPageNumbers").checked,
    headersFooters: $("optHeadersFooters").checked,
    normalizeHeadings: $("optHeadings").checked,
  });
  $("mdEditor").value = cleaned;
  renderPreviewAndStats();
}

function setStatusBadge(mode) {
  const badge = $("statusBadge");
  badge.className = "status-pill";
  if (mode === "converted") {
    badge.textContent = "Converted";
    badge.classList.add("status-converted");
  } else if (mode === "sample") {
    badge.textContent = "Sample";
    badge.classList.add("status-sample");
  } else {
    badge.textContent = "Draft";
    badge.classList.add("status-draft");
  }
}

function openWorkspace({ name, ext, sizeBytes, md, mode }) {
  hideError();
  currentFileName = name;
  originalMarkdown = md;

  $("fileNameLabel").textContent = name;
  $("fileBadge").textContent = ext;

  const infoEl = $("fileInfoLabel");
  if (sizeBytes && sizeBytes > 0) {
    infoEl.textContent = formatSizeKB(sizeBytes);
    infoEl.classList.remove("hidden");
  } else {
    infoEl.classList.add("hidden");
  }

  setStatusBadge(mode);
  $("homeView").classList.add("hidden");
  $("workspaceView").classList.remove("hidden");
  applyCleanup();
}

async function handleFile(file) {
  if (!file) return;
  hideError();
  try {
    const { markdown, ext } = await convertFileToMarkdown(file);
    openWorkspace({
      name: file.name,
      ext,
      sizeBytes: file.size,
      md: markdown,
      mode: "converted",
    });
  } catch (err) {
    showError(err.message || "Failed to convert file.");
  }
}

function downloadText(filename, content) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

// Init persisted theme
const savedTheme = (() => {
  try {
    return localStorage.getItem("leanmd-theme") === "light" ? "light" : "dark";
  } catch (_) {
    return "dark";
  }
})();
updateThemeUI(savedTheme);
if ($("appVersion")) $("appVersion").textContent = `v${LEANMD_VERSION}`;
updateCleanupCount();

// Navigation & Errors
$("errorCloseBtn").addEventListener("click", hideError);
$("brandHome").addEventListener("click", () => {
  hideError();
  $("workspaceView").classList.add("hidden");
  $("homeView").classList.remove("hidden");
});
$("backHomeBtn").addEventListener("click", () => {
  hideError();
  $("workspaceView").classList.add("hidden");
  $("homeView").classList.remove("hidden");
});

$("themeToggle").addEventListener("click", () => {
  const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
  updateThemeUI(next);
  try {
    localStorage.setItem("leanmd-theme", next);
  } catch (_) {}
});

// Collapsible Cleanup Drawer
$("cleanupToggleBtn").addEventListener("click", () => {
  const drawer = $("cleanupDrawer");
  const isHidden = drawer.classList.toggle("hidden");
  $("cleanupToggleBtn").setAttribute("aria-expanded", String(!isHidden));
});

$("revertBtn").addEventListener("click", () => {
  $("mdEditor").value = originalMarkdown;
  renderPreviewAndStats();
});

// File Upload / Drop
const dropZone = $("dropZone");
const fileInput = $("fileInput");
$("browseBtn").addEventListener("click", (e) => { e.stopPropagation(); fileInput.click(); });
dropZone.addEventListener("click", () => fileInput.click());
fileInput.addEventListener("change", (e) => handleFile(e.target.files[0]));

dropZone.addEventListener("dragover", (e) => { e.preventDefault(); dropZone.classList.add("dragover"); });
dropZone.addEventListener("dragleave", () => dropZone.classList.remove("dragover"));
dropZone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropZone.classList.remove("dragover");
  handleFile(e.dataTransfer.files[0]);
});

$("sampleBtn").addEventListener("click", () => {
  const sample = `ACME Cloud Report\n\nPage 1\n\n# Introduction to Cloud Computing\n\nCloud computing is the delivery of   computing services over the internet.\n\n## Service Models\n\n| Model | Description |\n| --- | --- |\n| IaaS | Infrastructure |\n| PaaS | Platform |\n| SaaS | Software |\n\nACME Cloud Report\n\nPage 2\n\nACME Cloud Report\n`;
  openWorkspace({
    name: "sample-report.pdf",
    ext: "SAMPLE",
    sizeBytes: new TextEncoder().encode(sample).length,
    md: sample,
    mode: "sample",
  });
});

$("blankEditorBtn").addEventListener("click", () => {
  openWorkspace({
    name: "untitled.md",
    ext: "MD",
    sizeBytes: 0,
    md: "# Untitled Document\n\nStart writing here...\n",
    mode: "draft",
  });
});

// Editor & Controls
$("mdEditor").addEventListener("input", renderPreviewAndStats);
$("mdEditor").addEventListener("click", updateCursorAndSelection);
$("mdEditor").addEventListener("keyup", updateCursorAndSelection);
$("mdEditor").addEventListener("select", updateCursorAndSelection);

CLEANUP_IDS.forEach((id) => {
  $(id).addEventListener("change", applyCleanup);
});

$("copyBtn").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText($("mdEditor").value);
    $("copyBtn").textContent = "Copied!";
    setTimeout(() => ($("copyBtn").textContent = "Copy Markdown"), 1200);
  } catch (_) {
    showError("Clipboard copy failed. Select text and press Ctrl+C.");
  }
});

$("downloadMdBtn").addEventListener("click", () => {
  const base = currentFileName.replace(/\.[^.]+$/, "");
  downloadText(`${base}.md`, $("mdEditor").value);
});

$("downloadTxtBtn").addEventListener("click", () => {
  const base = currentFileName.replace(/\.[^.]+$/, "");
  downloadText(`${base}.txt`, $("mdEditor").value);
});
