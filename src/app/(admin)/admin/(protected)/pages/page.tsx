'use client';

import { useState, useEffect } from 'react';
import MediaPicker from '@/components/admin/MediaPicker';

interface Page {
  id: string;
  title: string;
  slug: string;
  bannerImage: string | null;
  content: string;
  type: string;
  status: 'DRAFT' | 'PUBLISHED';
  seoTitle: string | null;
  seoDescription: string | null;
  seoKeywords: string | null;
}

interface Block {
  id: string;
  type: 'CONTAINER' | 'TEXT' | 'IMAGE' | 'BUTTON';
  content: string;
  styles: {
    paddingTop: number;
    paddingBottom: number;
    marginTop: number;
    marginBottom: number;
    textAlign: 'left' | 'center' | 'right';
    shadow: 'none' | 'sm' | 'md' | 'lg' | 'glow';
    hoverEffect: 'none' | 'lift' | 'grow' | 'glow';
    backgroundColor: string;
    textColor: string;
  };
  action: {
    type: 'LINK' | 'ALERT' | 'NONE';
    value: string;
  };
}

export default function PagesAdminPage() {
  const [pages, setPages] = useState<Page[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Form Editor states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [bannerImage, setBannerImage] = useState('');
  const [content, setContent] = useState('');
  const [status, setStatus] = useState<'DRAFT' | 'PUBLISHED'>('DRAFT');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');
  const [seoKeywords, setSeoKeywords] = useState('');
  
  // WordPress block builder states
  const [useBlockBuilder, setUseBlockBuilder] = useState(false);
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [activeEditingBlockId, setActiveEditingBlockId] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);

  // Media Picker states
  const [isBannerPickerOpen, setIsBannerPickerOpen] = useState(false);
  const [activeBlockImagePickerId, setActiveBlockImagePickerId] = useState<string | null>(null);

  useEffect(() => {
    fetchPages();
  }, []);

  const fetchPages = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/pages');
      if (!res.ok) throw new Error('Failed to fetch pages');
      const data = await res.json();
      setPages(data);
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
    setBannerImage('');
    setContent('');
    setStatus('DRAFT');
    setSeoTitle('');
    setSeoDescription('');
    setSeoKeywords('');
    setUseBlockBuilder(false);
    setBlocks([]);
    setActiveEditingBlockId(null);
    setIsFormOpen(true);
  };

  const handleEdit = (page: Page) => {
    setEditingId(page.id);
    setTitle(page.title);
    setSlug(page.slug);
    setBannerImage(page.bannerImage || '');
    setStatus(page.status);
    setSeoTitle(page.seoTitle || '');
    setSeoDescription(page.seoDescription || '');
    setSeoKeywords(page.seoKeywords || '');
    
    // Auto-detect if content is Block JSON
    try {
      const parsed = JSON.parse(page.content);
      if (Array.isArray(parsed) && (parsed.length === 0 || parsed[0].type)) {
        setBlocks(parsed);
        setUseBlockBuilder(true);
        setContent('');
      } else {
        setUseBlockBuilder(false);
        setContent(page.content);
        setBlocks([]);
      }
    } catch {
      setUseBlockBuilder(false);
      setContent(page.content);
      setBlocks([]);
    }
    setActiveEditingBlockId(null);
    setIsFormOpen(true);
  };

  // Block handlers
  const handleAddBlock = (type: 'CONTAINER' | 'TEXT' | 'IMAGE' | 'BUTTON') => {
    const newBlock: Block = {
      id: crypto.randomUUID(),
      type,
      content: type === 'TEXT' ? 'Double click to edit or configure in settings...' 
               : type === 'BUTTON' ? 'Learn More' 
               : type === 'IMAGE' ? '/uploads/default.jpg'
               : 'Container text inside standard wrapper element.',
      styles: {
        paddingTop: 16,
        paddingBottom: 16,
        marginTop: 0,
        marginBottom: 16,
        textAlign: 'left',
        shadow: 'none',
        hoverEffect: 'none',
        backgroundColor: '#1f2937',
        textColor: '#f9fafb',
      },
      action: {
        type: 'NONE',
        value: '',
      }
    };
    setBlocks([...blocks, newBlock]);
    setActiveEditingBlockId(newBlock.id);
  };

  const handleUpdateBlockContent = (id: string, text: string) => {
    setBlocks(blocks.map((b) => (b.id === id ? { ...b, content: text } : b)));
  };

  const handleUpdateBlockStyles = (id: string, styles: Partial<Block['styles']>) => {
    setBlocks(
      blocks.map((b) => (b.id === id ? { ...b, styles: { ...b.styles, ...styles } } : b))
    );
  };

  const handleUpdateBlockAction = (id: string, action: Partial<Block['action']>) => {
    setBlocks(
      blocks.map((b) => (b.id === id ? { ...b, action: { ...b.action, ...action } } : b))
    );
  };

  const handleMoveBlock = (index: number, direction: 'UP' | 'DOWN') => {
    const targetIndex = direction === 'UP' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= blocks.length) return;
    
    const newBlocks = [...blocks];
    const temp = newBlocks[index];
    newBlocks[index] = newBlocks[targetIndex];
    newBlocks[targetIndex] = temp;
    setBlocks(newBlocks);
  };

  const handleDeleteBlock = (id: string) => {
    setBlocks(blocks.filter((b) => b.id !== id));
    if (activeEditingBlockId === id) setActiveEditingBlockId(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    // If block builder is active, compile block JSON as string content
    const compiledContent = useBlockBuilder ? JSON.stringify(blocks) : content;

    const payload = {
      title,
      slug,
      bannerImage: bannerImage || null,
      content: compiledContent,
      status,
      seoTitle: seoTitle || null,
      seoDescription: seoDescription || null,
      seoKeywords: seoKeywords || null,
    };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/pages/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/pages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Failed to save page');
      }

      setIsFormOpen(false);
      fetchPages();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this custom page?')) return;
    try {
      const res = await fetch(`/api/pages/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Failed to delete page');
      }
      fetchPages();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const activeBlock = blocks.find((b) => b.id === activeEditingBlockId);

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

        .pages-table {
          width: 100%;
          border-collapse: collapse;
        }

        .pages-table th, .pages-table td {
          padding: 16px 20px;
          text-align: left;
          border-bottom: 1px solid var(--border);
        }

        .pages-table th {
          background: var(--background-alt);
          color: var(--text);
          font-weight: 600;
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
          max-width: 1100px;
          max-height: 95vh;
          overflow-y: auto;
          background: var(--surface);
          border: 1px solid var(--surface-border);
          border-radius: var(--radius-lg);
          padding: 32px;
        }

        .builder-workspace {
          display: grid;
          grid-template-columns: 1fr 340px;
          gap: 24px;
          min-height: 400px;
          background: var(--background-alt);
          padding: 24px;
          border-radius: var(--radius-md);
          border: 1px solid var(--border);
        }

        .visual-canvas {
          background: var(--background);
          border-radius: var(--radius-sm);
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          overflow-y: auto;
          max-height: 500px;
        }

        .block-element {
          border: 1px dashed var(--border);
          padding: 16px;
          border-radius: var(--radius-sm);
          position: relative;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .block-element:hover, .block-element.active {
          border-color: var(--primary);
          background: rgba(59, 130, 246, 0.04);
        }

        .block-controls {
          position: absolute;
          top: 8px;
          right: 8px;
          display: flex;
          gap: 4px;
          background: var(--surface);
          padding: 4px;
          border-radius: 4px;
          border: 1px solid var(--border);
          z-index: 10;
        }

        .btn-control {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          font-size: 0.8rem;
          padding: 2px 6px;
        }

        .btn-control:hover {
          color: var(--text);
        }

        .block-config-pane {
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
          padding: 20px;
          display: flex;
          flex-direction: column;
          gap: 16px;
          max-height: 500px;
          overflow-y: auto;
        }
      `}</style>

      <div className="header-bar">
        <h1 className="title">Page Builder & CMS Manager</h1>
        <button onClick={handleCreateNew} className="btn btn-primary">
          ➕ Create Custom Page
        </button>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', borderRadius: 'var(--radius-sm)', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      {/* Pages List */}
      <div className="card">
        {loading ? (
          <p style={{ color: 'var(--text-dim)' }}>Loading site pages...</p>
        ) : pages.length === 0 ? (
          <p style={{ color: 'var(--text-dim)' }}>No pages created yet.</p>
        ) : (
          <table className="pages-table">
            <thead>
              <tr>
                <th>Page Title</th>
                <th>URL Slug</th>
                <th>Status</th>
                <th>Type</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((page) => (
                <tr key={page.id}>
                  <td style={{ fontWeight: 600, color: 'var(--text)' }}>{page.title}</td>
                  <td>/{page.slug}</td>
                  <td>
                    <span className={`badge ${page.status === 'PUBLISHED' ? 'badge-success' : 'badge-warning'}`}>
                      {page.status}
                    </span>
                  </td>
                  <td>
                    <span className="badge badge-primary">{page.type}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => handleEdit(page)} className="btn btn-outline btn-sm">Edit</button>
                      {page.type !== 'SYSTEM' && (
                        <button onClick={() => handleDelete(page.id)} className="btn btn-outline btn-sm" style={{ color: 'var(--danger)' }}>Delete</button>
                      )}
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
            <h2 style={{ fontSize: '1.5rem', marginBottom: '24px', color: 'var(--text)', borderBottom: '1px solid var(--border)', paddingBottom: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{editingId ? '🔧 Configure Page' : '➕ Create Custom Page'}</span>
              <button 
                type="button" 
                className="badge badge-primary"
                style={{ cursor: 'pointer', background: useBlockBuilder ? 'var(--primary)' : 'var(--border)', color: '#fff', border: 'none', padding: '6px 12px' }}
                onClick={() => setUseBlockBuilder(!useBlockBuilder)}
              >
                {useBlockBuilder ? '💡 Switching to Text/HTML Editor' : '⚡ Use Visual WordPress Block Builder'}
              </button>
            </h2>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Page Title *</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Sustainability Initiatives"
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Slug URL *</label>
                  <input
                    type="text"
                    required
                    className="form-input"
                    value={slug}
                    onChange={(e) => setSlug(e.target.value)}
                    placeholder="sustainability"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Banner Image URL</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      className="form-input"
                      value={bannerImage}
                      onChange={(e) => setBannerImage(e.target.value)}
                      placeholder="/uploads/banner.jpg"
                    />
                    <button type="button" onClick={() => setIsBannerPickerOpen(true)} className="btn btn-outline btn-sm">🖼️ Browse</button>
                  </div>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Status *</label>
                  <select
                    className="form-select"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                  >
                    <option value="DRAFT">Draft (Admin View Only)</option>
                    <option value="PUBLISHED">Published (Public Website)</option>
                  </select>
                </div>
              </div>

              {/* DYNAMIC TEXT EDITOR vs WORDPRESS VISUAL BLOCK BUILDER */}
              {!useBlockBuilder ? (
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Page Content (Rich Text / HTML markup) *</label>
                  <textarea
                    required
                    className="form-textarea"
                    style={{ minHeight: '240px' }}
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="<p>Our commitment to green energy and recycling paths...</p>"
                  />
                </div>
              ) : (
                <div>
                  <label className="form-label" style={{ marginBottom: '8px', display: 'block' }}>Visual Page blocks (Click to configure styles)</label>
                  
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
                    <button type="button" onClick={() => handleAddBlock('CONTAINER')} className="btn btn-outline btn-sm">➕ Add Container Wrap</button>
                    <button type="button" onClick={() => handleAddBlock('TEXT')} className="btn btn-outline btn-sm">➕ Add Heading/Text</button>
                    <button type="button" onClick={() => handleAddBlock('IMAGE')} className="btn btn-outline btn-sm">➕ Add Image Block</button>
                    <button type="button" onClick={() => handleAddBlock('BUTTON')} className="btn btn-outline btn-sm">➕ Add CTA Button</button>
                  </div>

                  <div className="builder-workspace">
                    {/* Visual canvas */}
                    <div className="visual-canvas">
                      {blocks.length === 0 ? (
                        <p style={{ color: 'var(--text-dim)', textAlign: 'center', padding: '40px 0' }}>No layout blocks added. Click one of the buttons above to build your page!</p>
                      ) : (
                        blocks.map((block, index) => {
                          const isActive = block.id === activeEditingBlockId;
                          return (
                            <div 
                              key={block.id} 
                              className={`block-element ${isActive ? 'active' : ''}`}
                              onClick={() => setActiveEditingBlockId(block.id)}
                            >
                              <div className="block-controls">
                                <button type="button" onClick={(e) => { e.stopPropagation(); handleMoveBlock(index, 'UP'); }} className="btn-control">▲</button>
                                <button type="button" onClick={(e) => { e.stopPropagation(); handleMoveBlock(index, 'DOWN'); }} className="btn-control">▼</button>
                                <button type="button" onClick={(e) => { e.stopPropagation(); handleDeleteBlock(block.id); }} className="btn-control" style={{ color: 'var(--danger)' }}>✕</button>
                              </div>

                              <div style={{ color: 'var(--text-dim)', fontSize: '0.75rem', textTransform: 'uppercase', marginBottom: '4px' }}>
                                Block: {block.type}
                              </div>

                              {block.type === 'TEXT' && (
                                <input
                                  type="text"
                                  className="form-input"
                                  style={{ background: 'transparent', border: 'none', padding: 0, fontSize: '1.25rem', fontWeight: 600 }}
                                  value={block.content}
                                  onChange={(e) => handleUpdateBlockContent(block.id, e.target.value)}
                                />
                              )}

                              {block.type === 'IMAGE' && (
                                <div>
                                  <div style={{ display: 'flex', gap: '8px' }}>
                                    <input 
                                      type="text"
                                      className="form-input"
                                      style={{ background: 'transparent', border: 'none', padding: 0, fontSize: '0.85rem' }}
                                      value={block.content}
                                      placeholder="Image path e.g. /uploads/image.jpg"
                                      onChange={(e) => handleUpdateBlockContent(block.id, e.target.value)}
                                    />
                                    <button type="button" onClick={() => setActiveBlockImagePickerId(block.id)} className="btn btn-outline btn-sm" style={{ padding: '2px 8px', fontSize: '0.75rem' }}>🖼️ Browse</button>
                                  </div>
                                  <img src={block.content} alt="Preview" style={{ maxHeight: '100px', display: 'block', marginTop: '8px', borderRadius: '4px' }} onError={(e)=>{ (e.target as HTMLElement).style.display = 'none'; }} />
                                </div>
                              )}

                              {block.type === 'BUTTON' && (
                                <div style={{ display: 'flex', gap: '8px' }}>
                                  <input
                                    type="text"
                                    className="form-input"
                                    style={{ background: 'transparent', border: 'none', padding: 0 }}
                                    value={block.content}
                                    onChange={(e) => handleUpdateBlockContent(block.id, e.target.value)}
                                  />
                                </div>
                              )}

                              {block.type === 'CONTAINER' && (
                                <textarea
                                  className="form-textarea"
                                  style={{ background: 'transparent', border: 'none', padding: 0, minHeight: '60px' }}
                                  value={block.content}
                                  onChange={(e) => handleUpdateBlockContent(block.id, e.target.value)}
                                />
                              )}
                            </div>
                          );
                        })
                      )}
                    </div>

                    {/* Style and Action Sidebar */}
                    <div className="block-config-pane">
                      <h3 style={{ fontSize: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '8px', color: 'var(--text)' }}>Block Configurer</h3>
                      
                      {activeBlock ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <div className="form-group" style={{ margin: 0 }}>
                              <label className="form-label" style={{ fontSize: '0.75rem' }}>Padding Top (px)</label>
                              <input 
                                type="number" 
                                className="form-input" 
                                value={activeBlock.styles.paddingTop} 
                                onChange={(e) => handleUpdateBlockStyles(activeBlock.id, { paddingTop: Number(e.target.value) })} 
                              />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                              <label className="form-label" style={{ fontSize: '0.75rem' }}>Padding Bottom</label>
                              <input 
                                type="number" 
                                className="form-input" 
                                value={activeBlock.styles.paddingBottom} 
                                onChange={(e) => handleUpdateBlockStyles(activeBlock.id, { paddingBottom: Number(e.target.value) })} 
                              />
                            </div>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <div className="form-group" style={{ margin: 0 }}>
                              <label className="form-label" style={{ fontSize: '0.75rem' }}>Margin Top</label>
                              <input 
                                type="number" 
                                className="form-input" 
                                value={activeBlock.styles.marginTop} 
                                onChange={(e) => handleUpdateBlockStyles(activeBlock.id, { marginTop: Number(e.target.value) })} 
                              />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                              <label className="form-label" style={{ fontSize: '0.75rem' }}>Margin Bottom</label>
                              <input 
                                type="number" 
                                className="form-input" 
                                value={activeBlock.styles.marginBottom} 
                                onChange={(e) => handleUpdateBlockStyles(activeBlock.id, { marginBottom: Number(e.target.value) })} 
                              />
                            </div>
                          </div>

                          <div className="form-group" style={{ margin: 0 }}>
                            <label className="form-label" style={{ fontSize: '0.75rem' }}>Text Alignment</label>
                            <select 
                              className="form-select"
                              value={activeBlock.styles.textAlign}
                              onChange={(e) => handleUpdateBlockStyles(activeBlock.id, { textAlign: e.target.value as any })}
                            >
                              <option value="left">Left</option>
                              <option value="center">Center</option>
                              <option value="right">Right</option>
                            </select>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <div className="form-group" style={{ margin: 0 }}>
                              <label className="form-label" style={{ fontSize: '0.75rem' }}>Shadow Depth</label>
                              <select 
                                className="form-select"
                                value={activeBlock.styles.shadow}
                                onChange={(e) => handleUpdateBlockStyles(activeBlock.id, { shadow: e.target.value as any })}
                              >
                                <option value="none">None</option>
                                <option value="sm">Small</option>
                                <option value="md">Medium</option>
                                <option value="lg">Large</option>
                                <option value="glow">Neon Glow</option>
                              </select>
                            </div>

                            <div className="form-group" style={{ margin: 0 }}>
                              <label className="form-label" style={{ fontSize: '0.75rem' }}>Hover Animation</label>
                              <select 
                                className="form-select"
                                value={activeBlock.styles.hoverEffect}
                                onChange={(e) => handleUpdateBlockStyles(activeBlock.id, { hoverEffect: e.target.value as any })}
                              >
                                <option value="none">None</option>
                                <option value="lift">Lift Up</option>
                                <option value="grow">Grow Scale</option>
                                <option value="glow">Pulse Glow</option>
                              </select>
                            </div>
                          </div>

                          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                            <div className="form-group" style={{ margin: 0 }}>
                              <label className="form-label" style={{ fontSize: '0.75rem' }}>Bg Color</label>
                              <input 
                                type="color" 
                                className="form-input" 
                                style={{ height: '36px', padding: '2px' }}
                                value={activeBlock.styles.backgroundColor.startsWith('#') ? activeBlock.styles.backgroundColor : '#1f2937'} 
                                onChange={(e) => handleUpdateBlockStyles(activeBlock.id, { backgroundColor: e.target.value })} 
                              />
                            </div>
                            <div className="form-group" style={{ margin: 0 }}>
                              <label className="form-label" style={{ fontSize: '0.75rem' }}>Text Color</label>
                              <input 
                                type="color" 
                                className="form-input" 
                                style={{ height: '36px', padding: '2px' }}
                                value={activeBlock.styles.textColor.startsWith('#') ? activeBlock.styles.textColor : '#f9fafb'} 
                                onChange={(e) => handleUpdateBlockStyles(activeBlock.id, { textColor: e.target.value })} 
                              />
                            </div>
                          </div>

                          {/* ACTION SECTION */}
                          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '16px', marginTop: '8px' }}>
                            <label className="form-label" style={{ fontSize: '0.8rem', color: 'var(--primary)', marginBottom: '12px', display: 'block' }}>⚡ Click Event Action</label>
                            
                            <div className="form-group" style={{ margin: 0, marginBottom: '12px' }}>
                              <label className="form-label" style={{ fontSize: '0.70rem' }}>Action Trigger</label>
                              <select 
                                className="form-select"
                                value={activeBlock.action.type}
                                onChange={(e) => handleUpdateBlockAction(activeBlock.id, { type: e.target.value as any })}
                              >
                                <option value="NONE">No Action</option>
                                <option value="LINK">Redirect to Link URL</option>
                                <option value="ALERT">Trigger Alert Popup</option>
                              </select>
                            </div>

                            {activeBlock.action.type !== 'NONE' && (
                              <div className="form-group" style={{ margin: 0 }}>
                                <label className="form-label" style={{ fontSize: '0.70rem' }}>Action Value</label>
                                <input 
                                  type="text" 
                                  className="form-input" 
                                  value={activeBlock.action.value}
                                  placeholder={activeBlock.action.type === 'LINK' ? '/services/software' : 'Hello customer!'}
                                  onChange={(e) => handleUpdateBlockAction(activeBlock.id, { value: e.target.value })} 
                                />
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <p style={{ color: 'var(--text-dim)', fontSize: '0.85rem' }}>Select a block element to customize borders, margins, padding, hovers, and click actions.</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* SEO Block */}
              <div style={{ background: 'var(--background-alt)', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                <h3 style={{ fontSize: '1rem', color: 'var(--text)', marginBottom: '16px' }}>SEO Metadata Configurations</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label">SEO Title</label>
                    <input
                      type="text"
                      className="form-input"
                      value={seoTitle}
                      onChange={(e) => setSeoTitle(e.target.value)}
                      placeholder="Sustainability | Apex Corp"
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '20px' }}>
                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label">SEO Description</label>
                      <input
                        type="text"
                        className="form-input"
                        value={seoDescription}
                        onChange={(e) => setSeoDescription(e.target.value)}
                        placeholder="Discover our zero-carbon initiatives..."
                      />
                    </div>

                    <div className="form-group" style={{ margin: 0 }}>
                      <label className="form-label">SEO Keywords</label>
                      <input
                        type="text"
                        className="form-input"
                        value={seoKeywords}
                        onChange={(e) => setSeoKeywords(e.target.value)}
                        placeholder="sustainability, green, recycling"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', marginTop: '12px' }}>
                <button type="button" onClick={() => setIsFormOpen(false)} className="btn btn-outline">
                  Cancel
                </button>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? 'Saving Page...' : editingId ? 'Update Page Content' : 'Publish Page'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Media Picker Modals */}
      {isBannerPickerOpen && (
        <MediaPicker 
          onSelect={(url) => setBannerImage(url)} 
          onClose={() => setIsBannerPickerOpen(false)} 
        />
      )}

      {activeBlockImagePickerId && (
        <MediaPicker 
          onSelect={(url) => handleUpdateBlockContent(activeBlockImagePickerId, url)} 
          onClose={() => setActiveBlockImagePickerId(null)} 
        />
      )}
    </>
  );
}
