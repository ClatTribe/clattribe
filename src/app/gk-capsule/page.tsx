import { existsSync } from "node:fs";
import path from "node:path";
import Capsule from "./Capsule";
import { readEditions } from "./editions";
import { FIRST_STORIES } from "./stories";

/* Passages from the last month go to the browser. Stories from every day do. */
const DAYS_WITH_PASSAGES = 31;

export default function GkCapsulePage() {
  const editions = readEditions();
  return (
    <Capsule
      editions={editions.slice(0, DAYS_WITH_PASSAGES)}
      stories={[...editions.flatMap((e) => e.stories), ...FIRST_STORIES]}
      teamPhotos={existsSync(path.join(process.cwd(), "public/team/teachers.json"))}
    />
  );
}
