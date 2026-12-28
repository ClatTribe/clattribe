/* Checks every daily GK capsule in content/gk. It runs before each build, so a broken capsule never goes live.
   Run it alone with: npm run check:gk */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

const root = path.join(import.meta.dirname, "..");
const folder = path.join(root, "content/gk");
const TOPICS = ["Courts", "Constitution", "Parliament", "World", "Economy", "Environment", "Science", "Sport", "Awards", "Security"];
const DAY = 86_400_000;

const problems = [];
const storyIds = new Map([...readFileSync(path.join(root, "src/app/gk-capsule/stories.ts"), "utf8").matchAll(/^    id: "([^"]+)"/gm)].map((m) => [m[1], "stories.ts"]));
const titles = new Map();
const files = readdirSync(folder).filter((f) => f.endsWith(".json")).sort();

for (const file of files) {
  const bad = (text) => problems.push(`${file}: ${text}`);
  const words = (text) => String(text ?? "").trim().split(/\s+/).filter(Boolean).length;
  const between = (name, text, min, max) => {
    const n = words(text);
    if (typeof text !== "string" || n < min || n > max) bad(`${name} has ${n} words, and needs ${min} to ${max}`);
    if (/[—–]/.test(text)) bad(`${name} has a long dash`);
    if (/<[a-z/]|\*\*|\]\(/i.test(text)) bad(`${name} has formatting in it, and only plain text is shown`);
  };
  const source = (name, s) => {
    if (!Array.isArray(s) || s.length !== 2 || !s[0] || !/^https:\/\/\S+$/.test(s[1])) bad(`${name} needs a source: ["Name", "https://..."]`);
  };

  let day;
  try {
    day = JSON.parse(readFileSync(path.join(folder, file), "utf8"));
  } catch (error) {
    bad(`is not valid JSON (${error.message})`);
    continue;
  }
  const at = Date.parse(`${day.date}T00:00:00Z`);
  if (file !== `${day.date}.json` || Number.isNaN(at)) bad("the date inside must match the file name");
  const stories = Array.isArray(day.stories) ? day.stories : [];
  if (stories.length < 3 || stories.length > 6) bad(`has ${stories.length} stories, and needs 3 to 6`);

  for (const s of stories) {
    const name = `story "${s.id}"`;
    if (!/^[a-z0-9-]{3,40}$/.test(s.id ?? "")) bad(`${name} needs an id of small letters, numbers and hyphens`);
    if (storyIds.has(s.id)) bad(`${name} is already used in ${storyIds.get(s.id)}`);
    storyIds.set(s.id, file);
    const title = String(s.title).toLowerCase();
    if (titles.has(title)) bad(`${name} has the same title as one in ${titles.get(title)}`);
    titles.set(title, file);
    const age = (at - Date.parse(`${s.date}T00:00:00Z`)) / DAY;
    if (!(age >= 0 && age <= 2)) bad(`${name} is dated ${s.date}. A capsule carries only news from its own day or the two days before it`);
    if (!TOPICS.includes(s.topic)) bad(`${name} has the topic "${s.topic}", which is not one of ${TOPICS.join(", ")}`);
    if ("must" in s && s.must !== true) bad(`${name}: "must" is either true or left out`);
    between(`${name} title`, s.title, 4, 14);
    between(`${name} what`, s.what, 25, 75);
    between(`${name} behind`, s.behind, 20, 75);
    between(`${name} q`, s.q, 4, 30);
    between(`${name} a`, s.a, 1, 35);
    source(name, s.source);
  }

  if (stories.filter((s) => at - Date.parse(`${s.date}T00:00:00Z`) <= DAY).length < 2) bad("needs at least two stories from its own day or the day before");

  const passage = day.passage ?? {};
  if (!stories.some((s) => s.id === passage.story)) bad("the passage must name one of the day's stories");
  between("passage title", passage.title, 3, 12);
  if (!Array.isArray(passage.text)) bad("the passage text must be a list of paragraphs");
  else between("passage text", passage.text.join(" "), 180, 420);
  source("the passage", passage.source);
  const questions = Array.isArray(passage.questions) ? passage.questions : [];
  if (questions.length !== 5) bad(`has ${questions.length} questions, and needs 5`);
  questions.forEach((q, i) => {
    const name = `question ${i + 1}`;
    between(name, q.q, 5, 45);
    if (!Array.isArray(q.options) || q.options.length !== 4 || new Set(q.options).size !== 4) bad(`${name} needs four different options`);
    else q.options.forEach((o, n) => between(`${name}, option ${n + 1}`, o, 1, 22));
    if (![0, 1, 2, 3].includes(q.answer)) bad(`${name} needs an answer from 0 to 3`);
    between(`${name} why`, q.why, 6, 45);
    if (/\b(the|this) passage\b/i.test(`${q.q} ${q.why}`)) bad(`${name} mentions the passage, but must also make sense in the weekly quiz without it`);
  });
  if (new Set(questions.map((q) => q.answer)).size < 3) bad("the right answers sit in too few positions");
}

if (problems.length) {
  console.error(`GK capsule: ${problems.length} to fix\n${problems.map((p) => `- ${p}`).join("\n")}`);
  process.exit(1);
}
console.log(`GK capsule: ${files.length} days checked, newest ${files.at(-1) ?? "none"}`);
