'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { 
  Plus, 
  Trash2, 
  Settings, 
  Loader2, 
  Link2, 
  X,
  ExternalLink,
  ChevronRight
} from 'lucide-react';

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
      toast.error(err.message || 'Failed to fetch menus');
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

      toast.success(editingId ? 'Menu item updated successfully!' : 'Menu item created successfully!');
      resetForm();
      fetchMenus();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save menu item');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this menu item?')) return;
    try {
      const res = await fetch(`/api/menus/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete menu item');
      toast.success('Menu item deleted');
      fetchMenus();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete menu item');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
          <Link2 className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Navigation Menu Builder</h1>
          <p className="text-sm text-slate-500 mt-0.5">Build and coordinate multi-level hierarchical headers and footer menu trees.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
        {/* Left: Active Menus List */}
        <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900 tracking-tight">Active Menu Hierarchy</h2>
          
          {loading ? (
            <div className="py-12 flex flex-col items-center justify-center text-slate-400 gap-3">
              <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
              <span className="text-xs font-medium">Loading layout...</span>
            </div>
          ) : menus.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-10">No navigation menu items created yet.</p>
          ) : (
            <ul className="space-y-3">
              {menus.map((parent) => (
                <li key={parent.id} className="space-y-2">
                  <div className="flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100/70 border border-slate-200 rounded-lg transition-colors">
                    <div>
                      <strong className="text-sm font-semibold text-slate-900">{parent.label}</strong>
                      <div className="text-xs text-slate-500 font-mono mt-0.5">
                        URL: {parent.url} &bull; Order: {parent.order} {!parent.isActive && ' &bull; ❌ Inactive'}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={() => handleEdit(parent)} 
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-900 rounded-lg text-xs font-medium transition-all cursor-pointer shadow-sm"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button 
                        onClick={() => handleDelete(parent.id)} 
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 rounded-lg text-xs font-medium transition-all cursor-pointer shadow-sm"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>

                  {parent.children && parent.children.length > 0 && (
                    <ul className="pl-6 border-l-2 border-slate-200 space-y-2 ml-4">
                      {parent.children.map((child) => (
                        <li key={child.id} className="relative">
                          <div className="absolute -left-6 top-1/2 -translate-y-1/2 w-4 h-0.5 bg-slate-200" />
                          <div className="flex items-center justify-between p-3 bg-slate-50/50 hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors">
                            <div>
                              <span className="text-sm font-medium text-slate-700">{child.label}</span>
                              <div className="text-xs text-slate-400 font-mono mt-0.5">
                                URL: {child.url} &bull; Order: {child.order} {!child.isActive && ' &bull; ❌ Inactive'}
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <button 
                                onClick={() => handleEdit(child)} 
                                className="inline-flex items-center gap-1.5 px-2 py-1 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-900 rounded-lg text-xs font-medium transition-all cursor-pointer shadow-sm"
                              >
                                <Settings className="w-3.5 h-3.5" />
                                <span>Edit</span>
                              </button>
                              <button 
                                onClick={() => handleDelete(child.id)} 
                                className="inline-flex items-center gap-1.5 px-2 py-1 bg-rose-50 hover:bg-rose-100 border border-rose-100 text-rose-600 rounded-lg text-xs font-medium transition-all cursor-pointer shadow-sm"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>Delete</span>
                              </button>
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

        {/* Right: Editor Form */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
          <h2 className="text-base font-bold text-slate-900 tracking-tight">
            {editingId ? '🔧 Edit Menu Item' : '➕ Create Menu Item'}
          </h2>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">Menu Label *</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Services"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">Link Path / URL *</label>
              <input
                type="text"
                required
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all font-mono"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="/services"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">Parent Menu (Nesting)</label>
              <select
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">Sorting Order</label>
              <input
                type="number"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                value={order}
                onChange={(e) => setOrder(Number(e.target.value))}
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-4 py-2">
              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500/20"
                  checked={openInNewTab}
                  onChange={(e) => setOpenInNewTab(e.target.checked)}
                />
                Open in new tab
              </label>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  className="w-4 h-4 text-indigo-600 border-slate-300 rounded focus:ring-indigo-500/20"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                />
                Active (enabled)
              </label>
            </div>

            <div className="flex gap-3 pt-3 border-t border-slate-100">
              <button 
                type="submit" 
                disabled={submitting} 
                className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg text-sm font-semibold transition-all shadow-sm cursor-pointer disabled:cursor-not-allowed"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{editingId ? 'Update Item' : 'Create Item'}</span>
              </button>
              {editingId && (
                <button 
                  type="button" 
                  onClick={resetForm} 
                  className="px-4 py-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-lg text-sm font-medium transition-all cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
