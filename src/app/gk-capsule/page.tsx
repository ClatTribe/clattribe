import { existsSync } from "node:fs";
import path from "node:path";
import Capsule from "./Capsule";

export default function GkCapsulePage() {
  return <Capsule teamPhotos={existsSync(path.join(process.cwd(), "public/team/teachers.json"))} />;
}
