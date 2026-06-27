import React, { useState, useRef, useEffect } from "react";
import ReactMarkdown from "react-markdown";

export default function ChatView({ material, onAsk, asking }) {
  const [input, setInput] = useState("");
  const history = material.chatHistory || [];
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history.length]);

  const submit = (e) => {
    e.preventDefault();
    if (!input.trim() || asking) return;
    onAsk(input.trim());
    setInput("");
  };

  return (
    <div className="max-w-2xl mx-auto py-8 px-4 flex flex-col h-[calc(100vh-110px)]">
      <div className="flex-1 overflow-y-auto space-y-4 pb-4">
        {history.length === 0 && (
          <div className="text-center py-16">
            <p className="font-display text-xl text-ink/70 mb-1">Ask anything about "{material.title}"</p>
            <p className="text-sm text-ink/40">
              Stuck on a concept? Want it explained differently? Ask away.
            </p>
          </div>
        )}
        {history.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] rounded-lg px-4 py-2.5 text-sm leading-relaxed ${
                m.role === "user"
                  ? "bg-ink text-parchment"
                  : "bg-white shadow-stack text-ink notes-content"
              }`}
            >
              {m.role === "user" ? m.content : <ReactMarkdown>{m.content}</ReactMarkdown>}
            </div>
          </div>
        ))}
        {asking && (
          <div className="flex justify-start">
            <div className="bg-white shadow-stack rounded-lg px-4 py-2.5 text-sm text-ink/40 italic">
              thinking…
            </div>
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form onSubmit={submit} className="flex gap-2 pt-2 border-t border-ink/10">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask a question about this material…"
          className="flex-1 border border-ink/15 rounded-md px-4 py-2.5 text-sm focus:outline-none focus:border-amber"
        />
        <button
          type="submit"
          disabled={asking || !input.trim()}
          className="bg-amber hover:bg-amber-dark text-white font-semibold px-5 py-2.5 rounded-md text-sm disabled:opacity-50"
        >
          Ask
        </button>
      </form>
    </div>
  );
}
