import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Check, Loader2 } from "lucide-react";

const inputClass =
  "w-full border-4 border-black bg-white px-3 py-2.5 text-sm font-medium text-black placeholder:text-black/35 focus:outline-none focus:bg-yellow-50";

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const response = await base44.functions.invoke("sendContactMessage", form);
      if (response.data?.ok) {
        setStatus("sent");
        setForm({ name: "", email: "", message: "" });
      } else {
        setStatus("error");
        setError(response.data?.error || "Zprávu se nepodařilo odeslat.");
      }
    } catch (err) {
      setStatus("error");
      setError(err?.response?.data?.error || "Zprávu se nepodařilo odeslat.");
    }
  };

  if (status === "sent") {
    return (
      <div className="border-4 border-black bg-yellow-400 p-6 shadow-[4px_4px_0_0_rgba(0,0,0,1)]">
        <p className="flex items-center gap-2 font-black uppercase text-sm">
          <Check className="w-5 h-5" /> Zpráva odeslána
        </p>
        <p className="mt-2 text-sm font-medium text-black/75">Díky. Ozveme se na e-mail, který jsi uvedl.</p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 border-4 border-black bg-white p-5 sm:p-7 shadow-[4px_4px_0_0_rgba(0,0,0,1)]"
    >
      <div>
        <label htmlFor="contact-name" className="mb-1 block font-black uppercase text-[11px] tracking-wide">
          Jméno
        </label>
        <input id="contact-name" required maxLength={120} value={form.name} onChange={update("name")} className={inputClass} placeholder="Jan Novák" />
      </div>
      <div>
        <label htmlFor="contact-email" className="mb-1 block font-black uppercase text-[11px] tracking-wide">
          E-mail
        </label>
        <input id="contact-email" type="email" required maxLength={200} value={form.email} onChange={update("email")} className={inputClass} placeholder="jan@example.cz" />
      </div>
      <div>
        <label htmlFor="contact-message" className="mb-1 block font-black uppercase text-[11px] tracking-wide">
          Zpráva
        </label>
        <textarea id="contact-message" required rows={5} maxLength={2000} value={form.message} onChange={update("message")} className={inputClass} placeholder="Co potřebuješ řešit?" />
      </div>

      {error && (
        <p className="border-4 border-black bg-red-200 px-3 py-2 text-sm font-bold text-black">{error}</p>
      )}

      <button
        type="submit"
        disabled={status === "sending"}
        className="inline-flex items-center justify-center gap-2 border-4 border-black bg-black px-6 py-3 font-black uppercase text-sm text-white shadow-[4px_4px_0_0_rgba(0,0,0,1)] hover:bg-yellow-400 hover:text-black disabled:opacity-60"
      >
        {status === "sending" ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Odesílám
          </>
        ) : (
          "Odeslat zprávu"
        )}
      </button>
    </form>
  );
}