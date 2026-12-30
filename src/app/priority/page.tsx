import { db } from "../../lib/db";
import { TODAY } from "../../lib/config";
import { topPriorities } from "../../lib/priority";
import { label } from "../../lib/label";

export const dynamic = "force-dynamic";

export default async function PriorityPage() {
  const top = topPriorities(await db.order.findMany());

  return (
    <main>
      <a href="/" className="underline">Back to orders</a>
      <h1 className="my-3 text-2xl font-bold">Top 10 for {TODAY}</h1>
      <p className="mb-4 text-gray-500">A suggested order of work. Check the reasons before you decide.</p>
      <ol>
        {top.map((o, i) => (
          <li key={o.reference} className="mb-3 rounded border p-3">
            <b>{i + 1}. <a className="underline" href={`/orders/${o.reference}`}>{o.reference}</a></b>
            {" "}{o.customerName}, {label(o.stage)}, due {o.due}
            <div>{o.level} priority, score {o.score}</div>
            <div className="text-sm text-gray-600">{o.reasons.join(" · ") || "Nothing urgent"}</div>
          </li>
        ))}
      </ol>
    </main>
  );
}
