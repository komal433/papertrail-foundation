import { NextResponse } from "next/server";
import { z } from "zod";
import { db } from "../../../../../lib/db";
import { TODAY } from "../../../../../lib/config";
import { applyAction, RuleError } from "../../../../../lib/transitions";

const Body = z.object({
  action: z.enum(["ADVANCE", "HOLD", "RESUME"]),
  actor: z.string().trim().min(1, "Your name is required."),
  reason: z.string().optional(),
  expectedStage: z.string(), // the stage the operator was looking at
});

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function POST(req: Request, ctx: { params: Promise<{ reference: string }> }) {
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return fail(parsed.error.issues[0].message, 400);
  const { action, actor, reason, expectedStage } = parsed.data;
  const { reference } = await ctx.params;

  const order = await db.order.findUnique({ where: { reference } });
  if (!order) return fail("Order not found.", 404);
  if (order.stage !== expectedStage) return fail("Order has changed. Refresh and retry.", 409);

  try {
    const next = applyAction(order, action, reason);
    await db.$transaction(async (tx) => {
      // Matching on the old stage stops two quick clicks from both succeeding.
      const { count } = await tx.order.updateMany({
        where: { id: order.id, stage: order.stage },
        data: { ...next, stageSince: TODAY },
      });
      if (count === 0) throw new RuleError("Order has changed. Refresh and retry.");
      await tx.orderEvent.create({
        data: {
          orderId: order.id, action, actor,
          fromStage: order.stage, toStage: next.stage,
          note: action === "HOLD" ? next.holdReason : null,
          createdAt: new Date(`${TODAY}T${new Date().toISOString().slice(11)}`),
        },
      });
    });
    return NextResponse.json({ stage: next.stage });
  } catch (e) {
    if (e instanceof RuleError) return fail(e.message, 409);
    console.error(e);
    return fail("Something went wrong.", 500);
  }
}
