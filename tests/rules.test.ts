import { describe, it, expect } from "vitest";
import { dueDate, riskOf } from "../src/lib/status";
import { applyAction, type State } from "../src/lib/transitions";

const at = (stage: State["stage"]): State => ({ stage, heldFrom: null, holdReason: null });

describe("due dates", () => {
  it("skips weekends", () => expect(dueDate("POLICE_CERT", "2026-12-28")).toBe("2027-01-11"));
  it("starts Monday for a Saturday order", () =>
    expect(dueDate("FINGERPRINT", "2027-01-09")).toBe("2027-01-13"));
});

describe("late and at risk", () => {
  it.each([
    ["2027-01-08", "LATE"], ["2027-01-11", "AT_RISK"],
    ["2027-01-13", "AT_RISK"], ["2027-01-14", "OK"],
  ])("%s is %s", (due, risk) => expect(riskOf(due, "SUBMITTED")).toBe(risk));
  it("counts over a weekend", () =>
    expect(riskOf("2027-01-12", "RECEIVED", "2027-01-08")).toBe("AT_RISK"));
  it("ignores delivered orders", () => expect(riskOf("2027-01-01", "DELIVERED")).toBe("OK"));
});

describe("transitions", () => {
  it("advances exactly one stage", () =>
    expect(applyAction(at("RECEIVED"), "ADVANCE").stage).toBe("DOCUMENTS_CHECKED"));
  it("requires a hold reason", () =>
    expect(() => applyAction(at("RECEIVED"), "HOLD", "  ")).toThrow("reason"));
  it("resumes to the previous stage", () => {
    const held = applyAction(at("SUBMITTED"), "HOLD", "Missing passport copy");
    expect(applyAction(held, "RESUME").stage).toBe("SUBMITTED");
  });
  it("blocks advancing a held order", () =>
    expect(() => applyAction({ ...at("ON_HOLD"), heldFrom: "ISSUED" }, "ADVANCE")).toThrow());
  it.each(["ADVANCE", "HOLD", "RESUME"] as const)("blocks %s on delivered", (a) =>
    expect(() => applyAction(at("DELIVERED"), a, "x")).toThrow("delivered"));
});
