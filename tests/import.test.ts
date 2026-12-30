import { describe, it, expect } from "vitest";
import orders from "../prisma/orders.json";
import { importOrder } from "../src/lib/importOrder";
import { dueDate, riskOf } from "../src/lib/status";

const all = orders.map(importOrder);
const get = (ref: string) => all.find((o) => o.reference === ref)!;

describe("sample data import", () => {
  it("imports all 12 orders", () => expect(all).toHaveLength(12));
  it("cleans the email", () => expect(get("PT-1003").customerEmail).toBe("mei.tanaka@example.com"));
  it("maps the short stage name", () => expect(get("PT-1009").heldFrom).toBe("DOCUMENTS_CHECKED"));
  it("does not invent a hold reason", () => expect(get("PT-1009").holdReason).toBeNull());
  it("prints due dates", () => {
    for (const o of all) {
      const due = dueDate(o.service, o.receivedDate);
      console.log(o.reference, due, riskOf(due, o.stage));
    }
  });
});
