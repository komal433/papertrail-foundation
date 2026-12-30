import { describe, it, expect } from "vitest";
import orders from "../prisma/orders.json";
import { importOrder } from "../src/lib/importOrder";
import { topPriorities } from "../src/lib/priority";

const top = topPriorities(orders.map(importOrder));

describe("priorities", () => {
  it("returns 10 open orders", () => {
    expect(top).toHaveLength(10);
    expect(top.map((o) => o.reference)).not.toContain("PT-1005");
  });
  it("ranks due today and needed soon first", () => expect(top[0].reference).toBe("PT-1002"));
  it("explains every urgent order", () =>
    expect(top.filter((o) => o.score >= 50).every((o) => o.reasons.length > 0)).toBe(true));
  it("prints the list", () => top.forEach((o) => console.log(o.reference, o.score)));
});
