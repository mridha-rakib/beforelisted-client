"use client";

import { useEffect, useRef, useState } from "react";

import { API_BASE_URL, apiFetch } from "@/lib/apiClient";

export default function MarketingUnsubscribePage() {
  const [status, setStatus] = useState<"loading" | "ready" | "sending" | "success" | "error">("loading");
  const started = useRef(false);
  const tokenRef = useRef<string | null>(null);
  const sending = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = new URLSearchParams(window.location.hash.slice(1)).get("token");
    window.history.replaceState(null, "", window.location.pathname);
    if (!token || !API_BASE_URL) {
      queueMicrotask(() => setStatus("error"));
      return;
    }

    tokenRef.current = token;
    queueMicrotask(() => setStatus("ready"));
  }, []);

  const confirmUnsubscribe = () => {
    if (!tokenRef.current || sending.current) return;
    sending.current = true;
    setStatus("sending");
    apiFetch(`${API_BASE_URL}/renter/marketing/unsubscribe`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token: tokenRef.current }),
      credentials: "omit",
      referrerPolicy: "no-referrer",
    }).then((response) => setStatus(response.ok ? "success" : "error"))
      .catch(() => setStatus("error"));
  };

  return (
    <main className="mx-auto max-w-xl px-6 py-16">
      {status === "loading" ? <p>Processing your request...</p> : null}
      {status === "ready" || status === "sending" ? (
        <>
          <h1 className="text-2xl font-semibold">Unsubscribe from marketing emails</h1>
          <button type="button" onClick={confirmUnsubscribe} disabled={status === "sending"} className="mt-4 rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50">
            {status === "sending" ? "Processing..." : "Confirm unsubscribe"}
          </button>
        </>
      ) : null}
      {status === "success" ? (
        <>
          <h1 className="text-2xl font-semibold">You&apos;ve been unsubscribed</h1>
          <p className="mt-4">You will no longer receive marketing emails from BeforeListed. You&apos;ll still receive emails about your account and any requests or matches you have.</p>
        </>
      ) : null}
      {status === "error" ? <p role="alert">This unsubscribe link could not be processed.</p> : null}
    </main>
  );
}
