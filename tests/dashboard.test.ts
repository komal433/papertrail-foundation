import { describe, it, expect } from "vitest";
import orders from "../prisma/orders.json";
import { importOrder } from "../src/lib/importOrder";
import { toRows, filterRows } from "../src/lib/dashboard";

const rows = toRows(orders.map(importOrder));
const refs = (stage?: string, risk?: string) => filterRows(rows, stage, risk).map((r) => r.reference);

describe("dashboard filters", () => {
  it("lists late orders, oldest due first", () =>
    expect(refs(undefined, "LATE")).toEqual(["PT-1009", "PT-1001", "PT-1010", "PT-1012"]));
  it("lists at-risk orders", () =>
    expect(refs(undefined, "AT_RISK")).toEqual(["PT-1002", "PT-1003", "PT-1007", "PT-1008"]));
  it("combines stage and risk", () => expect(refs("ON_HOLD", "LATE")).toEqual(["PT-1009"]));
});
