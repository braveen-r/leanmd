export function computeStats(text = "") {
  const chars = text.length;
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  const lines = text ? text.split(/\r?\n/).length : 0;
  const approxTokens = Math.ceil(chars / 4);
  const bytes = new TextEncoder().encode(text).length;
  const kb = (bytes / 1024).toFixed(bytes < 1024 && bytes > 0 ? 2 : 1);

  return { chars, words, lines, approxTokens, kb };
}
