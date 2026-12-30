import { dueDate, type Service } from "./status";
import { TODAY } from "./config";
import { FLOW, type Stage } from "./transitions";

const SERVICE = { POLICE_CERT: "Police certificate", APOSTILLE: "Apostille", FINGERPRINT: "Fingerprinting" };
export const STEPS = ["Order received", "Documents checked", "Application submitted", "Document issued", "Delivered"];

type Input = { reference: string; service: Service; receivedDate: string; stage: Stage; heldFrom: Stage | null };

// Builds the reply field by field, so internal data is never sent by accident.
export function customerView(o: Input, today: string = TODAY) {
  const paused = o.stage === "ON_HOLD";
  const stage = paused ? o.heldFrom : o.stage;
  const step = FLOW.findIndex((s) => s === stage);
  const due = dueDate(o.service, o.receivedDate);

  let message = `Expected by ${due}.`;
  if (due < today) message = "This is taking longer than planned. We are sorry for the delay.";
  if (paused) message = "Your order is paused. Please contact our team if you have not heard from us.";
  if (o.stage === "DELIVERED") message = "Your document has been delivered.";

  return { reference: o.reference, service: SERVICE[o.service], step, message };
}
