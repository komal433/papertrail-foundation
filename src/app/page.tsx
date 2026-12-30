import { db } from "../lib/db";
import { TODAY } from "../lib/config";
import { toRows, filterRows } from "../lib/dashboard";
import { FLOW } from "../lib/transitions";
import { label } from "../lib/label";

export const dynamic = "force-dynamic"; // always read the latest orders

const badge: Record<string, string> = { LATE: "bg-red-100 text-red-800", AT_RISK: "bg-amber-100 text-amber-800" };

type Props = { searchParams: Promise<{ stage?: string; risk?: string }> };

export default async function Dashboard({ searchParams }: Props) {
  const { stage, risk } = await searchParams;
  const rows = toRows(await db.order.findMany());
  const shown = filterRows(rows, stage, risk);
  const stats = [
    ["Open", rows.filter((r) => r.stage !== "DELIVERED").length],
    ["Late", rows.filter((r) => r.risk === "LATE").length],
    ["At risk", rows.filter((r) => r.risk === "AT_RISK").length],
  ];

  return (
    <main>
      <h1 className="text-2xl font-bold">PaperTrail</h1>
      <p className="text-gray-500">Today: {TODAY}</p>
      <a href="/priority" className="underline">Top 10 to work on</a>

      <div className="my-4 flex gap-3">
        {stats.map(([name, count]) => (
          <div key={name} className="rounded border px-4 py-2">{name}: <b>{count}</b></div>
        ))}
      </div>

      {/* A plain GET form: the filters live in the URL, with no client-side state. */}
      <form className="mb-4 flex flex-wrap gap-2">
        <select name="stage" defaultValue={stage ?? ""} key={`s-${stage}`} className="rounded border p-2">
          <option value="">All stages</option>
          {[...FLOW, "ON_HOLD"].map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
        <select name="risk" defaultValue={risk ?? ""} key={`r-${risk}`} className="rounded border p-2">
          <option value="">Any risk</option>
          <option value="LATE">Late</option>
          <option value="AT_RISK">At risk</option>
        </select>
        <button className="rounded bg-black px-4 text-white">Filter</button>
        <a href="/" className="p-2 underline">Clear</a>
      </form>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b">
              {["Reference", "Customer", "Service", "Stage", "Received", "Due", "Status"].map((h) => (
                <th key={h} className="p-2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((o) => (
              <tr key={o.reference} className="border-b">
                <td className="p-2"><a className="underline" href={`/orders/${o.reference}`}>{o.reference}</a></td>
                <td className="p-2">{o.customerName}</td>
                <td className="p-2">{label(o.service)}</td>
                <td className="p-2">{label(o.stage)}</td>
                <td className="p-2">{o.receivedDate}</td>
                <td className="p-2">{o.due}</td>
                <td className="p-2">
                  {badge[o.risk] && <span className={`rounded px-2 py-1 ${badge[o.risk]}`}>{label(o.risk)}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {shown.length === 0 && <p className="p-2">No orders match these filters.</p>}
    </main>
  );
}
