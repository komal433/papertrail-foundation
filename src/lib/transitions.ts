export const FLOW = ["RECEIVED", "DOCUMENTS_CHECKED", "SUBMITTED", "ISSUED", "DELIVERED"] as const;
export type Stage = (typeof FLOW)[number] | "ON_HOLD";
export type Action = "ADVANCE" | "HOLD" | "RESUME";
export type State = { stage: Stage; heldFrom: Stage | null; holdReason: string | null };

export class RuleError extends Error {}

export function applyAction(state: State, action: Action, reason?: string): State {
  const { stage, heldFrom } = state;
  if (stage === "DELIVERED") throw new RuleError("A delivered order cannot be changed.");

  if (action === "RESUME") {
    if (stage !== "ON_HOLD" || !heldFrom) throw new RuleError("This order is not on hold.");
    return { stage: heldFrom, heldFrom: null, holdReason: null };
  }
  if (stage === "ON_HOLD") throw new RuleError("Resume this order first.");

  if (action === "HOLD") {
    if (!reason?.trim()) throw new RuleError("A hold reason is required.");
    return { stage: "ON_HOLD", heldFrom: stage, holdReason: reason.trim() };
  }
  return { stage: FLOW[FLOW.indexOf(stage) + 1], heldFrom: null, holdReason: null };
}
