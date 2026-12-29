const scoring = require("./scoring");

const OPEN_FOR_STUDENTS = false;

const { EXAM } = require("./exam");
const SEC_PER_Q = Math.round((EXAM.minutes * 60) / EXAM.questions);
const EXAMS = {
  clat: { name: "CLAT UG", qa: SEC_PER_Q, lr: SEC_PER_Q, di: SEC_PER_Q, va: SEC_PER_Q, sa: SEC_PER_Q, pos: EXAM.plus, neg: EXAM.minus, big: 30 },
};
const SECTIONS = [["QA", "Quantitative Aptitude"], ["DI", "Data Interpretation"], ["LR", "Logical Reasoning"], ["VA", "Verbal Ability"]];
const COUNT = { min: 5, max: 60, start: 10 }; 
const maxFor = (cfg) => (cfg.time === "exam" && EXAMS[cfg.exam] ? EXAMS[cfg.exam].big : COUNT.max);
const LEVELS = ["mixed", "easy", "moderate", "hard"];
const LEVEL_NAME = { easy: "Easy", moderate: "Moderate", hard: "Hard" };
// Free students: a real test every day, with the best parts one step away.
const FREE = { perDay: 1, count: 10, topics: 3, solutions: 3 };

function sectionOf(topicId) { const t = Number(topicId); return t < 39 ? "QA" : t < 45 ? "DI" : t < 64 ? "LR" : t < 77 ? "VA" : "OTHER"; }
const intIn = (v, lo, hi, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };

// What the browser sent → a config we trust. A free student gets the free test whatever was sent.
// sections = subjects ticked, topics = single topics chosen inside them. Nothing ticked = a mix of all four.
function cleanConfig(c, { paid } = {}) {
  const x = c || {};
  let topics = [...new Set((Array.isArray(x.topics) ? x.topics : []).map(Number).filter((t) => Number.isInteger(t) && t >= 1 && t <= 76))];
  if (!paid) topics = topics.slice(0, FREE.topics);
  const sections = SECTIONS.map((s) => s[0]).filter((s) => (Array.isArray(x.sections) && x.sections.includes(s)) || topics.some((t) => sectionOf(t) === s));
  const out = {
    sections, topics, count: intIn(x.count, COUNT.min, COUNT.max, COUNT.start), level: LEVELS.includes(x.level) ? x.level : "mixed",
    time: ["exam", "own", "none"].includes(x.time) ? x.time : "exam", exam: EXAMS[x.exam] ? x.exam : "clat", minutes: intIn(x.minutes, 5, 180, 30),
  };
  out.count = Math.min(out.count, maxFor(out));
  if (!paid) Object.assign(out, { count: FREE.count, level: "mixed", time: "exam" });
  return out;
}
// the topic ids a test is made from, out of all ids that have questions
function askedTopics(cfg, ids) {
  return (ids || []).map(Number).filter((t) => {
    const s = sectionOf(t), own = cfg.topics.filter((x) => sectionOf(x) === s);
    return own.length ? own.includes(t) : !cfg.sections.length || cfg.sections.includes(s);
  });
}
// what the test is about, in words: whole subjects by name, chosen topics by name
function partNames(cfg, nameOf) {
  const secs = SECTIONS.filter(([s]) => cfg.sections.includes(s));
  if (!cfg.topics.length && (!secs.length || secs.length === SECTIONS.length)) return ["All subjects"];
  return secs.flatMap(([s, title]) => { const own = cfg.topics.filter((t) => sectionOf(t) === s); return own.length ? own.map(nameOf).filter(Boolean) : [title]; });
}

