"use client";
import { useState } from "react";
import { STEPS, type customerView } from "../../lib/customerStatus";

export default function TrackPage() {
  const [reference, setReference] = useState("");
  const [email, setEmail] = useState("");
  const [result, setResult] = useState<ReturnType<typeof customerView> | null>(null);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/track", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reference, email }),
      });
      const data = await res.json();
      if (res.ok) setResult(data);
      else setError(data.error);
    } catch {
      setError("Something went wrong. Please try again.");
    }
  }

  return (
    <main className="mx-auto max-w-md">
      <h1 className="mb-4 text-2xl font-bold">Track your order</h1>
      <form onSubmit={submit} className="flex flex-col gap-2">
        <input className="rounded border p-2" placeholder="Order reference (PT-1001)" required
          value={reference} onChange={(e) => setReference(e.target.value)} />
        <input className="rounded border p-2" placeholder="Email address" type="email" required
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <button className="rounded bg-black p-2 text-white">Check status</button>
      </form>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {result && (
        <section className="mt-6">
          <h2 className="font-bold">{result.service}, {result.reference}</h2>
          <p className="my-2">{result.message}</p>
          <ol>
            {STEPS.map((name, i) => (
              <li key={name} className={i <= result.step ? "font-bold" : "text-gray-400"}>
                {i <= result.step ? "✓" : "○"} {name}
              </li>
            ))}
          </ol>
        </section>
      )}
    </main>
  );
}
