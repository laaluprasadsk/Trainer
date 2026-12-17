"use client";
import { FormEvent, useState } from "react";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { Notice, request } from "@/components/ui/marketplace";
export default function Page() {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await request<{ message: string }>(
        "/api/contact",
        "POST",
        Object.fromEntries(new FormData(e.currentTarget)),
      );
      setMessage(r.message);
      setError("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to send.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <Navbar />
      <main className="mx-auto grid max-w-7xl gap-12 px-4 pb-24 pt-14 sm:px-8 sm:pt-20 lg:grid-cols-[1fr_minmax(0,520px)]">
        <div>
          <h1 className="text-[clamp(3rem,8vw,6rem)]">Talk to a human.</h1>
          <p className="mt-6 max-w-md text-lg leading-relaxed text-steel">
            Booking problem, payment question or want to coach with us? Send a
            message and we&apos;ll reply within two business days.
          </p>
          <p className="mt-6 max-w-md text-sm text-steel">
            Writing about a session? Add your booking ID so we can find it
            fast.
          </p>
          {process.env.NEXT_PUBLIC_SUPPORT_EMAIL && (
            <a
              className="mt-8 inline-flex rounded-xl bg-white px-5 py-3 text-sm font-semibold ring-1 ring-rubber/10 hover:ring-rubber/40"
              href={`mailto:${process.env.NEXT_PUBLIC_SUPPORT_EMAIL}`}
            >
              {process.env.NEXT_PUBLIC_SUPPORT_EMAIL}
            </a>
          )}
        </div>
        <form onSubmit={submit} className="panel space-y-5 self-start p-7">
          <Notice error={error} message={message} />
          <label className="field">
            Your email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <label className="field">
            How can we help?
            <textarea name="message" required maxLength={2000} rows={6} />
          </label>
          <button disabled={busy} className="button w-full">
            {busy ? "Sending…" : "Send message"}
          </button>
        </form>
      </main>
      <Footer />
    </>
  );
}
