import { dueDate, riskOf, type Service } from "./status";

type OrderInput = {
  reference: string; customerName: string; service: Service;
  receivedDate: string; stage: string;
};

// Adds the calculated fields and puts the earliest due date first.
export function toRows<T extends OrderInput>(orders: T[]) {
  return orders
    .map((o) => {
      const due = dueDate(o.service, o.receivedDate);
      return { ...o, due, risk: riskOf(due, o.stage) };
    })
    .sort((a, b) => a.due.localeCompare(b.due) || a.reference.localeCompare(b.reference));
}

// An empty filter means "show all".
export function filterRows<T extends { stage: string; risk: string }>(rows: T[], stage?: string, risk?: string) {
  return rows.filter((r) => (!stage || r.stage === stage) && (!risk || r.risk === risk));
}
