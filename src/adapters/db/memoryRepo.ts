import fs from "fs";
import path from "path";
import { RotationReference } from "../../types";

const FILE = path.resolve(process.cwd(), "rotation_state.json");

export class MemoryRepo {
  async getReference(): Promise<RotationReference | null> {
    try {
      if (!fs.existsSync(FILE)) return null;
      const raw = await fs.promises.readFile(FILE, "utf-8");
      return JSON.parse(raw) as RotationReference;
    } catch (err) {
      return null;
    }
  }

  async setReference(ref: RotationReference): Promise<void> {
    await fs.promises.writeFile(FILE, JSON.stringify(ref, null, 2), "utf-8");
  }
}
