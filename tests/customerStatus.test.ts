import { describe, it, expect } from "vitest";
import orders from "../prisma/orders.json";
import { importOrder } from "../src/lib/importOrder";
import { customerView } from "../src/lib/customerStatus";

const view = (ref: string) => customerView(orders.map(importOrder).find((o) => o.reference === ref)!);

describe("customer view", () => {
  it("returns only customer-safe fields", () =>
    expect(Object.keys(view("PT-1004")).sort()).toEqual(["message", "reference", "service", "step"]));
  it("hides the hold reason", () => expect(JSON.stringify(view("PT-1004"))).not.toContain("Passport"));
  it("shows progress before the hold", () => expect(view("PT-1009").step).toBe(1));
  it("does not promise a date that has passed", () => expect(view("PT-1001").message).toContain("longer"));
});
