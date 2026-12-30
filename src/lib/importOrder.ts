import { z } from "zod";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const stage = z
  .enum(["RECEIVED", "DOCS_CHECKED", "SUBMITTED", "ISSUED", "DELIVERED", "ON_HOLD"])
  // The source data abbreviates one stage name.
  .transform((s) => (s === "DOCS_CHECKED" ? "DOCUMENTS_CHECKED" : s));

const RawOrder = z.object({
  reference: z.string(),
  customerName: z.string().trim().min(1),
  email: z.string().trim().toLowerCase().email(),
  service: z.enum(["POLICE_CERT", "APOSTILLE", "FINGERPRINT"]),
  receivedOn: date,
  stage,
  stageSince: date,
  neededBy: date.nullable(),
  heldFrom: stage.nullable(),
  holdReason: z.string().nullable(), // a missing reason stays missing
});

export function importOrder(raw: unknown) {
  const { email, receivedOn, ...rest } = RawOrder.parse(raw);
  return { ...rest, customerEmail: email, receivedDate: receivedOn };
}
