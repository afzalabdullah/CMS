'use client';

import { useState, useEffect } from 'react';

interface Inquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string | null;
  subject: string;
  message: string;
  inquiryType: 'GENERAL' | 'SALES' | 'SUPPORT' | 'CAREER' | 'PARTNERSHIP';
  status: 'NEW' | 'IN_PROGRESS' | 'RESPONDED' | 'CLOSED';
  createdAt: string;
}

export default function InquiriesAdminPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal inspection states
  const [activeInquiry, setActiveInquiry] = useState<Inquiry | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<string | null>(null);

  useEffect(() => {
    fetchInquiries();
  }, []);

  const fetchInquiries = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/contact/inquiries');
      if (!res.ok) throw new Error('Failed to load contact inquiries');
      const data = await res.json();
      setInquiries(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    setUpdatingStatusId(id);
    try {
      const res = await fetch('/api/contact/inquiries', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });

      if (!res.ok) throw new Error('Failed to update status');
      
      // Update local state
      setInquiries(
        inquiries.map((inq) => (inq.id === id ? { ...inq, status: newStatus as any } : inq))
      );
      if (activeInquiry && activeInquiry.id === id) {
        setActiveInquiry({ ...activeInquiry, status: newStatus as any });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setUpdatingStatusId(null);
    }
  };

  return (
    <>
      <style jsx>{`
        .header {
          margin-bottom: 32px;
        }

        .title {
          font-size: 1.75rem;
          color: var(--text);
        }

        .card {
          background: var(--surface);
          border: 1px solid var(--surface-border);
          border-radius: var(--radius-md);
          padding: 32px;
        }

        .table {
          width: 100%;
          border-collapse: collapse;
        }

        .table th, .table td {
          padding: 16px 20px;
          text-align: left;
          border-bottom: 1px solid var(--border);
        }

        .table th {
          background: var(--background-alt);
          color: var(--text);
          font-weight: 600;
        }

        .table td {
          color: var(--text-muted);
        }

        .table tr:hover {
          background: rgba(255, 255, 255, 0.02);
          cursor: pointer;
        }

        .editor-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.8);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 32px;
        }

        .modal-body {
          width: 100%;
          max-width: 600px;
          background: var(--surface);
          border: 1px solid var(--surface-border);
          border-radius: var(--radius-lg);
          padding: 40px;
        }

        .detail-row {
          margin-bottom: 16px;
        }

        .detail-label {
          font-size: 0.8rem;
          color: var(--text-dim);
          text-transform: uppercase;
          font-weight: 600;
          margin-bottom: 4px;
        }

        .detail-val {
          color: var(--text);
          font-size: 1rem;
        }
      `}</style>

      <div className="header">
        <h1 className="title">Contact Inquiries (Sales & Support Portal)</h1>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', borderRadius: 'var(--radius-sm)', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      <div className="card">
        {loading ? (
          <p style={{ color: 'var(--text-dim)' }}>Loading contact inquiries...</p>
        ) : inquiries.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>No contact inquiries received yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Name</th>
                <th>Subject</th>
                <th>Inquiry Type</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.map((inquiry) => (
                <tr key={inquiry.id} onClick={() => setActiveInquiry(inquiry)}>
                  <td>{new Date(inquiry.createdAt).toLocaleDateString()}</td>
                  <td style={{ fontWeight: 600, color: 'var(--text)' }}>
                    {inquiry.name} {inquiry.company && <span style={{ fontWeight: 400, color: 'var(--text-dim)', fontSize: '0.85rem' }}>({inquiry.company})</span>}
                  </td>
                  <td>{inquiry.subject}</td>
                  <td>
                    <span className="badge badge-primary">{inquiry.inquiryType}</span>
                  </td>
                  <td>
                    <span className={`badge ${inquiry.status === 'NEW' ? 'badge-danger' : inquiry.status === 'CLOSED' ? 'badge-warning' : 'badge-success'}`}>
                      {inquiry.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Detail Inspector Modal */}
      {activeInquiry && (
        <div className="editor-modal">
          <div className="modal-body animate-fade-in-up">
            <h2 style={{ fontSize: '1.5rem', marginBottom: '24px', color: 'var(--text)', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
              ✉ Inquiry Details
            </h2>

            <div className="detail-row">
              <div className="detail-label">Inquirer Name & Contact</div>
              <div className="detail-val">
                <strong>{activeInquiry.name}</strong> ({activeInquiry.email} | {activeInquiry.phone})
                {activeInquiry.company && <div>Company: {activeInquiry.company}</div>}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '16px' }}>
              <div>
                <div className="detail-label">Inquiry Type</div>
                <span className="badge badge-primary">{activeInquiry.inquiryType}</span>
              </div>

              <div>
                <div className="detail-label">Current Status</div>
                <select
                  className="form-select"
                  style={{ width: '100%', padding: '6px 12px' }}
                  value={activeInquiry.status}
                  disabled={updatingStatusId !== null}
                  onChange={(e) => handleStatusChange(activeInquiry.id, e.target.value)}
                >
                  <option value="NEW">New (Unresponded)</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="RESPONDED">Responded</option>
                  <option value="CLOSED">Closed / Resolved</option>
                </select>
              </div>
            </div>

            <div className="detail-row">
              <div className="detail-label">Subject</div>
              <div className="detail-val" style={{ fontWeight: 600 }}>{activeInquiry.subject}</div>
            </div>

            <div className="detail-row">
              <div className="detail-label">Message Details</div>
              <div className="detail-val" style={{ background: 'var(--background-alt)', padding: '16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', whiteSpace: 'pre-wrap', maxHeight: '200px', overflowY: 'auto' }}>
                {activeInquiry.message}
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '24px' }}>
              <button type="button" onClick={() => setActiveInquiry(null)} className="btn btn-outline">
                Close Detail View
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
