'use client';

import { useState } from 'react';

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
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>✉</div>
        <h3 style={{ fontSize: '1.5rem', color: 'var(--success)', marginBottom: '8px' }}>Inquiry Received!</h3>
        <p style={{ color: 'var(--text-muted)' }}>
          Thank you for reaching out to us. Your contact form submission has been saved, and our representative will get back to you shortly.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <h3 style={{ fontSize: '1.5rem', color: 'var(--text)', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
        Send Us a Message
      </h3>

      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', borderRadius: 'var(--radius-sm)', fontSize: '0.9rem' }}>
          {error}
        </div>
      )}

      <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label">Your Name *</label>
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

        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label">Email Address *</label>
          <input
            type="email"
            name="email"
            required
            className="form-input"
            value={formData.email}
            onChange={handleInputChange}
            placeholder="john@example.com"
          />
        </div>
      </div>

      <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label">Phone Number *</label>
          <input
            type="tel"
            name="phone"
            required
            className="form-input"
            value={formData.phone}
            onChange={handleInputChange}
            placeholder="+1 (555) 019-2834"
          />
        </div>

        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label">Company Name</label>
          <input
            type="text"
            name="company"
            className="form-input"
            value={formData.company}
            onChange={handleInputChange}
            placeholder="ACME Corp"
          />
        </div>
      </div>

      <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label">Subject *</label>
          <input
            type="text"
            name="subject"
            required
            className="form-input"
            value={formData.subject}
            onChange={handleInputChange}
            placeholder="Inquiry Topic"
          />
        </div>

        <div className="form-group" style={{ margin: 0 }}>
          <label className="form-label">Inquiry Type *</label>
          <select
            name="inquiryType"
            className="form-select"
            value={formData.inquiryType}
            onChange={handleInputChange}
          >
            <option value="GENERAL">General Inquiry</option>
            <option value="SALES">Sales / Quotes</option>
            <option value="SUPPORT">Technical Support</option>
            <option value="CAREER">Careers / Job Openings</option>
            <option value="PARTNERSHIP">Partnership / Alliance</option>
          </select>
        </div>
      </div>

      <div className="form-group" style={{ margin: 0 }}>
        <label className="form-label">Your Message *</label>
        <textarea
          name="message"
          required
          className="form-textarea"
          value={formData.message}
          onChange={handleInputChange}
          placeholder="Please details your inquiry guidelines, specifications, or product questions here..."
        />
      </div>

      <button type="submit" disabled={loading} className="btn btn-primary" style={{ width: '100%' }}>
        {loading ? 'Sending Message...' : 'Send Inquiry Message'}
      </button>
    </form>
  );
}
