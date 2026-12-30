"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X, Send, Sparkles } from "lucide-react";
import { apiRequest } from "@/lib/api";

const QUICK_PROMPTS = [
  "Under 30,000 BDT in Dhaka",
  "How do payments & refunds work?",
  "Explain listing conditions",
];

export default function BechedawAssistant({ open, onClose }) {
  const [message, setMessage] = useState("");
  const [budgetBDT, setBudgetBDT] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      text: "হ্যালো! কী খুঁজছেন, বাজেট কত, বা পেমেন্ট/কন্ডিশন নিয়ে কোনো প্রশ্ন আছে? আমি Bechedaw থেকে আসল লিস্টিং ও তথ্য খুঁজে দেবো।",
      recommendations: [],
    },
  ]);

  const bottomRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [open, messages, loading]);

  if (!open) return null;

  async function sendQuery(rawText) {
    const text = String(rawText || "").trim();
    if (!text || loading) return;

    const historyPayload = messages
      .slice(-6)
      .filter((m) => !m.requireLogin && m.text)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, { role: "user", text }]);
    setMessage("");
    setLoading(true);

    try {
      const res = await apiRequest("/ai/assistant", {
        method: "POST",
        body: {
          message: text,
          budgetBDT: budgetBDT ? Number(budgetBDT) : undefined,
          history: historyPayload,
        },
      });

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: res?.reply || "সুপারিশ তৈরি করা হয়েছে।",
          recommendations: Array.isArray(res?.recommendations)
            ? res.recommendations
            : [],
        },
      ]);
    } catch (err) {
      const isUnauthorized =
        err?.status === 401 ||
        /unauthorized|login|sign in/i.test(err?.message || "");
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: isUnauthorized
            ? "AI Desk ব্যবহার করতে আগে সাইন-ইন / লগইন করুন।"
            : err?.message || "AI assistant এখন সাড়া দিচ্ছে না। একটু পর চেষ্টা করুন।",
          recommendations: [],
          requireLogin: isUnauthorized,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function handleAsk(e) {
    e.preventDefault();
    await sendQuery(message);
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/40 backdrop-blur-[1px]">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Bechedaw AI Assistant
            </h2>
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
                  {m.recommendations.map((item) => {
                    const hrefId = item._id || item.id || item.slug;
                    return (
                      <Link
                        key={hrefId}
                        href={`/listings/${hrefId}`}
                        onClick={onClose}
                        className="block rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-900 hover:border-emerald-500"
                      >
                        <div className="font-semibold">
                          {item.title} — ৳{Number(item.price || 0).toLocaleString()}
                        </div>
                        <div className="mt-0.5 text-[11px] text-slate-500">
                          {[
                            item.condition,
                            item.location,
                            item.category?.name,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </div>
                      </Link>
                    );
                  })}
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

        <form
          onSubmit={handleAsk}
          className="space-y-2 border-t border-slate-200 p-3"
        >
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                disabled={loading}
                onClick={() => sendQuery(qp)}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:border-emerald-500 hover:text-emerald-700 disabled:opacity-50"
              >
                {qp}
              </button>
            ))}
          </div>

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