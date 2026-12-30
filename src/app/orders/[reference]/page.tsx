import { notFound } from "next/navigation";
import { db } from "../../../lib/db";
import { toRows } from "../../../lib/dashboard";
import { label } from "../../../lib/label";
import OrderActions from "../../../components/OrderActions";

export const dynamic = "force-dynamic";

export default async function OrderPage({ params }: { params: Promise<{ reference: string }> }) {
  const { reference } = await params;
  const found = await db.order.findUnique({
    where: { reference },
    include: { events: { orderBy: { id: "desc" } } }, // newest first
  });
  if (!found) notFound();
  const [order] = toRows([found]);

  const details = [
    ["Customer", order.customerName],
    ["Email", order.customerEmail],
    ["Service", label(order.service)],
    ["Stage", label(order.stage)],
    ["Received", order.receivedDate],
    ["Due", order.due],
    ["Status", order.risk === "OK" ? "-" : label(order.risk)],
    ["Needed by", order.neededBy ?? "-"],
  ];
  if (order.stage === "ON_HOLD") {
    details.push(["Held from", label(order.heldFrom ?? "-")], ["Hold reason", order.holdReason ?? "Not recorded"]);
  }

  return (
    <main>
      <a href="/" className="underline">Back to orders</a>
      <h1 className="my-3 text-2xl font-bold">{order.reference}</h1>
      <dl className="mb-6 grid grid-cols-[8rem_1fr] gap-1">
        {details.map(([name, value]) => (
          <div key={name} className="contents">
            <dt className="text-gray-500">{name}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      <OrderActions reference={order.reference} stage={order.stage} />

      <h2 className="mt-8 mb-2 text-lg font-bold">History</h2>
      {found.events.length === 0 && <p>No changes made in this app yet.</p>}
      <ol className="border-l pl-4">
        {found.events.map((e) => (
          <li key={e.id} className="mb-3">
            <b>{e.action}</b>: {label(e.fromStage)} → {label(e.toStage)}
            <div className="text-sm text-gray-500">
              {e.actor}, {e.createdAt.toISOString().slice(0, 16).replace("T", " ")} UTC
            </div>
            {e.note && <div className="text-sm">Reason: {e.note}</div>}
          </li>
        ))}
      </ol>
    </main>
  );
}