function secondsFor(items, exam) {
  const e = EXAMS[exam] || EXAMS.clat;
  return (items || []).reduce((a, i) => a + (i.y === "input" ? e.sa : e[{ QA: "qa", DI: "di", LR: "lr", VA: "va" }[sectionOf(i.t)]] || e.qa), 0);
}
// null = no timer. Rounded up to a full minute.
function timeFor(cfg, items) {
  if (cfg.time === "none") return null;
  if (cfg.time === "own") return cfg.minutes * 60;
  return Math.max(5, Math.ceil(secondsFor(items, cfg.exam) / 60)) * 60;
}
function marksFor(cfg) {
  const e = EXAMS[cfg.exam] || EXAMS.clat;
  const m = cfg.time === "exam" ? { pos: e.pos, neg: e.neg } : { pos: EXAM.plus, neg: EXAM.minus };
  return m;
}

function seeded(seed) {
  let h = 2166136261;
  for (const ch of String(seed)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => { h += 0x6d2b79f5; let t = h; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const MIX = { easy: 0.3, moderate: 0.45, hard: 0.25 };

const STEP = { easy: 0, moderate: 1, hard: 2 };
function tierOf(c, cfg, asked) {
  const far = cfg.level === "mixed" ? 0 : Math.abs(STEP[c.l] - STEP[cfg.level]);
  return c.s ? (asked.has(c.t) ? 5 : 6) : asked.has(c.t) ? far : far ? 4 : 3;
}
const RC = 64, MIN_RC = 3;
function pick(cands, cfg, seed, askedIds) {
  const rnd = seeded(seed), asked = new Set((askedIds || cfg.topics).map(Number));
  const order = (cands || []).slice().sort((a, b) => (a.k < b.k ? -1 : 1)).map((c) => ({ c, r: rnd() })).sort((a, b) => a.r - b.r).map((x) => x.c);
  const sets = new Map(), tiers = [], rank = new Map(), used = new Set(), out = [], per = new Map(), sec = {}, lev = { easy: 0, moderate: 0, hard: 0 };
  const share = cfg.count / Math.max(1, new Set([...asked].map(sectionOf)).size), cap = Math.max(MIN_RC, Math.min(5, Math.round(share)));
  const wantRC = (cfg.topics || []).map(Number).includes(RC) || share >= MIN_RC * 2;
  order.forEach((c) => { const n = tierOf(c, cfg, asked); (tiers[n] = tiers[n] || []).push(c); if (c.g) sets.set(c.g, [...(sets.get(c.g) || []), c]); if (!rank.has(c.t)) rank.set(c.t, rank.size); });
  const add = (o, k) => { o[k] = (o[k] || 0) + 1; };
  const take = (c) => { used.add(c.k); out.push(c); per.set(c.t, (per.get(c.t) || 0) + 1); add(sec, sectionOf(c.t)); lev[c.l] += 1; };
  const room = () => cfg.count - out.length;
  // the rest of c's passage or table: new ones first, then ones solved before
  const rest = (c) => (c.g ? sets.get(c.g).filter((x) => x !== c && !used.has(x.k)).sort((a, b) => (a.s ? 1 : 0) - (b.s ? 1 : 0)) : []);
  const begun = (c) => c.g && sets.get(c.g).some((x) => used.has(x.k));
  const fits = (c) => c.t !== RC || (wantRC && (begun(c) ? room() < MIN_RC : room() >= MIN_RC && rest(c).length + 1 >= MIN_RC));
  tiers.forEach((tier, no) => {
    const line = new Map();
    tier.forEach((c) => { if (!line.has(c.t)) line.set(c.t, []); line.get(c.t).push(c); });
    while (room() > 0) {
      const live = [...line.keys()].filter((t) => { const l = line.get(t).filter((c) => !used.has(c.k)); line.set(t, l); return l.some(fits); });
      if (!live.length) break;
      live.sort((a, b) => (sec[sectionOf(a)] || 0) - (sec[sectionOf(b)] || 0) || (per.get(a) || 0) - (per.get(b) || 0) || rank.get(a) - rank.get(b));
      const left = line.get(live[0]).filter(fits);
      let c = left[0];
      if (cfg.level === "mixed") {
        // the level that is furthest behind its share
        const want = Object.keys(MIX).sort((a, b) => (lev[a] - MIX[a] * (out.length + 1)) - (lev[b] - MIX[b] * (out.length + 1)));
        for (const l of want) { const h = left.find((x) => x.l === l); if (h) { c = h; break; } }
      }
      let group = [c];
      if (c.t === RC && !begun(c)) {
        // 3 to 5 questions, and never leave only 1 or 2 places if that can be helped
        const every = [c, ...rest(c)], fresh = every.filter((x) => !x.s), all = fresh.length >= MIN_RC ? fresh : every, r = room();
        let n = Math.min(cap, r, all.length);
        if (r - n > 0 && r - n < MIN_RC && r - MIN_RC >= MIN_RC && r - MIN_RC < n) n = r - MIN_RC;
        group = all.slice(0, n);
      } else if (c.g && c.t !== RC) group = [c, ...rest(c).filter((x) => tierOf(x, cfg, asked) === no)].slice(0, Math.min(cap, room()));
      group.forEach(take);
    }
  });
  const near = out.filter((c) => cfg.level !== "mixed" && c.l !== cfg.level).length;
  return { items: arrange(out), added: { level: near, topic: out.filter((c) => !asked.has(c.t)).length, solved: out.filter((c) => c.s).length } };
}
// Paper order: section by section, a set stays together, easier questions first.
function arrange(list) {
  const L = { easy: 0, moderate: 1, hard: 2 }, S = SECTIONS.map((s) => s[0]);
  const first = new Map(); list.forEach((c) => { if (c.g && !first.has(c.g)) first.set(c.g, Math.min(...list.filter((x) => x.g === c.g).map((x) => L[x.l]))); });
  return list.map((c, i) => ({ c, i })).sort((a, b) => S.indexOf(sectionOf(a.c.t)) - S.indexOf(sectionOf(b.c.t))
    || (a.c.g ? first.get(a.c.g) : L[a.c.l]) - (b.c.g ? first.get(b.c.g) : L[b.c.l]) || String(a.c.g || a.c.k).localeCompare(String(b.c.g || b.c.k)) || a.i - b.i)
    .map(({ c }) => ({ k: c.k, t: c.t, l: c.l, y: c.y }));
}

// topic names as a student says them, and the groups of the Quantitative Aptitude list
const NAMES = { 2: "Profit and Loss", 3: "Simple and Compound Interest", 4: "Ratio and Proportion", 6: "Mixtures and Alligations", 7: "Time and Work", 8: "Time, Speed and Distance", 11: "Inequalities and Modulus", 13: "Surds and Indices", 17: "Polynomials", 20: "Matrices and Determinants", 21: "Sequences and Series", 22: "Divisibility and Remainders", 23: "HCF and LCM", 25: "Base Systems", 26: "Integer Solutions", 27: "Simplification", 30: "Quadrilaterals and Polygons", 35: "Permutation and Combination", 37: "Set Theory", 40: "Bar Graphs", 41: "Line Graphs", 42: "Pie Charts", 43: "Mixed Sets", 44: "Data Sufficiency (Quant)", 46: "Analogy and Odd One Out", 47: "Coding and Decoding", 49: "Direction Sense", 52: "Ranking and Order", 53: "Syllogisms", 54: "Statements and Arguments", 56: "Input and Output", 57: "Clocks and Calendars", 58: "Venn Diagrams", 59: "Cubes and Dice", 60: "Mirror Images and Figures", 61: "Data Sufficiency (Reasoning)", 62: "Alphabet and Words", 66: "Para Completion", 68: "Sentence Correction", 72: "Idioms and Phrasal Verbs", 74: "Voice and Narration" };
const shortName = (t) => NAMES[Number(t.id)] || String(t.name || "Topic").replace(/&/g, "and");
function groupOf(id) { const t = Number(id); return t > 38 ? "" : t <= 8 ? "Arithmetic" : t <= 21 ? "Algebra" : t <= 27 ? "Numbers" : t <= 34 ? "Geometry" : "Counting and Chance"; }

function titleFor(topicNames) {
  const n = topicNames.length;
  return n === 0 ? "My test" : n <= 2 ? topicNames.join(" and ") : `${topicNames.slice(0, 2).join(", ")} and ${n - 2} more`;
}

// questions: Map(key → {type, options}) · answers: {key: "1".."4" or typed text} · times: {key: seconds}
function grade({ items, questions, answers, times, marks }) {
  const verdicts = {}, topics = {}, levels = {};
  let right = 0, wrong = 0, score = 0;
  (items || []).forEach((i) => {
    const q = questions.get(i.k), a = answers ? answers[i.k] : null;
    const blank = a == null || String(a).trim() === "";
    const v = !q || blank ? null : scoring.deriveVerdict(q, { value: String(a) }) === true;
    verdicts[i.k] = v;
    const sa = q && q.type === "input";
    if (v === true) { right += 1; score += marks.pos; } else if (v === false) { wrong += 1; if (!sa) score -= marks.neg; }
    [[topics, i.t], [levels, i.l]].forEach(([o, key]) => { const r = (o[key] = o[key] || { right: 0, wrong: 0, total: 0, secs: 0 }); r.total += 1; r.secs += Number(times && times[i.k]) || 0; if (v === true) r.right += 1; if (v === false) r.wrong += 1; });
  });
  const total = (items || []).length;
  return { right, wrong, left: total - right - wrong, total, score: Math.round(score * 100) / 100, max: total * marks.pos, verdicts, topics, levels };
}
// weakest first: at least 3 answers in the topic, lowest share right
function weakTopics(stats, available, n = 5) {
  const has = new Set((available || []).map(Number));
  return (stats || []).map((s) => ({ id: Number(s.topic_id), att: Number(s.attempted), ok: Number(s.correct) })).filter((s) => s.att >= 3 && has.has(s.id) && s.ok / s.att < 0.75)
    .sort((a, b) => a.ok / a.att - b.ok / b.att || b.att - a.att).slice(0, n).map((s) => s.id);
}
// Options are shown as plain text: x ^(2) → x², anything longer stays readable.
const SUP = { 0: "⁰", 1: "¹", 2: "²", 3: "³", 4: "⁴", 5: "⁵", 6: "⁶", 7: "⁷", 8: "⁸", 9: "⁹", "+": "⁺", "-": "⁻", "−": "⁻", n: "ⁿ", "(": "⁽", ")": "⁾", x: "ˣ", y: "ʸ", a: "ᵃ", b: "ᵇ", m: "ᵐ", k: "ᵏ", p: "ᵖ", t: "ᵗ" };
const SUB = { 0: "₀", 1: "₁", 2: "₂", 3: "₃", 4: "₄", 5: "₅", 6: "₆", 7: "₇", 8: "₈", 9: "₉", n: "ₙ", x: "ₓ", a: "ₐ", k: "ₖ", m: "ₘ" };
const all = (s, map) => (s && [...s].every((c) => map[c]) ? [...s].map((c) => map[c]).join("") : null);
function plainOption(title) {
  return String(title == null ? "" : title)
    .replace(/\s?<sup>([^<]*)<\/sup>/gi, (m, s) => all(s.replace(/\s/g, ""), SUP) || `^(${s})`).replace(/\s?<sub>([^<]*)<\/sub>/gi, (m, s) => all(s.replace(/\s/g, ""), SUB) || `_${s}`)
    .replace(/<img[^>]*>/gi, "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
}

module.exports = { OPEN_FOR_STUDENTS, shortName, groupOf, EXAMS, SECTIONS, COUNT, maxFor, askedTopics, partNames, LEVELS, LEVEL_NAME, FREE, sectionOf, cleanConfig, secondsFor, timeFor, marksFor, pick, arrange, titleFor, grade, weakTopics, plainOption };
