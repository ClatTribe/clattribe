function shortSectionName(title) {
  var raw = title == null ? "" : String(title).trim();
  if (!raw) return raw;
  var s = raw;
  // Strip every parenthetical "(...)" group (repeat for nesting).
  var prev;
  do {
    prev = s;
    s = s.replace(/\s*\([^()]*\)\s*/g, " ");
  } while (s !== prev);
  var tail = /[\s·•.|,:;\-–\u2014_/]*\d+[\s·•.|,:;\-–\u2014_/]*$/;
  while (tail.test(s)) s = s.replace(tail, "");
  // Trim leftover separators and collapse whitespace.
  s = s
    .replace(/^[\s·•.|,:;\-–\u2014_/]+|[\s·•.|,:;\-–\u2014_/]+$/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  s = s || raw;
  var canon = {
    "english language": "English",
    "current affairs including general knowledge": "GK",
    "legal reasoning": "Legal",
    "logical reasoning": "Logical",
    "quantitative techniques": "Quant",
    "short answer": "SA",
  };
  var mapped = canon[s.toLowerCase()];
  return mapped || s;
}

module.exports = { shortSectionName: shortSectionName };
