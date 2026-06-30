'use client';

import { useState } from 'react';
import { Loader2, Send, CheckCircle2 } from 'lucide-react';

export default function ContactForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    subject: '',
    message: '',
    inquiryType: 'GENERAL',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/contact/inquire', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Failed to submit inquiry');
      }

      setSuccess(true);
    } catch (err: unknown) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unexpected error occurred during submission.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="rounded-2xl border border-[color-mix(in_srgb,var(--pub-primary)_18%,transparent)] bg-[var(--pub-surface)]/80 p-8 text-center shadow-2xl backdrop-blur">
        <CheckCircle2 className="mx-auto mb-4 h-12 w-12 text-[var(--pub-primary)]" />
        <h3 className="text-2xl font-black text-[var(--pub-text)]">Inquiry Received</h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)]">
          Thank you for reaching out. Your inquiry has been saved and our representative will get back to you shortly.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-[color-mix(in_srgb,var(--pub-primary)_16%,transparent)] bg-[var(--pub-surface)]/78 p-5 shadow-2xl backdrop-blur sm:p-7">
      <div className="mb-6">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--pub-primary)]">Contact Form</p>
        <h3 className="mt-2 text-2xl font-black tracking-tight text-[var(--pub-text)]">Send Us a Message</h3>
      </div>

      {error && (
        <div className="mb-5 rounded-lg border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-300">
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your Name *">
          <input name="name" required className="public-field" value={formData.name} onChange={handleInputChange} placeholder="John Doe" />
        </Field>
        <Field label="Email Address *">
          <input type="email" name="email" required className="public-field" value={formData.email} onChange={handleInputChange} placeholder="john@example.com" />
        </Field>
        <Field label="Phone Number *">
          <input type="tel" name="phone" required className="public-field" value={formData.phone} onChange={handleInputChange} placeholder="+1 (555) 019-2834" />
        </Field>
        <Field label="Company Name">
          <input name="company" className="public-field" value={formData.company} onChange={handleInputChange} placeholder="ACME Corp" />
        </Field>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-[1.2fr_0.8fr]">
        <Field label="Subject *">
          <input name="subject" required className="public-field" value={formData.subject} onChange={handleInputChange} placeholder="Inquiry topic" />
        </Field>
        <Field label="Inquiry Type *">
          <select name="inquiryType" className="public-field" value={formData.inquiryType} onChange={handleInputChange}>
            <option value="GENERAL">General Inquiry</option>
            <option value="SALES">Sales / Quotes</option>
            <option value="SUPPORT">Technical Support</option>
            <option value="CAREER">Careers / Job Openings</option>
            <option value="PARTNERSHIP">Partnership / Alliance</option>
          </select>
        </Field>
      </div>

      <div className="mt-4">
        <Field label="Your Message *">
          <textarea name="message" required className="public-field min-h-36 resize-y" value={formData.message} onChange={handleInputChange} placeholder="Tell us what you need, including specifications, timelines, or product questions..." />
        </Field>
      </div>

      <button type="submit" disabled={loading} className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--pub-primary)] px-5 py-3 text-sm font-black text-white shadow-lg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {loading ? 'Sending Message...' : 'Send Inquiry Message'}
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-black uppercase tracking-[0.12em] text-[color-mix(in_srgb,var(--pub-text)_72%,transparent)]">
        {label}
      </span>
      {children}
    </label>
  );
}
