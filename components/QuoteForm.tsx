"use client";
import { useState } from "react";

export default function QuoteForm({ title }: { title: string }) {
  const [status, setStatus] = useState("");
  async function send(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("Sending…");
    const body = JSON.stringify(Object.fromEntries(new FormData(form)));
    const res = await fetch("/api/quote", { method: "POST", body }).catch(() => null);
    if (res?.ok) { form.reset(); setStatus("Request sent. We will contact you."); }
    else setStatus("Your request was not sent. Please try again.");
  }
  return (<main className="wrap mx-auto max-w-3xl pb-28 pt-36">
    <h1 className="h2 mb-10">{title}</h1>
    <form onSubmit={send} className="space-y-4">
      <input className="field" name="name" placeholder="Name" required />
      <input className="field" name="phone" type="tel" placeholder="Phone" required />
      <input className="field" name="city" placeholder="City" required />
      <textarea className="field" name="notes" placeholder="Windows, rooms or questions" rows={3} />
      <button className="solid px-8 py-4">Send request</button><p role="status">{status}</p>
    </form>
  </main>);
}
