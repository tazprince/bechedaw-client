"use client";

import { useState } from "react";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import Navbar from "@/components/Navbar";
import BechedawAssistant from "@/components/BechedawAssistant";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setSent(true);
    setName("");
    setEmail("");
    setMessage("");
  }

  return (
    <div className="min-h-screen bg-[#f6f2ea]/40">
      <Navbar onOpenAssistant={() => setAssistantOpen(true)} />

      <main className="mx-auto grid max-w-5xl gap-8 px-4 py-12 lg:grid-cols-12">
        <div className="space-y-4 rounded-[32px] border border-[#13221c] bg-[#13221c] p-8 text-[#fffdf9] lg:col-span-5">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#d49b27]">
            Dispatch Desk
          </p>
          <h1 className="text-3xl font-black">Get in touch</h1>
          <p className="text-xs leading-relaxed text-[#f6f2ea]/75">
            Questions about seller approval, refunds, or listing moderation? Send a note.
          </p>
          <div className="space-y-3 pt-4 text-xs">
            <div className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 text-[#d49b27]" />
              <span>support@bechedaw.com</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 text-[#d49b27]" />
              <span>+880 1700-000000</span>
            </div>
            <div className="flex items-center gap-2.5">
              <MapPin className="h-4 w-4 text-[#d49b27]" />
              <span>Dhaka, Bangladesh</span>
            </div>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-[32px] border border-[#e3dacb] bg-[#fffdf9] p-8 lg:col-span-7"
        >
          <h2 className="text-xl font-black">Send a Message</h2>

          {sent ? (
            <div className="rounded-2xl border border-[#d49b27] bg-[#f6f2ea] px-4 py-3 text-xs font-bold">
              Message received. Our moderation team will follow up shortly.
            </div>
          ) : null}

          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
            className="w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm outline-none focus:border-[#13221c]"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm outline-none focus:border-[#13221c]"
          />
          <textarea
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="How can we help?"
            className="w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm outline-none focus:border-[#13221c]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[#b84a27] px-6 py-3 text-xs font-bold uppercase tracking-wider text-[#fffdf9] transition hover:bg-[#9c3c1e]"
          >
            <Send className="h-3.5 w-3.5" />
            Send Message
          </button>
        </form>
      </main>

      <BechedawAssistant
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
      />
    </div>
  );
}