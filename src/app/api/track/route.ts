import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "../../../lib/db";
import { customerView } from "../../../lib/customerStatus";

const Body = z.object({
  reference: z.string().trim().toUpperCase().min(1),
  email: z.string().trim().toLowerCase().email(),
});

export async function POST(req: Request) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid order reference and email." }, { status: 400 });
  }
  const { reference, email } = parsed.data;
  const order = await db.order.findUnique({ where: { reference } });

  // Same reply for an unknown reference and a wrong email, so neither can be guessed.
  if (!order || order.customerEmail !== email) {
    return NextResponse.json({ error: "We could not find an order with those details." }, { status: 404 });
  }
  return NextResponse.json(customerView(order));
}
