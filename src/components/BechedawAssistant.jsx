"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X, Send, Sparkles } from "lucide-react";
import { apiRequest } from "@/lib/api";

export default function BechedawAssistant({ open, onClose }) {
  const [message, setMessage] = useState("");
  const [budgetBDT, setBudgetBDT] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "হ্যালো! কী খুঁজছেন বা আপনার বাজেট কত? আমি Bechedaw থেকে সেরা লিস্টিং খুঁজে দেবো।",
      recommendations: [],
    },
  ]);

  const bottomRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [open, messages, loading]);

  if (!open) return null;

  async function handleAsk(e) {
    e.preventDefault();
    const text = message.trim();
    if (!text) return;

    setMessages((prev) => [...prev, { role: "user", text }]);
    setMessage("");
    setLoading(true);

    try {
      const res = await apiRequest("/ai/assistant", {
        method: "POST",
        body: {
          message: text,
          budgetBDT: budgetBDT ? Number(budgetBDT) : undefined,
        },
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res?.reply || "সুপারিশ তৈরি করা হয়েছে।",
          recommendations: res?.recommendations || [],
        },
      ]);
    } catch (err) {
      const isUnauthorized =
        err?.status === 401 || /unauthorized|login|sign in/i.test(err?.message || "");
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: isUnauthorized
            ? "AI Desk ব্যবহার করতে আগে সাইন-ইন / লগইন করুন।"
            : err.message || "AI assistant এখন সাড়া দিচ্ছে না।",
          recommendations: [],
          requireLogin: isUnauthorized,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">Bechedaw AI Assistant</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`rounded-2xl px-3.5 py-2.5 text-sm ${
                m.role === "user"
                  ? "ml-8 bg-slate-900 text-white"
                  : "mr-4 bg-slate-100 text-slate-800"
              }`}
            >
              <p className="whitespace-pre-line break-words">{m.text}</p>
              {m.requireLogin ? (
                <Link
                  href="/login"
                  onClick={onClose}
                  className="mt-2 inline-block rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Go to Login
                </Link>
              ) : null}
              {m.recommendations?.length ? (
                <div className="mt-2.5 space-y-1.5">
                  {m.recommendations.map((item) => (
                    <Link
                      key={item._id || item.id}
                      href={`/listings/${item._id || item.id}`}
                      onClick={onClose}
                      className="block rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-900 hover:border-emerald-500"
                    >
                      {item.title} — ৳{Number(item.price || 0).toLocaleString()}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          ))}
          {loading ? (
            <div className="mr-4 rounded-2xl bg-slate-100 px-3.5 py-2.5 text-xs text-slate-500">
              Thinking...
            </div>
          ) : null}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleAsk} className="space-y-2 border-t border-slate-200 p-3">
          <input
            type="number"
            value={budgetBDT}
            onChange={(e) => setBudgetBDT(e.target.value)}
            placeholder="Optional budget in BDT (e.g. 25000)"
            className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs outline-none focus:border-emerald-600"
          />
          <div className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask for a laptop, cycle, phone..."
              className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-emerald-600"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-3.5 text-white hover:bg-emerald-700 disabled:opacity-60"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}