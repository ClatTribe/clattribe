// CLAT topics of the question bank: [id, section, repair-test chapter key, name].
// The ids are the ids in the qbank_topics table. Add a topic here and there, never reuse an id.
const TOPICS = [
  [1, "QT", "percent", "Percentages"],
  [2, "QT", "ratio", "Ratios and averages"],
  [3, "QT", "work", "Interest, work and speed"],
  [4, "QT", "caselet", "Passages with numbers"],
  [11, "LR", "assume", "Assumptions and conclusions"],
  [12, "LR", "strength", "Strengthen and weaken"],
  [13, "LR", "syllogism", "Syllogisms"],
  [14, "LR", "series", "Series and arrangements"],
  [21, "EN", "vocab", "Words in context"],
  [22, "EN", "tone", "Tone and purpose"],
  [23, "EN", "inference", "Main idea and inference"],
  [24, "EN", "grammar", "Grammar and usage"],
  [31, "LG", "principle", "Applying a principle to facts"],
  [32, "LG", "terms", "Legal terms and maxims"],
  [33, "LG", "constitution", "Constitutional principles"],
  [41, "GK", "current", "Current affairs"],
  [42, "GK", "world", "World organisations"],
  [43, "GK", "cases", "Constitution and landmark cases"],
];
const SECTION_ORDER = ["EN", "GK", "LG", "LR", "QT"];
const byId = new Map(TOPICS.map((t) => [t[0], t]));
const topicSection = (id) => (byId.get(Number(id)) || [])[1] || "OTHER";
const topicChapter = (id) => (byId.get(Number(id)) || [])[2] || null;
module.exports = { TOPICS, SECTION_ORDER, topicSection, topicChapter };
