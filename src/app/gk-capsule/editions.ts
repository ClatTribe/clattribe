import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import type { GkItem } from "./stories";

/* One JSON file per day, in content/gk. The README there says how a day is made. */
const folder = path.join(process.cwd(), "content/gk");

export interface Question { q: string; options: string[]; answer: number; why: string }
export interface Edition {
  date: string;
  stories: GkItem[];
  passage: { story: string; title: string; text: string[]; source: [name: string, url: string]; questions: Question[] };
}

/** Every day's capsule, newest first. Server only. */
export function readEditions(): Edition[] {
  return readdirSync(folder)
    .filter((file) => /^\d{4}-\d\d-\d\d\.json$/.test(file))
    .sort()
    .reverse()
    .map((file) => JSON.parse(readFileSync(path.join(folder, file), "utf8")) as Edition);
}

export function readEdition(date: string): Edition | null {
  return readEditions().find((edition) => edition.date === date) ?? null;
}
