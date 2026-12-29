const SAFE = ["id", "parent", "seq", "type", "title", "question", "questionimage", "equation", "isActive"];

function hideAnswers(q) {
  const out = {};
  SAFE.forEach((k) => { if (q[k] !== undefined) out[k] = q[k]; });
  let o = q.options;
  if (typeof o === "string") { try { o = JSON.parse(o); } catch (e) { o = null; } }
  out.options = Array.isArray(o) ? o.map((x) => ({ title: (x && x.title) != null ? x.title : "", image: (x && x.image) || undefined })) : {};
  return out;
}

// true when the browser holds the real key (admins only)
function knowsAnswer(type, options) {
  if (type === "options") return Array.isArray(options) && options.some((o) => o && o.isCorrect !== undefined);
  return !!options && options.answer !== undefined;
}

module.exports = { hideAnswers, knowsAnswer };
