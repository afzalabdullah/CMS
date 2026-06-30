'use client';

import { useState, useEffect } from 'react';

interface Industry {
  id: string;
  name: string;
  slug: string;
  overview: string;
  status: 'DRAFT' | 'PUBLISHED';
}

export default function IndustriesAdminPage() {
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form Editor states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [overview, setOverview] = useState('');
  const [challenges, setChallenges] = useState('');
  const [solutions, setSolutions] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');
  
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchIndustries();
  }, []);

  const fetchIndustries = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/industries?admin=true');
      if (!res.ok) throw new Error('Failed to fetch industries');
      const data = await res.json();
      setIndustries(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setOverview('');
    setChallenges('');
    setSolutions('');
    setStatus('DRAFT');
    setIsFormOpen(true);
  };

  const handleEdit = (ind: any) => {
    setEditingId(ind.id);
    setName(ind.name);
    setSlug(ind.slug);
    setOverview(ind.overview);
    setChallenges(ind.challenges || '');
    setSolutions(ind.solutions || '');
    setStatus(ind.status);
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = {
      name,
      slug,
      overview,
      challenges,
      solutions,
      status,
    };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/industries/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/industries', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Failed to save industry');
      }

      setIsFormOpen(false);
      fetchIndustries();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this industry?')) return;
    try {
      const res = await fetch(`/api/industries/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete industry');
      fetchIndustries();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <>
      <style jsx>{`
        .header-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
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

        .editor-modal {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0,0,0,0.85);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 1000;
          padding: 32px;
        }

        .modal-body {
          width: 100%;
          max-width: 700px;
          max-height: 95vh;
          overflow-y: auto;
          background: var(--surface);
          border: 1px solid var(--surface-border);
          border-radius: var(--radius-lg);
          padding: 40px;
        }
      `}</style>

      <div className="header-bar">
        <h1 className="title">Industries Manager</h1>
        <button onClick={handleCreateNew} className="btn btn-primary">
          ➕ Create Sector Vertical
        </button>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', borderRadius: 'var(--radius-sm)', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      <div className="card">
        {loading ? (
          <p style={{ color: 'var(--text-dim)' }}>Loading industries...</p>
        ) : industries.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>No industries created yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Industry Name</th>
                <th>URL Slug</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {industries.map((ind) => (
                <tr key={ind.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text)' }}>{ind.name}</td>
                  <td>/industries/{ind.slug}</td>
                  <td>
                    <span className={`badge ${ind.status === 'PUBLISHED' ? 'badge-success' : 'badge-warning'}`}>
                      {ind.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => handleEdit(ind)} className="btn btn-outline btn-sm">Configure</button>
                      <button onClick={() => handleDelete(ind.id)} className="btn btn-outline btn-sm" style={{ color: 'var(--danger)' }}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Editor Modal */}
      {isFormOpen && (
        <div className="editor-modal">
          <div className="modal-body animate-fade-in-up">
            <h2 style={{ fontSize: '1.5rem', marginBottom: '24px', color: 'var(--text)', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
              {editingId ? '🔧 Edit Industry' : '➕ Create Industry Sector'}
            </h2>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Sector Name *</label>
                  <input type="text" required className="form-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Textile Manufacturing" />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Slug URL *</label>
                  <input type="text" required className="form-input" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="textile" />
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Status *</label>
                <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value as any)}>
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                </select>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Sector Overview (HTML markup supported) *</label>
                <textarea required className="form-textarea" style={{ minHeight: '100px' }} value={overview} onChange={(e) => setOverview(e.target.value)} placeholder="General summary..." />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Sector Challenges (HTML supported) *</label>
                <textarea required className="form-textarea" style={{ minHeight: '80px' }} value={challenges} onChange={(e) => setChallenges(e.target.value)} placeholder="Compliance delays, supply chains..." />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Our Integrated Solutions (HTML supported) *</label>
                <textarea required className="form-textarea" style={{ minHeight: '80px' }} value={solutions} onChange={(e) => setSolutions(e.target.value)} placeholder="Automated supply chain triggers..." />
              </div>

              <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', marginTop: '12px' }}>
                <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? 'Saving...' : 'Save Industry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
