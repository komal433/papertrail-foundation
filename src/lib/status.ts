import { addWorkingDays } from "./workingDays";
import { TODAY } from "./config";

export const TARGET_DAYS = { POLICE_CERT: 10, APOSTILLE: 7, FINGERPRINT: 3 } as const;
export type Service = keyof typeof TARGET_DAYS;
export type Risk = "LATE" | "AT_RISK" | "OK";

export const dueDate = (service: Service, received: string) =>
  addWorkingDays(received, TARGET_DAYS[service]);

export function riskOf(due: string, stage: string, today: string = TODAY): Risk {
  if (stage === "DELIVERED") return "OK";
  if (due < today) return "LATE"; // ISO dates compare correctly as strings
  return due <= addWorkingDays(today, 2) ? "AT_RISK" : "OK";
}
