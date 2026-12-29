const { plainOption } = require("./myTest"); // options are drawn as plain text: x² and not x<sup>2</sup>
const { TOPICS } = require("./clatTopics");
const { SECTIONS } = require("./exam");
// generator topic name (lower case) → approved topic ids. A section name stands for all its topics.
const TOPIC_IDS = Object.fromEntries([
  ...TOPICS.map(([id, , , name]) => [name.toLowerCase(), [id]]),
  ...SECTIONS.map((s) => [s.name.toLowerCase(), TOPICS.filter((t) => t[1] === s.key).map((t) => t[0])]),
]);
// Questions of these topics come in sets that share one passage: keep a set together.
const SET_TOPICS = new Set([4, 23, 31, 33, 41]);
const DIFF = { easy: ["easy"], medium: ["moderate"], hard: ["hard", "very_hard"] };
const MADE = "made: "; // context of a bank link that belongs to a generated test
const DIFF_NAME = { easy: "Easy", moderate: "Moderate", hard: "Hard", very_hard: "Very hard" };

function topicRule(name) {
  const v = TOPIC_IDS[String(name || "").trim().toLowerCase()];
  if (!v) return null;
  return Array.isArray(v[0]) ? { ids: v[0], words: v[1] } : { ids: v, words: null };
}
const plain = (h) => String(h == null ? "" : h).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\s+/g, " ").trim();
const https = (u) => String(u || "").replace(/^http:\/\//i, "https://");
const firstImg = (h) => (String(h || "").match(/<img[^>]*?src\s*=\s*["']([^"']+)/i) || [])[1] || "";

// Past paper text is stored as plain lines: "| a | b |" rows become a real table, "x ^(n + 1)" a real power.
const powers = (s) => String(s || "").replace(/ ?\^ ?\(([^()]{1,40})\)/g, "<sup>$1</sup>").replace(/ ?\^ ?([A-Za-z0-9]{1,3})(?![A-Za-z0-9])/g, "<sup>$1</sup>");
function pyqHtml(text) {
  if (/<(p|div|table|ul|ol)\b/i.test(text)) return text;
  const out = []; let rows = [];
  const cells = (l) => l.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
  const flush = () => {
    if (rows.length) out.push(`<table border="1" style="border-collapse:collapse;margin:8px 0"><tbody>${rows.map((r, i) => `<tr>${r.map((c) => { const t = i === 0 ? "th" : "td"; return `<${t} style="border:1px solid #999;padding:4px 10px">${c}</${t}>`; }).join("")}</tr>`).join("")}</tbody></table>`);
    rows = [];
  };
  String(text).split(/\n+|<br\s*\/?>/i).forEach((l) => {
    if (/^\s*\|.*\|\s*$/.test(l)) { const c = cells(l); if (!c.every((x) => /^:?-{2,}:?$/.test(x))) rows.push(c.map(powers)); }
    else { flush(); if (l.trim()) out.push(`<p>${powers(l.trim())}</p>`); }
  });
  flush();
  return out.join("");
}
const EXAM_NAME = { clat_ug: "CLAT UG", ailet: "AILET", slat: "SLAT" };
const paperName = (row) => `Past paper: ${EXAM_NAME[row.exam] || String(row.exam || "").replace(/_/g, " ").toUpperCase()} ${row.year || ""}`.trim();

// one row of mock_questions / questions / pyq_questions → the shape a test needs, or null when it is not fit to use
function toQuestion(row, table) {
  if (!row || row.isActive === false) return null;
  let question = row.question || "", options = row.options, questionimage = row.questionimage || "", type;
  if (table === "pyq_questions") {
    if (/officially dropped|dropped by/i.test(question) || /^removed_/.test(row.exam || "")) return null;
    if (typeof options === "string") { try { options = JSON.parse(options); } catch { options = null; } }
    question = pyqHtml(question);
    if (row.file_type === "image" && row.file_url) questionimage = row.file_url;
    else if (row.file_url) return null;
    if (row.answer_type === "mcq") { type = "options"; options = (Array.isArray(options) ? options : []).map((o) => ({ title: plainOption(powers(o.text)), text: "", isCorrect: o.is_correct === true || o.is_correct === "true" })); }
    else { type = "input"; options = { answer: String(row.answer == null ? "" : row.answer).trim() }; }
  } else type = options && !Array.isArray(options) ? "input" : "options";
  // a picture that points to somebody's computer never loads
  if (/<img[^>]*?src\s*=\s*["'](?!https?:|data:|\/)/i.test(question + JSON.stringify(options || "").replace(/\\"/g, '"'))) return null;
  const text = plain(question), img = questionimage || firstImg(question);
  if (!img && text.length < 12) return null;
  // a question that leans on something it does not carry with it
  if (!img && text.length < 260 && !/<table/i.test(question) && /\b(the|this|above|given) (passage|table|graph|chart|figure|diagram|paragraph)\b|previous question|same paragraph|shown (above|below)/i.test(text)) return null;
  if (type === "options") {
    if (!Array.isArray(options) || options.length < 3 || options.some((o) => !o)) return null;
    if (options.filter((o) => (o.isCorrect === true || o.isCorrect === "true")).length !== 1) return null;
    options = cleanOptions(options);
    if (options.some((o) => !plain(o.title) && !o.image && !firstImg(o.title))) return null;
  } else if (!/^-?\d+(\.\d+)?$/.test(String(options.answer == null ? "" : options.answer).trim())) return null;
  const explanation = row.explanation || "", ex = plain(explanation);
  if (!row.explanationimage && !firstImg(explanation) && (ex.length < 15 || /write your (explanation|hint)/i.test(ex))) return null;
  return { type, question, questionimage: https(questionimage), options: type === "input" ? { answer: String(options.answer).trim() } : options, explanation, explanationimage: https(row.explanationimage) };
}
// What the exam screen shows is the option's title (or picture). Concept questions keep a win/lose note in
// "text", and AI answers keep the letter in "title" and the words in "text": both become title + picture.
function cleanOptions(options) {
  if (!Array.isArray(options)) return options;
  const letters = options.every((o) => o && /^\(?[A-Ea-e][).]?$/.test(plain(o.title)) && plain(o.text) && !/write your/i.test(o.text));
  return options.map((o) => ({ title: letters ? o.text : o.title || "", text: "", ...(o.image ? { image: https(o.image) } : {}), isCorrect: o.isCorrect === true || o.isCorrect === "true" }));
}
// questions that share a passage, table or puzzle get the same key
function setKey(q) {
  const t = plain(q.question), img = q.questionimage || firstImg(q.question);
  if (t.length > 260) return "t:" + t.slice(0, 110).toLowerCase();
  return img ? "i:" + img : null;
}

// Order in which bank questions are tried: least used in made tests, the asked difficulty before unrated
// ones, practice questions before questions of a full mock, then by chance.
const RANK = { concept: 0, pyq: 1, original: 1, mock: 2 };
function orderCandidates(rows, difficulty, rnd = Math.random) {
  const want = DIFF[difficulty] || null;
  return rows.filter((r) => !want || !r.difficulty || want.includes(r.difficulty))
    .map((r) => ({ r, k: [r.used || 0, want && !r.difficulty ? 1 : 0, RANK[r.source_type] == null ? 2 : RANK[r.source_type], rnd()] }))
    .sort((a, b) => a.k[0] - b.k[0] || a.k[1] - b.k[1] || a.k[2] - b.k[2] || a.k[3] - b.k[3]).map((x) => x.r);
}
// items: usable questions in order, each with topic_id. Returns at most mcq + sa of them; sets stay together.
function choose(items, mcq, sa) {
  const left = { options: mcq, input: sa }, out = [], used = new Set(), sets = new Map();
  items.forEach((q) => { const k = SET_TOPICS.has(q.topic_id) ? setKey(q) : null; q._set = k; if (k) sets.set(k, [...(sets.get(k) || []), q]); });
  const take = (q) => { if (used.has(q.bankId) || left[q.type] <= 0) return; used.add(q.bankId); left[q.type] -= 1; out.push(q); };
  items.forEach((q) => { if (q._set) sets.get(q._set).slice().sort((a, b) => a.bankId - b.bankId).forEach(take); else take(q); });
  out.forEach((q) => { delete q._set; });
  return { picked: out, shortMcq: left.options, shortSa: left.input };
}
module.exports = { pyqHtml, paperName, MADE, cleanOptions, TOPIC_IDS, SET_TOPICS, DIFF_NAME, topicRule, toQuestion, setKey, orderCandidates, choose, plain };
