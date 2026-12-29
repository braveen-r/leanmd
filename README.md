# 📝 LeanMD

> A privacy-first, browser-based document-to-Markdown converter engineered with pure HTML, CSS, and JavaScript—turning PDFs, Word files, HTML, CSV, and text into clean, AI-ready Markdown with zero backend uploads.

![HTML5](https://img.shields.io/badge/HTML5-Pure-E34F26?style=flat-square&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Variables-1572B6?style=flat-square&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-ES_Modules-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Privacy](https://img.shields.io/badge/Privacy-Zero_Uploads-0D9488?style=flat-square)
![License](https://img.shields.io/badge/License-MIT-22C55E?style=flat-square)

---

## 🎯 Overview

**LeanMD** converts everyday documents into clean Markdown (`.md`) directly inside the browser so developers, writers, and RAG/LLM workflows don't have to upload sensitive files to third-party servers. Built with a modular vanilla JS architecture (no React or heavy frameworks), it pairs drag-and-drop conversion with a dark/light split-pane workspace, reversible cleanup rules, sanitized live preview, and approximate token estimation.

---

## 💻 Development Environment

This project was natively engineered and tested in the following environment:

- **Operating System:** Arch Linux (Wayland / Hyprland)
- **Terminal Environment:** `sunraku` (ZSH / Foot)
- **Core Languages:** HTML5, CSS3, Vanilla JavaScript (ES Modules)
- **Local Tooling:** Python `http.server` (static serving)

---

## 🚀 Installation & Execution

LeanMD runs as a static web app with no backend server required.

### 1. Run Locally

```bash
cd ~/Projects/leanmd
python3 -m http.server 5500

```

Open **`http://127.0.0.1:5500`** and hard-refresh (`Ctrl+Shift+R`) if updating styles or scripts.

### 2. GitHub Pages Deployment

1. Push the repository to `https://github.com/braveen-r/leanmd`.
2. In GitHub, open **Settings → Pages**.
3. Set **Source** to **Deploy from a branch**, choose `main` and `/ (root)`, then save.

---

## 🏗️ System Architecture

```text
[ Uploaded File / Sample / Draft ] ───┐
                                      ▼
                       [ Modular Converters (ES Modules) ]
                    (TXT/MD, CSV, HTML, DOCX, Text-based PDF)
                                      │
                                      ▼
                       [ Reversible Cleanup Engine ]
            (Page numbers, headers/footers, spaces, headings)
                                      │
                 ┌────────────────────┼────────────────────┐
                 ▼                    ▼                    ▼
     [ Markdown Editor ]   [ Sanitized Preview ]   [ Token Estimator ]
      (Ln/Col, Revert)     (Marked + DOMPurify)    (Stats & .md/.txt)

```

---

## 🛠️ Tech Stack

* **Frontend:** Pure HTML5, CSS3 (custom properties + dark/light themes), Vanilla JavaScript ES Modules
* **DOCX Conversion:** `Mammoth.js`
* **HTML to Markdown:** `Turndown`
* **PDF Text Extraction:** `PDF.js`
* **Markdown Rendering:** `Marked`
* **HTML Sanitization:** `DOMPurify`
* **Hosting:** Static hosting / GitHub Pages

---

## 📂 Project Structure

```text
leanmd/
├── css/
│   ├── style.css
│   └── footer.css
├── js/
│   ├── cleanup/
│   │   └── cleanup.js
│   ├── converters/
│   │   └── index.js
│   ├── tokens/
│   │   └── estimator.js
│   ├── app.js
│   └── footer-sync.js
├── index.html
├── LICENSE
└── README.md

```

---

## 🚀 Key Features

* **Zero-Upload Local Processing:** Converts files locally in the browser with no account or backend upload.
* **Split-Pane Workspace:** Editable Markdown pane with live `Ln/Col` and selection token feedback alongside a sanitized preview.
* **Reversible Cleanup Controls:** Toggleable rules for extra spaces, empty paragraphs, page number noise, repeated headers/footers, and heading normalization—plus **Revert** to original text.
* **Token & Size Telemetry:** Approximate token estimate (`~4 chars/token`), word/character/line counts, and `.md` / `.txt` export.
* **Theme Persistence:** Dark (`#0F172A`) and light (`#F8FAFC`) modes with Teal (`#0D9488`) accents saved in `localStorage`.

---

## ⚙️ Custom Tweaks & Architecture Decisions

* **No Framework Overhead:** Uses native ES modules (`<script type="module">`) and CSS variables so the project stays fast, inspectable, and easy to deploy anywhere.
* **Sanitize Before Convert & Render:** HTML and DOCX outputs pass through `DOMPurify` to reduce XSS risk from untrusted documents.
* **Separate Original Buffer:** Keeps `originalMarkdown` intact so cleanup toggles and `Revert` remain non-destructive.

---

## 🛠️ System Tweaks & Troubleshooting

* **ES Module CORS Errors:** Always open LeanMD via a local HTTP server (`python3 -m http.server 5500`) rather than `file://`.
* **Stale UI After Edits:** Press `Ctrl+Shift+R` to bypass cached CSS/JS files.
* **Scanned PDFs:** V1 extracts embedded text layers via `PDF.js`; image-only/scanned PDFs will need OCR in a future release.

---

## ✌️ Wrapping Up

LeanMD keeps document-to-Markdown conversion fast, lightweight, and under your control—no uploads, no accounts, and clean Markdown ready for your next workflow. 🚀

See you in the terminal!