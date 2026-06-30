'use client';

import { useState, useEffect } from 'react';
import MediaPicker from '@/components/admin/MediaPicker';

interface HomepageSection {
  id: string;
  sectionKey: string;
  title: string | null;
  subtitle: string | null;
  description: string | null;
  image: string | null;
  buttonText: string | null;
  buttonLink: string | null;
  order: number;
  isActive: boolean;
}

interface StatCounter {
  id: string;
  label: string;
  value: string;
  icon: string | null;
  order: number;
  isActive: boolean;
}

interface Partner {
  id: string;
  name: string;
  logoUrl: string;
  order: number;
  isActive: boolean;
}

interface Testimonial {
  id: string;
  clientName: string;
  clientDesignation: string | null;
  companyName: string | null;
  feedback: string;
  image: string | null;
  order: number;
  isActive: boolean;
}

export default function HomepageBuilderPage() {
  const [activeTab, setActiveTab] = useState<'SECTIONS' | 'STATS' | 'PARTNERS' | 'TESTIMONIALS'>('SECTIONS');
  
  const [sections, setSections] = useState<HomepageSection[]>([]);
  const [stats, setStats] = useState<StatCounter[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form editing states
  const [editingSection, setEditingSection] = useState<HomepageSection | null>(null);
  
  // Stats form states
  const [editingStatId, setEditingStatId] = useState<string | null>(null);
  const [statLabel, setStatLabel] = useState('');
  const [statValue, setStatValue] = useState('');
  
  // Partners states
  const [partnerName, setPartnerName] = useState('');
  const [partnerLogo, setPartnerLogo] = useState('');

  const [submitting, setSubmitting] = useState(false);

  // Media Picker states
  const [isPartnerPickerOpen, setIsPartnerPickerOpen] = useState(false);
  const [isSectionPickerOpen, setIsSectionPickerOpen] = useState(false);

  useEffect(() => {
    fetchHomepageData();
  }, []);

  const fetchHomepageData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/admin/homepage');
      if (!res.ok) throw new Error('Failed to load homepage elements');
      const data = await res.json();
      setSections(data.sections || []);
      setStats(data.stats || []);
      setPartners(data.partners || []);
      setTestimonials(data.testimonials || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Section Save handler
  const handleSaveSection = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSection) return;
    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/admin/homepage', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'SECTION', section: editingSection }),
      });

      if (!res.ok) throw new Error('Failed to save section content');
      setEditingSection(null);
      fetchHomepageData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSectionToggle = async (sec: HomepageSection) => {
    try {
      const updated = { ...sec, isActive: !sec.isActive };
      const res = await fetch('/api/admin/homepage', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: 'SECTION', section: updated }),
      });
      if (!res.ok) throw new Error('Failed to update status');
      fetchHomepageData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Stats Handlers
  const handleSaveStat = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = {
      type: 'STAT',
      stat: {
        id: editingStatId || undefined,
        label: statLabel,
        value: statValue,
      },
    };

    try {
      const res = await fetch('/api/admin/homepage', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Failed to save stats counter');
      setEditingStatId(null);
      setStatLabel('');
      setStatValue('');
      fetchHomepageData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteStat = async (id: string) => {
    if (!confirm('Are you sure you want to delete this stat counter?')) return;
    try {
      const res = await fetch(`/api/admin/homepage?type=STAT&id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete counter');
      fetchHomepageData();
    } catch (err: any) {
      setError(err.message);
    }
  };

  // Partners Handlers
  const handleSavePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = {
      type: 'PARTNER',
      partner: {
        name: partnerName,
        logoUrl: partnerLogo,
      },
    };

    try {
      const res = await fetch('/api/admin/homepage', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Failed to save partner logo');
      setPartnerName('');
      setPartnerLogo('');
      fetchHomepageData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeletePartner = async (id: string) => {
    if (!confirm('Are you sure you want to delete this partner logo?')) return;
    try {
      const res = await fetch(`/api/admin/homepage?type=PARTNER&id=${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete partner logo');
      fetchHomepageData();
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

        .tabs-nav {
          display: flex;
          gap: 8px;
          border-bottom: 1px solid var(--border);
          margin-bottom: 32px;
          padding-bottom: 8px;
        }

        .tab-btn {
          padding: 8px 16px;
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-weight: 600;
          cursor: pointer;
          border-bottom: 2px solid transparent;
          transition: all 0.2s ease;
        }

        .tab-btn.active {
          color: var(--primary);
          border-color: var(--primary);
        }

        .card {
          background: var(--surface);
          border: 1px solid var(--surface-border);
          border-radius: var(--radius-md);
          padding: 32px;
          margin-bottom: 24px;
        }

        .section-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px;
          border-bottom: 1px solid var(--border);
        }

        .section-row:last-child {
          border-bottom: none;
        }

        .section-info {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .section-title {
          font-weight: 700;
          color: var(--text);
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
          padding: 24px;
        }

        .modal-body {
          width: 100%;
          max-width: 800px;
          background: var(--surface);
          border: 1px solid var(--surface-border);
          border-radius: var(--radius-lg);
          padding: 32px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
          margin-bottom: 16px;
        }

        @media (max-width: 768px) {
          .form-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
        }
      `}</style>

      <div className="header-bar">
        <h1 className="title">Homepage Builder Console</h1>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', borderRadius: 'var(--radius-sm)', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      <div className="tabs-nav">
        <button onClick={() => setActiveTab('SECTIONS')} className={`tab-btn ${activeTab === 'SECTIONS' ? 'active' : ''}`}>📄 Layout Sections</button>
        <button onClick={() => setActiveTab('STATS')} className={`tab-btn ${activeTab === 'STATS' ? 'active' : ''}`}>📊 Stats Counters</button>
        <button onClick={() => setActiveTab('PARTNERS')} className={`tab-btn ${activeTab === 'PARTNERS' ? 'active' : ''}`}>🤝 Partners & Clients</button>
      </div>

      {loading ? (
        <p style={{ color: 'var(--text-dim)' }}>Loading builder database...</p>
      ) : (
        <>
          {/* TAB 1: Sections */}
          {activeTab === 'SECTIONS' && (
            <div className="card">
              <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', color: 'var(--text)' }}>Manage Landing Page Sections</h2>
              <div>
                {sections.map((sec) => (
                  <div key={sec.id} className="section-row">
                    <div className="section-info">
                      <span className="section-title">
                        {sec.sectionKey} - {sec.title || '(No Title)'}
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                        Status: {sec.isActive ? '🟢 Active' : '🔴 Inactive'} | Subtitle: {sec.subtitle || 'None'}
                      </span>
                    </div>
                    
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => handleSectionToggle(sec)} className="btn btn-outline btn-sm">
                        {sec.isActive ? 'Disable' : 'Enable'}
                      </button>
                      <button onClick={() => setEditingSection(sec)} className="btn btn-outline btn-sm">
                        Configure Content
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: Stats Counters */}
          {activeTab === 'STATS' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '40px' }}>
              <div className="card">
                <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', color: 'var(--text)' }}>Active Stats Counters</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {stats.map((stat) => (
                    <div key={stat.id} className="section-row" style={{ margin: 0 }}>
                      <div className="section-info">
                        <span className="section-title" style={{ fontSize: '1.4rem', color: 'var(--primary)' }}>{stat.value}</span>
                        <span style={{ color: 'var(--text)' }}>{stat.label}</span>
                      </div>
                      <div style={{ display: 'flex', gap: '8px' }}>
                        <button onClick={() => { setEditingStatId(stat.id); setStatLabel(stat.label); setStatValue(stat.value); }} className="btn btn-outline btn-sm">Edit</button>
                        <button onClick={() => handleDeleteStat(stat.id)} className="btn btn-outline btn-sm" style={{ color: 'var(--danger)' }}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', color: 'var(--text)' }}>
                  {editingStatId ? '🔧 Edit Stats Counter' : '➕ Create Stats Counter'}
                </h2>
                <form onSubmit={handleSaveStat} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Stat Label *</label>
                    <input type="text" required className="form-input" value={statLabel} onChange={(e) => setStatLabel(e.target.value)} placeholder="Corporate Clients" />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Stat Value (Number/Text) *</label>
                    <input type="text" required className="form-input" value={statValue} onChange={(e) => setStatValue(e.target.value)} placeholder="500+" />
                  </div>

                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button type="submit" disabled={submitting} className="btn btn-primary" style={{ flexGrow: 1 }}>
                      {submitting ? 'Saving...' : editingStatId ? 'Update Stat' : 'Add Stat'}
                    </button>
                    {editingStatId && (
                      <button type="button" onClick={() => { setEditingStatId(null); setStatLabel(''); setStatValue(''); }} className="btn btn-outline">Cancel</button>
                    )}
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* TAB 3: Partners/Logos */}
          {activeTab === 'PARTNERS' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '40px' }}>
              <div className="card">
                <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', color: 'var(--text)' }}>Partners & Clients List</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px' }}>
                  {partners.map((partner) => (
                    <div key={partner.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', background: 'var(--background-alt)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '20px', position: 'relative' }}>
                      <img src={partner.logoUrl} alt={partner.name} style={{ height: '36px', opacity: 0.8 }} />
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '12px' }}>{partner.name}</span>
                      <button onClick={() => handleDeletePartner(partner.id)} style={{ position: 'absolute', top: '8px', right: '8px', background: 'transparent', border: 'none', color: 'var(--danger)', cursor: 'pointer', fontSize: '0.9rem' }}>
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="card">
                <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', color: 'var(--text)' }}>➕ Add Partner Logo</h2>
                <form onSubmit={handleSavePartner} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Partner Name *</label>
                    <input type="text" required className="form-input" value={partnerName} onChange={(e) => setPartnerName(e.target.value)} placeholder="Global certifiers" />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">Logo Path / URL *</label>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input type="text" required className="form-input" value={partnerLogo} onChange={(e) => setPartnerLogo(e.target.value)} placeholder="/uploads/logo.png" />
                      <button type="button" onClick={() => setIsPartnerPickerOpen(true)} className="btn btn-outline btn-sm" style={{ whiteSpace: 'nowrap' }}>🖼️ Browse</button>
                    </div>
                  </div>

                  <button type="submit" disabled={submitting} className="btn btn-primary">
                    {submitting ? 'Saving Logo...' : 'Add Partner Logo'}
                  </button>
                </form>
              </div>
            </div>
          )}
        </>
      )}

      {/* Layout Editor Modal */}
      {editingSection && (
        <div className="editor-modal">
          <div className="modal-body animate-fade-in-up">
            <h2 style={{ fontSize: '1.5rem', marginBottom: '24px', color: 'var(--text)', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
              🔧 Configure Section: {editingSection.sectionKey}
            </h2>

            <form onSubmit={handleSaveSection} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-grid">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Section Title</label>
                  <input type="text" className="form-input" value={editingSection.title || ''} onChange={(e) => setEditingSection({ ...editingSection, title: e.target.value })} />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Section Subtitle</label>
                  <input type="text" className="form-input" value={editingSection.subtitle || ''} onChange={(e) => setEditingSection({ ...editingSection, subtitle: e.target.value })} />
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Description Text</label>
                <textarea className="form-textarea" value={editingSection.description || ''} onChange={(e) => setEditingSection({ ...editingSection, description: e.target.value })} />
              </div>

              <div className="form-grid">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Button Label</label>
                  <input type="text" className="form-input" value={editingSection.buttonText || ''} onChange={(e) => setEditingSection({ ...editingSection, buttonText: e.target.value })} />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Button Redirect Link</label>
                  <input type="text" className="form-input" value={editingSection.buttonLink || ''} onChange={(e) => setEditingSection({ ...editingSection, buttonLink: e.target.value })} />
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Section Image Path / URL</label>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <input type="text" className="form-input" value={editingSection.image || ''} onChange={(e) => setEditingSection({ ...editingSection, image: e.target.value })} placeholder="/uploads/hero.jpg" />
                  <button type="button" onClick={() => setIsSectionPickerOpen(true)} className="btn btn-outline btn-sm" style={{ whiteSpace: 'nowrap' }}>🖼️ Browse</button>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', marginTop: '12px' }}>
                <button type="button" onClick={() => setEditingSection(null)} className="btn btn-outline">Cancel</button>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? 'Saving section...' : 'Update Section Content'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Media Picker Modals */}
      {isPartnerPickerOpen && (
        <MediaPicker 
          onSelect={(url) => setPartnerLogo(url)} 
          onClose={() => setIsPartnerPickerOpen(false)} 
        />
      )}

      {isSectionPickerOpen && editingSection && (
        <MediaPicker 
          onSelect={(url) => setEditingSection({ ...editingSection, image: url })} 
          onClose={() => setIsSectionPickerOpen(false)} 
        />
      )}
    </>
  );
}
