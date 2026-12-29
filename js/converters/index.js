function getTurndown() {
  return new window.TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced" });
}

function csvToMarkdownTable(csvText) {
  const rows = csvText
    .trim()
    .split(/\r?\n/)
    .map((row) => row.split(",").map((cell) => cell.trim().replace(/^"|"$/g, "")));
  if (!rows.length) return "";
  const header = `| ${rows[0].join(" | ")} |`;
  const sep = `| ${rows[0].map(() => "---").join(" | ")} |`;
  const body = rows.slice(1).map((r) => `| ${r.join(" | ")} |`).join("\n");
  return [header, sep, body].filter(Boolean).join("\n");
}

export async function convertFileToMarkdown(file) {
  const ext = (file.name.split(".").pop() || "").toLowerCase();

  if (ext === "txt" || ext === "md") {
    return { markdown: await file.text(), ext: ext.toUpperCase() };
  }

  if (ext === "csv") {
    return { markdown: csvToMarkdownTable(await file.text()), ext: "CSV" };
  }

  if (ext === "html" || ext === "htm") {
    const rawHtml = await file.text();
    const safeHtml = window.DOMPurify.sanitize(rawHtml);
    return { markdown: getTurndown().turndown(safeHtml), ext: "HTML" };
  }

  if (ext === "docx") {
    const arrayBuffer = await file.arrayBuffer();
    const result = await window.mammoth.convertToHtml({ arrayBuffer });
    const safeHtml = window.DOMPurify.sanitize(result.value);
    return { markdown: getTurndown().turndown(safeHtml), ext: "DOCX" };
  }

  if (ext === "pdf") {
    if (window.pdfjsLib) {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    }
    const data = await file.arrayBuffer();
    const pdf = await window.pdfjsLib.getDocument({ data }).promise;
    const pages = [];
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const text = content.items.map((item) => item.str).join(" ");
      pages.push(`## Page ${i}\n\n${text}`);
    }
    return { markdown: pages.join("\n\n---\n\n"), ext: "PDF" };
  }

  throw new Error(`Unsupported file format: .${ext}`);
}
