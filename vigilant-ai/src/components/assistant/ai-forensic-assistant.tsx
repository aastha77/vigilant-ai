"use client";

import { useState } from "react";

const cannedAnswers: Record<string, string> = {
  "what does exif mismatch mean":
    "An EXIF mismatch means metadata fields (camera model, software, timestamps, or edit history) conflict with expected capture patterns, suggesting post-processing or synthetic generation.",
};

export function AiForensicAssistant() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<string[]>([
    "[ASSISTANT] Ask about forensic terms like EXIF mismatch.",
  ]);

  const submitQuery = () => {
    if (!query.trim()) return;
    const normalized = query.trim().toLowerCase();
    const answer =
      cannedAnswers[normalized] ??
      "Forensic note: this assistant currently supports EXIF mismatch guidance. Expandable with additional threat definitions.";

    setMessages((prev) => [...prev, `[USER] ${query.trim()}`, `[ASSISTANT] ${answer}`]);
    setQuery("");
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="neon-btn fixed bottom-5 right-5 z-40 rounded-full border border-cyan-300/40 bg-black/70 px-4 py-2 text-xs text-cyan-100"
      >
        AI Forensic Assistant
      </button>

      {open && (
        <section className="glass-panel fixed bottom-20 right-5 z-40 w-[340px] rounded-xl border border-cyan-300/25 p-3">
          <p className="text-xs uppercase tracking-wide text-cyan-300/90">Forensic Terminal</p>
          <div className="mt-2 h-44 overflow-y-auto rounded border border-cyan-300/20 bg-black/60 p-2 font-mono text-xs text-cyan-100">
            {messages.map((message, index) => (
              <p key={`${message}-${index}`} className="mb-1">
                {message}
              </p>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  submitQuery();
                }
              }}
              placeholder="What does EXIF mismatch mean?"
              className="w-full rounded border border-cyan-300/25 bg-black/40 px-2 py-1 text-xs text-cyan-100 outline-none placeholder:text-slate-400"
            />
            <button
              type="button"
              onClick={submitQuery}
              className="neon-btn rounded border border-cyan-300/30 bg-cyan-300/10 px-2 text-xs text-cyan-100"
            >
              Send
            </button>
          </div>
        </section>
      )}
    </>
  );
}
