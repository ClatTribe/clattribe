const scoring = require("./scoring");

const PER_CHAPTER = 4, MAX_CHAPTERS = 3, SECONDS_PER_Q = 90;

// chapter key → name shown to the student + approved topic ids (qbank_topics)
const CHAPTERS = {
  percent: ["Percentages", [1]], profit: ["Profit and Loss", [2]], interest: ["Simple and Compound Interest", [3]],
  ratio: ["Ratio, Proportion and Variation", [4]], average: ["Averages", [5]], mixture: ["Mixtures and Alligations", [6]],
  work: ["Time and Work", [7]], speed: ["Time, Speed and Distance", [8]], linear: ["Linear Equations", [9]],
  quadratic: ["Quadratic Equations", [10]], inequality: ["Inequalities and Modulus", [11]], identity: ["Algebraic Identities", [12]],
  log: ["Logarithms, Surds and Indices", [13, 14]], progression: ["Progressions and Series", [15, 21]], function: ["Functions", [16]],
  complex: ["Complex Numbers", [18]], binomial: ["Binomial Theorem", [19]], matrix: ["Matrices and Determinants", [20]],
  number: ["Number System", [22, 23, 24, 25, 26]], simplify: ["Simplification", [27]], geometry: ["Geometry", [28, 29, 30]],
  coordinate: ["Coordinate Geometry", [31]], mensuration: ["Mensuration", [32, 33]], trig: ["Trigonometry", [34]],
  pnc: ["Permutation and Combination", [35]], probability: ["Probability", [36]], sets: ["Set Theory", [37]],
  di: ["Data Interpretation", [39, 40, 41, 42, 43]], sufficiency: ["Data Sufficiency", [44, 61]], series: ["Series", [45]],
  coding: ["Coding and Decoding", [47]], blood: ["Blood Relations", [48]], direction: ["Direction Sense", [49]],
  seating: ["Seating Arrangement", [50]], puzzle: ["Logical Puzzles", [51]], syllogism: ["Syllogisms", [53]],
  codedineq: ["Coded Inequality", [55]], venn: ["Venn Diagrams", [58]],
  parajumble: ["Para-jumbles", [65, 67]], completion: ["Para Completion", [66]], correction: ["Sentence Correction", [68, 69]],
  blanks: ["Fill in the Blanks", [70]], vocab: ["Vocabulary", [71, 73]], idiom: ["Idioms and Phrasal Verbs", [72]],
  voice: ["Voice and Narration", [74]], analogy: ["Verbal Analogy", [75]], reasoning: ["Critical Reasoning", [54, 76]],
};
const BY_TOPIC = {};
Object.keys(CHAPTERS).forEach((k) => CHAPTERS[k][1].forEach((t) => { BY_TOPIC[t] = k; }));
const chapterName = (k) => (CHAPTERS[k] ? CHAPTERS[k][0] : k);

// Marks lost per chapter: a question left = its marks, a wrong MCQ = marks
// plus the penalty, a wrong short answer = its marks only.
//   verdictById, perSection: scoreMockPlay output · where: Map(id → {sec})
//   typeById, topicById: plain objects by question id
function lossByChapter({ verdictById, perSection, where, typeById, topicById }) {
  const out = {};
  (where || new Map()).forEach((w, id) => {
    const key = BY_TOPIC[topicById[id]];
    if (!key || verdictById[id] === true) return;
    const sec = (perSection || []).find((p) => String(p.sec.id) === String(w.sec)) || {};
    const inc = Number(sec.increment) || scoring.DEFAULT_INCREMENT || 1, dec = Number.isFinite(sec.decrement) ? sec.decrement : 0.25;
    const wrong = verdictById[id] === false;
    const c = (out[key] = out[key] || { key, lost: 0, wrong: 0 });
    c.lost += inc + (wrong && scoring.normType(typeById[id]) !== "input" ? dec : 0);
    if (wrong) c.wrong += 1;
  });
  return Object.values(out).sort((a, b) => b.lost - a.lost || b.wrong - a.wrong || a.key.localeCompare(b.key));
}

