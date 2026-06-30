'use client';

import { useState, useEffect } from 'react';

interface MenuItem {
  id: string;
  label: string;
  url: string;
  openInNewTab: boolean;
  parentId: string | null;
  isActive: boolean;
  order: number;
  children?: MenuItem[];
}

export default function MenusAdminPage() {
  const [menus, setMenus] = useState<MenuItem[]>([]);
  const [flatMenus, setFlatMenus] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Form states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [parentId, setParentId] = useState('');
  const [order, setOrder] = useState(0);
  const [openInNewTab, setOpenInNewTab] = useState(false);
  const [isActive, setIsActive] = useState(true);
  
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchMenus();
  }, []);

  const fetchMenus = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/menus?all=true');
      if (!res.ok) throw new Error('Failed to fetch menus');
      const data = await res.json();
      setMenus(data);
      
      // Flatten for parent selects
      const flat: MenuItem[] = [];
      data.forEach((parent: MenuItem) => {
        flat.push(parent);
        if (parent.children) {
          parent.children.forEach((child) => flat.push(child));
        }
      });
      setFlatMenus(flat);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (menu: MenuItem) => {
    setEditingId(menu.id);
    setLabel(menu.label);
    setUrl(menu.url);
    setParentId(menu.parentId || '');
    setOrder(menu.order);
    setOpenInNewTab(menu.openInNewTab);
    setIsActive(menu.isActive);
  };

  const resetForm = () => {
    setEditingId(null);
    setLabel('');
    setUrl('');
    setParentId('');
    setOrder(0);
    setOpenInNewTab(false);
    setIsActive(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = {
      label,
      url,
      parentId: parentId || null,
      order: Number(order),
      openInNewTab,
      isActive,
    };

    try {
      let res;
      if (editingId) {
        res = await fetch(`/api/menus/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/menus', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Failed to save menu item');
      }

      resetForm();
      fetchMenus();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return;
    try {
      const res = await fetch(`/api/menus/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete menu item');
      fetchMenus();
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <>
      <style jsx>{`
        .layout {
          display: grid;
          grid-template-columns: 1.5fr 1fr;
          gap: 40px;
        }

        .card {
          background: var(--surface);
          border: 1px solid var(--surface-border);
          border-radius: var(--radius-md);
          padding: 32px;
        }

        .title {
          font-size: 1.75rem;
          color: var(--text);
          margin-bottom: 24px;
        }

        .menu-list {
          display: flex;
          flex-direction: column;
          gap: 16px;
          list-style: none;
        }

        .menu-item-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 20px;
          background: var(--background-alt);
          border: 1px solid var(--border);
          border-radius: var(--radius-sm);
        }

        .child-row {
          margin-left: 32px;
          border-left: 2px solid var(--border);
          border-radius: 0 0 0 var(--radius-sm);
        }

        .btn-group {
          display: flex;
          gap: 8px;
        }

        @media (max-width: 1024px) {
          .layout {
            grid-template-columns: 1fr;
          }
        }
      `}</style>

      <h1 className="title">Navigation Menu Builder</h1>

      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', borderRadius: 'var(--radius-sm)', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      <div className="layout">
        {/* Menus List */}
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', color: 'var(--text)' }}>Active Menu Hierarchy</h2>
          
          {loading ? (
            <p style={{ color: 'var(--text-dim)' }}>Loading menu layouts...</p>
          ) : menus.length === 0 ? (
            <p style={{ color: 'var(--text-dim)' }}>No navigation menu items created yet.</p>
          ) : (
            <ul className="menu-list">
              {menus.map((parent) => (
                <li key={parent.id}>
                  <div className="menu-item-row">
                    <div>
                      <strong style={{ color: 'var(--text)' }}>{parent.label}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>
                        URL: {parent.url} | Order: {parent.order} | {!parent.isActive && '❌ Inactive'}
                      </div>
                    </div>
                    <div className="btn-group">
                      <button onClick={() => handleEdit(parent)} className="btn btn-outline btn-sm">Edit</button>
                      <button onClick={() => handleDelete(parent.id)} className="btn btn-outline btn-sm" style={{ color: 'var(--danger)' }}>Delete</button>
                    </div>
                  </div>

                  {parent.children && parent.children.length > 0 && (
                    <ul className="menu-list" style={{ marginTop: '8px' }}>
                      {parent.children.map((child) => (
                        <li key={child.id} className="child-row">
                          <div className="menu-item-row" style={{ padding: '12px 16px' }}>
                            <div>
                              <span style={{ color: 'var(--text)' }}>{child.label}</span>
                              <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                                URL: {child.url} | Order: {child.order} | {!child.isActive && '❌ Inactive'}
                              </div>
                            </div>
                            <div className="btn-group">
                              <button onClick={() => handleEdit(child)} className="btn btn-outline btn-sm">Edit</button>
                              <button onClick={() => handleDelete(child.id)} className="btn btn-outline btn-sm" style={{ color: 'var(--danger)' }}>Delete</button>
                            </div>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Editor Form */}
        <div className="card">
          <h2 style={{ fontSize: '1.25rem', marginBottom: '20px', color: 'var(--text)' }}>
            {editingId ? '🔧 Edit Menu Item' : '➕ Create Menu Item'}
          </h2>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Menu Label *</label>
              <input
                type="text"
                required
                className="form-input"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Services"
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Link Path / URL *</label>
              <input
                type="text"
                required
                className="form-input"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="/services"
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Parent Menu</label>
              <select
                className="form-select"
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
              >
                <option value="">(None - Root Menu)</option>
                {flatMenus
                  .filter((m) => !m.parentId && m.id !== editingId)
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
              </select>
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Sorting Order</label>
              <input
                type="number"
                className="form-input"
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
              />
            </div>

            <div style={{ display: 'flex', gap: '24px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={openInNewTab}
                  onChange={(e) => setOpenInNewTab(e.target.checked)}
                />
                Open in new tab
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Active (enabled)
              </label>
            </div>

            <div className="btn-group" style={{ marginTop: '8px' }}>
              <button type="submit" disabled={submitting} className="btn btn-primary" style={{ flexGrow: 1 }}>
                {submitting ? 'Saving...' : editingId ? 'Update Item' : 'Create Item'}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm} className="btn btn-outline">
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
