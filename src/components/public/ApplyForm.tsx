'use client';

import { useState } from 'react';
import { CheckCircle2, FileUp, Loader2, Send } from 'lucide-react';

interface ApplyFormProps {
  jobId: string;
}

export default function ApplyForm({ jobId }: ApplyFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    coverLetter: '',
  });

  const [cvFile, setCvFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setCvFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!cvFile) {
      setError('Please select and upload your CV / Resume.');
      return;
    }

    setLoading(true);

    try {
      const uploadData = new FormData();
      uploadData.append('file', cvFile);

      const uploadRes = await fetch('/api/media', {
        method: 'POST',
        body: uploadData,
      });

      if (!uploadRes.ok) {
        const errJson = await uploadRes.json();
        throw new Error(errJson.error || 'Failed to upload CV file');
      }

      const uploadResult = await uploadRes.json();
      const cvUrl = uploadResult.filepath;

      const applyRes = await fetch('/api/careers/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobOpeningId: jobId,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          cvUrl,
          coverLetter: formData.coverLetter,
        }),
      });

      if (!applyRes.ok) {
        const errJson = await applyRes.json();
        throw new Error(errJson.error || 'Failed to submit application');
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
        <h3 className="text-2xl font-black text-[var(--pub-text)]">Application Submitted</h3>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)]">
          Thank you for applying. Our talent acquisition team will review your CV and contact you if your profile aligns.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="rounded-2xl border border-[color-mix(in_srgb,var(--pub-primary)_16%,transparent)] bg-[var(--pub-surface)]/78 p-5 shadow-2xl backdrop-blur sm:p-7">
      <div className="mb-6">
        <p className="text-xs font-black uppercase tracking-[0.18em] text-[var(--pub-primary)]">Career Application</p>
        <h3 className="mt-2 text-2xl font-black tracking-tight text-[var(--pub-text)]">Apply For This Position</h3>
      </div>

      {error && (
        <div className="mb-5 rounded-lg border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm font-semibold text-rose-300">
          {error}
        </div>
      )}

      <div className="space-y-4">
        <Field label="Full Name *">
          <input name="name" required className="public-field" value={formData.name} onChange={handleInputChange} placeholder="John Doe" />
        </Field>
        <Field label="Email Address *">
          <input type="email" name="email" required className="public-field" value={formData.email} onChange={handleInputChange} placeholder="johndoe@example.com" />
        </Field>
        <Field label="Phone Number *">
          <input type="tel" name="phone" required className="public-field" value={formData.phone} onChange={handleInputChange} placeholder="+1 (234) 567-890" />
        </Field>
        <Field label="CV / Resume *">
          <div className="relative">
            <input type="file" accept=".pdf,.doc,.docx" required className="public-field file:mr-4 file:rounded-md file:border-0 file:bg-[var(--pub-primary)] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white" onChange={handleFileChange} />
            <FileUp className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--pub-primary)]" />
          </div>
        </Field>
        <Field label="Cover Message">
          <textarea name="coverLetter" className="public-field min-h-32 resize-y" value={formData.coverLetter} onChange={handleInputChange} placeholder="Briefly introduce yourself and outline why you are suitable for this opening..." />
        </Field>
      </div>

      <button type="submit" disabled={loading} className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[var(--pub-primary)] px-5 py-3 text-sm font-black text-white shadow-lg transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {loading ? 'Submitting Application...' : 'Submit Application'}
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