// Same attempt → same paper, always.
function seeded(seed) {
  let h = 2166136261;
  for (const ch of String(seed)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const ORDER = { Easy: 0, Moderate: 1, Hard: 2 };

// losses: lossByChapter output · pool: [{question_id, chapter, difficulty}]
// seen: Set of question ids this student has already met. New ones only.
// Aim per chapter: 2 moderate + 2 hard, then whatever is left.
function pickTest({ losses, pool, seen, seed }) {
  const rnd = seeded(seed);
  const chapters = [], ids = [];
  for (const l of losses || []) {
    if (chapters.length === MAX_CHAPTERS) break;
    const rows = (pool || []).filter((p) => p.chapter === l.key && !(seen && seen.has(String(p.question_id))))
      .sort((a, b) => a.question_id - b.question_id).map((p) => ({ p, r: rnd() })).sort((a, b) => a.r - b.r).map((x) => x.p);
    if (rows.length < PER_CHAPTER) continue;
    const take = [];
    const add = (d, n) => rows.filter((x) => x.difficulty === d && !take.includes(x)).slice(0, n).forEach((x) => take.push(x));
    add("Moderate", 2); add("Hard", 2); add("Moderate", PER_CHAPTER - take.length); add("Hard", PER_CHAPTER - take.length); add("Easy", PER_CHAPTER - take.length);
    take.sort((a, b) => ORDER[a.difficulty] - ORDER[b.difficulty]);
    chapters.push({ key: l.key, name: chapterName(l.key), lost: l.lost, ids: take.map((x) => x.question_id) });
    ids.push(...take.map((x) => x.question_id));
  }
  return { chapters, ids };
}

const minutesFor = (n) => Math.round((n * SECONDS_PER_Q) / 60);

// answers: { [question id]: "1".."4" for options, text for a short answer }
function grade({ chapters, questions, answers }) {
  const byId = new Map((questions || []).map((q) => [String(q.id), q]));
  const verdicts = {};
  const rows = (chapters || []).map((c) => {
    let right = 0;
    (c.ids || []).forEach((id) => {
      const q = byId.get(String(id)), a = answers ? answers[id] : null;
      const v = !q || a == null || String(a).trim() === "" ? null : scoring.deriveVerdict(q, { value: String(a) });
      verdicts[id] = v === true ? true : v === false ? false : null;
      if (v === true) right += 1;
    });
    const total = (c.ids || []).length;
    return { key: c.key, name: c.name, lost: c.lost, right, total, fixed: total > 0 && right / total >= 0.75 };
  });
  return { right: rows.reduce((a, r) => a + r.right, 0), total: rows.reduce((a, r) => a + r.total, 0), chapters: rows, verdicts };
}

// Word-pasted markup: drop colours, fonts and empty lines, keep the content.
function cleanHtml(h) {
  return String(h || "")
    .replace(/<style[\s\S]*?<\/style>|<script[\s\S]*?<\/script>|<!--[\s\S]*?-->|<\/?o:p[^>]*>/gi, "")
    .replace(/\s(?:style|class|face|color|on\w+)=(?:"[^"]*"|'[^']*')/gi, "")
    .replace(/<p>(?:\s|&nbsp;|<br\s*\/?>|<\/?span>)*<\/p>/gi, "").trim();
}
const httpOnly = (u) => (/^https?:\/\//i.test(String(u || "")) ? String(u).replace(/^http:\/\/res\.cloudinary/i, "https://res.cloudinary") : null);

// What the browser gets. The right option and the solution only when `done`.
function publicQuestion(q, chapter, done) {
  const opts = scoring.parseOptions(q.options);
  const mcq = Array.isArray(opts);
  const out = {
    id: q.id, chapter, type: mcq ? "options" : "input", html: cleanHtml(q.question), image: httpOnly(q.questionimage),
    options: mcq ? opts.map((o) => ({ title: String((o && o.title) || "").trim(), image: httpOnly(o && o.image) })) : null,
  };
  if (done) {
    out.right = mcq ? opts.findIndex((o) => o && o.isCorrect) + 1 : String((opts && opts.answer) || "");
    out.solution = cleanHtml(q.explanation);
    out.solutionImage = httpOnly(q.explanationimage);
  }
  return out;
}

module.exports = { CHAPTERS, BY_TOPIC, PER_CHAPTER, SECONDS_PER_Q, chapterName, lossByChapter, pickTest, minutesFor, grade, cleanHtml, publicQuestion };
