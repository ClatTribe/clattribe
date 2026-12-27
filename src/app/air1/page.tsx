import { existsSync } from "node:fs";
import path from "node:path";
import CommandCentre from "./CommandCentre";

export default function Air1Page() {
  return <CommandCentre teamPhotos={existsSync(path.join(process.cwd(), "public/team/teachers.json"))} />;
}
