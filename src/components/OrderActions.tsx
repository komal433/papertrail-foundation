"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Action } from "../lib/transitions";

export default function OrderActions({ reference, stage }: { reference: string; stage: string }) {
  const router = useRouter();
  const [actor, setActor] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // The server enforces every rule; these buttons only send the request.
  async function send(action: Action) {
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`/api/orders/${reference}/actions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, actor, reason, expectedStage: stage }),
      });
      if (!res.ok) setError((await res.json()).error);
      else setReason("");
      router.refresh(); // re-reads the order and its history
    } catch {
      setError("Could not reach the server.");
    } finally {
      setBusy(false);
    }
  }

  if (stage === "DELIVERED") return <p>This order is delivered. No further actions.</p>;

  const button = "rounded bg-black px-4 py-2 text-white disabled:opacity-50";
  const input = "rounded border p-2";
  return (
    <div className="flex flex-col items-start gap-2">
      <input className={input} placeholder="Your name" value={actor} onChange={(e) => setActor(e.target.value)} />
      {stage === "ON_HOLD" ? (
        <button className={button} disabled={busy} onClick={() => send("RESUME")}>Resume</button>
      ) : (
        <>
          <button className={button} disabled={busy} onClick={() => send("ADVANCE")}>Move to next stage</button>
          <input className={input} placeholder="Hold reason" value={reason} onChange={(e) => setReason(e.target.value)} />
          <button className={button} disabled={busy} onClick={() => send("HOLD")}>Put on hold</button>
        </>
      )}
      {error && <p role="alert" className="text-red-700">{error}</p>}
    </div>
  );
}
