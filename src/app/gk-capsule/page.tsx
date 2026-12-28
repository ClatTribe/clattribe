import { existsSync, readdirSync } from "node:fs";
import path from "node:path";
import Capsule from "./Capsule";
import { readEditions } from "./editions";
import { FIRST_STORIES } from "./stories";

/* Passages from the last month go to the browser. Stories from every day do. */
const DAYS_WITH_PASSAGES = 31;

/** File name of each story's recording, by story id. scripts/record-gk.mjs names them <id>.<fingerprint>.mp3. */
function recordings(): Record<string, string> {
  const folder = path.join(process.cwd(), "public/gk-audio");
  const files = existsSync(folder) ? readdirSync(folder).filter((f) => f.endsWith(".mp3")) : [];
  return Object.fromEntries(files.map((f) => [f.split(".")[0], f]));
}

export default function GkCapsulePage() {
  const editions = readEditions();
  return (
    <Capsule
      editions={editions.slice(0, DAYS_WITH_PASSAGES)}
      stories={[...editions.flatMap((e) => e.stories), ...FIRST_STORIES]}
      recorded={recordings()}
      teamPhotos={existsSync(path.join(process.cwd(), "public/team/teachers.json"))}
    />
  );
}
