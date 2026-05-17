import { SIDES } from "../constants/rotation";
import { RotationReference, RotationSide } from "../types";
import { MemoryRepo } from "../adapters/db/memoryRepo";
import { config } from "../config";

export class RotationService {
  private repo: MemoryRepo;

  constructor(repo?: MemoryRepo) {
    this.repo = repo ?? new MemoryRepo();
  }

  private parseDate(dateStr: string): Date {
    // treat input as YYYY-MM-DD (UTC)
    return new Date(dateStr + "T00:00:00Z");
  }

  private daysBetween(a: Date, b: Date): number {
    const msPerDay = 24 * 60 * 60 * 1000;
    const utcA = Date.UTC(a.getUTCFullYear(), a.getUTCMonth(), a.getUTCDate());
    const utcB = Date.UTC(b.getUTCFullYear(), b.getUTCMonth(), b.getUTCDate());
    return Math.floor((utcB - utcA) / msPerDay);
  }

  async getReference(): Promise<RotationReference> {
    const persisted = await this.repo.getReference();
    if (persisted) return persisted;
    return {
      date: config.rotationRefDate,
      index: config.rotationRefIndex,
    };
  }

  async setReference(date: string, index: number): Promise<void> {
    await this.repo.setReference({ date, index });
  }

  async getSideForDate(date = new Date()): Promise<RotationSide> {
    const ref = await this.getReference();
    const refDate = this.parseDate(ref.date);
    const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
    const days = this.daysBetween(refDate, target);
    const idx = ((ref.index + days) % SIDES.length + SIDES.length) % SIDES.length;
    return SIDES[idx];
  }

  async getNextSide(): Promise<RotationSide> {
    const today = new Date();
    const target = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate() + 1));
    return this.getSideForDate(target);
  }
}

export default RotationService;
