export function cleanMarkdown(raw, opts = {}) {
  let text = raw.replace(/\r\n/g, "\n");

  if (opts.pageNumbers) {
    text = text.replace(/^\s*(page\s+\d+(\s+of\s+\d+)?|\-\s*\d+\s*\-)\s*$/gim, "");
  }

  if (opts.headersFooters) {
    const lines = text.split("\n");
    const counts = {};
    for (const line of lines) {
      const t = line.trim();
      if (t && t.length <= 80) counts[t] = (counts[t] || 0) + 1;
    }
    text = lines
      .filter((line) => {
        const t = line.trim();
        return !(t && t.length <= 80 && counts[t] >= 3);
      })
      .join("\n");
  }

  if (opts.extraSpaces) {
    text = text.replace(/[ \t]+$/gm, "").replace(/ {2,}/g, " ");
  }

  if (opts.normalizeHeadings) {
    text = text.replace(/^(#{1,6})([^ #\n])/gm, "$1 $2");
  }

  if (opts.emptyLines) {
    text = text.replace(/\n{3,}/g, "\n\n");
  }

  return text.trim();
}
