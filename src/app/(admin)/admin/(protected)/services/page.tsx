'use client';

import { useState, useEffect } from 'react';

interface Service {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  icon: string | null;
  status: 'DRAFT' | 'PUBLISHED';
}

export default function ServicesAdminPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form Editor states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [icon, setIcon] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');
  
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/services?admin=true');
      if (!res.ok) throw new Error('Failed to fetch services');
      const data = await res.json();
      setServices(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateNew = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setShortDescription('');
    setFullDescription('');
    setIcon('💼');
    setStatus('DRAFT');
    setIsFormOpen(true);
  };

  const handleEdit = (service: Service) => {
    setEditingId(service.id);
    setTitle(service.title);
    setSlug(service.slug);
    setShortDescription(service.shortDescription);
    setFullDescription(service.fullDescription);
    setIcon(service.icon || '💼');
    setStatus(service.status);
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = {
      title,
      slug,
      shortDescription,
      fullDescription,
      icon,
      status,
    };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/services/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/services', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Failed to save service');
      }

      setIsFormOpen(false);
      fetchServices();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return;
    try {
      const res = await fetch(`/api/services/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete service');
      fetchServices();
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
        <h1 className="title">Services Manager</h1>
        <button onClick={handleCreateNew} className="btn btn-primary">
          ➕ Create New Service
        </button>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', borderRadius: 'var(--radius-sm)', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      <div className="card">
        {loading ? (
          <p style={{ color: 'var(--text-dim)' }}>Loading services...</p>
        ) : services.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>No services created yet.</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Service Name</th>
                <th>URL Slug</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {services.map((service) => (
                <tr key={service.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text)' }}>
                    <span style={{ marginRight: '8px' }}>{service.icon || '💼'}</span>
                    {service.title}
                  </td>
                  <td>/services/{service.slug}</td>
                  <td>
                    <span className={`badge ${service.status === 'PUBLISHED' ? 'badge-success' : 'badge-warning'}`}>
                      {service.status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => handleEdit(service)} className="btn btn-outline btn-sm">Configure</button>
                      <button onClick={() => handleDelete(service.id)} className="btn btn-outline btn-sm" style={{ color: 'var(--danger)' }}>Delete</button>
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
              {editingId ? '🔧 Edit Service' : '➕ Create New Service'}
            </h2>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Service Title *</label>
                  <input type="text" required className="form-input" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="ERP Software Development" />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Slug URL *</label>
                  <input type="text" required className="form-input" value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="erp-software-development" />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '100px 1.2fr 1fr', gap: '20px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Icon *</label>
                  <input type="text" required className="form-input" value={icon} onChange={(e) => setIcon(e.target.value)} placeholder="💼" />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Short Description *</label>
                  <input type="text" required className="form-input" value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} placeholder="Brief summary of what this service offers..." />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Status *</label>
                  <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value as any)}>
                    <option value="DRAFT">Draft</option>
                    <option value="PUBLISHED">Published</option>
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Full Service Description (HTML markup supported) *</label>
                <textarea required className="form-textarea" style={{ minHeight: '160px' }} value={fullDescription} onChange={(e) => setFullDescription(e.target.value)} placeholder="Detailed description of features, stack, and methodologies..." />
              </div>

              <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', marginTop: '12px' }}>
                <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? 'Saving...' : 'Save Service'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
