// Records the daily GK stories before each build, with Google Cloud Text-to-Speech.
//
// Needs GOOGLE_TTS_API_KEY. Without it, or if anything fails, the build goes on and the
// stories that have no recording simply show no Listen button.
//
// A recording is named after the story and a fingerprint of its words and voice, so one that the
// live site already has is copied from there and never paid for twice.
import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const VOICE = "en-IN-Chirp3-HD-Kore";
/** Most characters one build may send to Google. A day is about 2,700, and a month has 1,000,000 free. */
const LIMIT = 20_000;
const LIVE = "https://clattribe.vercel.app/gk-audio/";
const AT_ONCE = 5;

const days = path.join(process.cwd(), "content/gk");
const folder = path.join(process.cwd(), "public/gk-audio");
rmSync(folder, { recursive: true, force: true });
mkdirSync(folder, { recursive: true });

const queue = readdirSync(days)
  .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
  .sort()
  .reverse()
  .flatMap((f) => JSON.parse(readFileSync(path.join(days, f), "utf8")).stories)
  .map((s) => {
    const text = `${s.title}. ${s.what} ${s.behind}`;
    const print = createHash("sha256").update(`${VOICE}\n${text}`).digest("hex").slice(0, 10);
    return { text, file: `${s.id}.${print}.mp3` };
  });

const notes = [];
const warn = console.warn;
console.warn = (...a) => (notes.push(a.join(" ")), warn(...a)); // TEMPORARY
const key = process.env.GOOGLE_TTS_API_KEY?.trim();
const count = { copied: 0, recorded: 0, missing: 0 };
let sent = 0;

async function fromLiveSite(file) {
  const res = await fetch(LIVE + file, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok || !res.headers.get("content-type")?.startsWith("audio/")) return null;
  return Buffer.from(await res.arrayBuffer());
}

async function fromGoogle(text, voice = VOICE) {
  if (!key || sent + text.length > LIMIT) return null;
  sent += text.length;
  const res = await fetch("https://texttospeech.googleapis.com/v1/text:synthesize", {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Goog-Api-Key": key },
    body: JSON.stringify({
      input: { text },
      voice: { languageCode: "en-IN", name: voice },
      audioConfig: { audioEncoding: "MP3" },
    }),
    signal: AbortSignal.timeout(60_000),
  });
  const body = await res.json();
  if (!res.ok || !body.audioContent) throw new Error(`Google answered ${res.status}: ${body.error?.message ?? "no audio"}`);
  return Buffer.from(body.audioContent, "base64");
}

async function work() {
  for (let story; (story = queue.shift()); ) {
    try {
      let audio = await fromLiveSite(story.file).catch(() => null);
      if (audio) count.copied++;
      else if ((audio = await fromGoogle(story.text))) count.recorded++;
      if (audio) writeFileSync(path.join(folder, story.file), audio);
      else count.missing++;
    } catch (error) {
      count.missing++;
      console.warn(`${story.file}: ${error.message}`);
    }
  }
}

await Promise.all(Array.from({ length: AT_ONCE }, work));
console.log(`GK recordings: ${count.copied} copied from the live site, ${count.recorded} new (${sent} characters), ${count.missing} without one${key ? "" : " (no GOOGLE_TTS_API_KEY)"}.`);

// TEMPORARY, for choosing a voice: the first story in three voices. Removed before merging.
const first = JSON.parse(readFileSync(path.join(days, "2026-12-29.json"), "utf8")).stories[0];
for (const v of ["Kore", "Aoede", "Charon"]) {
  const audio = await fromGoogle(`${first.title}. ${first.what} ${first.behind}`, `en-IN-Chirp3-HD-${v}`).catch((e) => console.warn(v, e.message));
  if (audio) writeFileSync(path.join(folder, `sample-${v}.mp3`), audio);
}
writeFileSync(path.join(folder, "log.txt"), JSON.stringify({ count, sent, key: Boolean(key), names: Object.keys(process.env).filter((n) => /TTS|GOOGLE/i.test(n)), target: process.env.VERCEL_ENV, notes }, null, 1));
process.exit(count.recorded + count.copied ? 0 : 1); // TEMPORARY
