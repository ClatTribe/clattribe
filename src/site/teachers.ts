import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

/* Names and photos live in public/team, which git ignores until CLATutor agrees to their use.
   Without that folder the opening screen shows the headline alone. */
export type Teacher = {
  name: string;
  study: string;
  years: string;
  /* Where the cutout sits in the group picture, in per cent. */
  left: number;
  top: number;
  width: number;
  face: number;
  faceTop: number;
  /* Size of the cutout in pixels. */
  w: number;
  h: number;
};

const file = path.join(process.cwd(), "public/team/teachers.json");

export const teachers: Teacher[] = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];
