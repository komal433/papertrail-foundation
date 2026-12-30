import { dueDate, riskOf, type Service } from "./status";
import { addWorkingDays, workingDaysBetween } from "./workingDays";
import { TODAY } from "./config";

type Input = {
  reference: string; customerName: string; service: Service; receivedDate: string;
  stage: string; stageSince: string; neededBy: string | null;
};

export function scoreOrder(o: Input, today: string = TODAY) {
  const due = dueDate(o.service, o.receivedDate);
  let score = 0;
  const reasons: string[] = [];
  const add = (points: number, why: string) => {
    score += points;
    reasons.push(`${why} (${points > 0 ? "+" : ""}${points})`);
  };

  const risk = riskOf(due, o.stage, today);
  if (risk === "LATE") {
    const days = workingDaysBetween(due, today);
    add(100 + 5 * Math.min(days, 10), `Late by ${days} working day(s)`);
  } else if (risk === "AT_RISK") {
    add(due === today ? 80 : 60, due === today ? "Due today" : "Due within 2 working days");
  }

  if (o.neededBy) {
    if (o.neededBy < today) add(50, "Customer's needed-by date has passed");
    else if (o.neededBy <= addWorkingDays(today, 2)) add(50, `Customer needs it by ${o.neededBy}`);
    else if (o.neededBy <= addWorkingDays(today, 5)) add(20, `Customer needs it by ${o.neededBy}`);
  }

  const waiting = workingDaysBetween(o.stageSince, today);
  if (waiting > 0) add(2 * Math.min(waiting, 10), `${waiting} working day(s) in this stage`);
  if (o.stage === "ISSUED") add(20, "Issued: only delivery is left");
  if (o.stage === "ON_HOLD") add(-30, "On hold: chase what is blocking it");

  const level = score >= 100 ? "High" : score >= 50 ? "Medium" : "Low";
  return { ...o, due, score, level, reasons };
}

export function topPriorities(orders: Input[], limit = 10, today: string = TODAY) {
  return orders
    .filter((o) => o.stage !== "DELIVERED")
    .map((o) => scoreOrder(o, today))
    .sort((a, b) => b.score - a.score || a.due.localeCompare(b.due) || a.reference.localeCompare(b.reference))
    .slice(0, limit);
}
