import { describe, it, expect } from "vitest";
import RotationService from "../src/services/rotationService";
import { MemoryRepo } from "../src/adapters/db/memoryRepo";

describe("RotationService", () => {
  it("calculates rotation correctly from reference", async () => {
    const repo = new MemoryRepo();
    await repo.setReference({ date: "2026-05-16", index: 0 });
    const svc = new RotationService(repo);

    // 16/05/2026 -> Norte
    const d1 = new Date("2026-05-16T00:00:00Z");
    expect(await svc.getSideForDate(d1)).toBe("Norte");

    // 17/05/2026 -> Direita
    const d2 = new Date("2026-05-17T00:00:00Z");
    expect(await svc.getSideForDate(d2)).toBe("Direita");

    // 20/05/2026 -> Norte (cycle)
    const d3 = new Date("2026-05-20T00:00:00Z");
    expect(await svc.getSideForDate(d3)).toBe("Norte");
  });
});
