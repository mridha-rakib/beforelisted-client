"use client";

import { useState } from "react";

export default function ShareNotesDialog({ onCancel, onShare, busy, error }: {
  onCancel: () => void;
  onShare: (notes: string, eventId: string) => Promise<boolean>;
  busy: boolean;
  error: string | null;
}) {
  const [notes, setNotes] = useState("");
  const [eventId] = useState(() => crypto.randomUUID());
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4" onKeyDown={(e) => { if (e.key === "Escape" && !busy) onCancel(); }}>
      <div role="dialog" aria-modal="true" aria-labelledby="share-notes-title" className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="share-notes-title" className="mb-4 text-xl font-semibold text-gray-900">Share Notes About the Renter</h2>
        <p id="share-notes-instructions" className="text-sm text-gray-600">Share details with agents such as when the renter can view and anything else the agent should know prior to matching. Don’t include personal details about the renter or their household, such as children, income source, age, or nationality.</p>
        <textarea autoFocus aria-label="Notes about the renter" aria-describedby="share-notes-instructions share-notes-count" maxLength={350} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="e.g. Clients care most about light. They have a big dog, a Saint Bernard, about 80 lbs. Can view units mostly on weekends, 10am to 5pm." className="mt-4 min-h-32 w-full rounded-lg border border-gray-300 p-3 text-sm" />
        <p id="share-notes-count" className="mt-1 text-right text-xs text-gray-500">{notes.length} / 350</p>
        {error && <p role="alert" className="mt-2 text-sm text-red-600">{error}</p>}
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" disabled={busy} onClick={onCancel} className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50">Cancel</button>
          <button type="button" disabled={busy || notes.length > 350} onClick={() => { void onShare(notes, eventId); }} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50">Share</button>
        </div>
      </div>
    </div>
  );
}
