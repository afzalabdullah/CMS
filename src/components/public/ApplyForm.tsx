'use client';

import { useState } from 'react';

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
      // 1. Upload CV file to media library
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

      // 2. Submit career application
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
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred during submission.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 24px', background: 'var(--surface)', border: '1px solid var(--surface-border)', borderRadius: 'var(--radius-md)' }}>
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🎉</div>
        <h3 style={{ fontSize: '1.5rem', color: 'var(--success)', marginBottom: '8px' }}>Application Submitted!</h3>
        <p style={{ color: 'var(--text-muted)' }}>
          Thank you for applying. Our talent acquisition team will review your CV and contact you shortly if your profile aligns.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <h3 style={{ fontSize: '1.25rem', color: 'var(--text)', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
        Apply For This Position
      </h3>

      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}

      <div className="form-group">
        <label className="form-label">Full Name *</label>
        <input
          type="text"
          name="name"
          required
          className="form-input"
          value={formData.name}
          onChange={handleInputChange}
          placeholder="John Doe"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Email Address *</label>
        <input
          type="email"
          name="email"
          required
          className="form-input"
          value={formData.email}
          onChange={handleInputChange}
          placeholder="johndoe@example.com"
        />
      </div>

      <div className="form-group">
        <label className="form-label">Phone Number *</label>
        <input
          type="tel"
          name="phone"
          required
          className="form-input"
          value={formData.phone}
          onChange={handleInputChange}
          placeholder="+1 (234) 567-890"
        />
      </div>

      <div className="form-group">
        <label className="form-label">CV / Resume (PDF, DOCX up to 10MB) *</label>
        <input
          type="file"
          accept=".pdf,.doc,.docx"
          required
          className="form-input"
          style={{ padding: '8px 16px' }}
          onChange={handleFileChange}
        />
      </div>

      <div className="form-group">
        <label className="form-label">Cover Message</label>
        <textarea
          name="coverLetter"
          className="form-textarea"
          value={formData.coverLetter}
          onChange={handleInputChange}
          placeholder="Briefly introduce yourself and outline why you are suitable for this opening..."
        />
      </div>

      <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%' }}>
        {loading ? 'Submitting Application...' : 'Submit Application Now'}
      </button>
    </form>
  );
}
