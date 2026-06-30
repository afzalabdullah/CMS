'use client';

import { useState, useEffect, Fragment } from 'react';
import { toast } from 'sonner';
import { Dialog, Transition } from '@headlessui/react';
import { 
  Plus, 
  Trash2, 
  Settings, 
  Loader2, 
  Factory, 
  X,
  FileText
} from 'lucide-react';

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
      toast.error(err.message || 'Failed to fetch industries');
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

      toast.success(editingId ? 'Industry vertical updated successfully!' : 'Industry vertical created successfully!');
      setIsFormOpen(false);
      fetchIndustries();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save industry');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this industry?')) return;
    try {
      const res = await fetch(`/api/industries/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete industry');
      toast.success('Industry vertical deleted successfully');
      fetchIndustries();
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete industry');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
            <Factory className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Industries Vertical Manager</h1>
            <p className="text-sm text-slate-500 mt-0.5">Manage sectors and industry vertical panels displayed on the website.</p>
          </div>
        </div>
        <div>
          <button 
            onClick={handleCreateNew} 
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-all shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Create Sector Vertical</span>
          </button>
        </div>
      </div>

      {/* Industries Table Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
            <span className="text-sm font-medium">Loading industries...</span>
          </div>
        ) : industries.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <Factory className="w-8 h-8 mx-auto text-slate-300" />
            <p className="text-sm font-medium">No industries created yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Industry Sector Name</th>
                  <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">URL Route</th>
                  <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {industries.map((ind) => (
                  <tr key={ind.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-semibold text-slate-900">{ind.name}</td>
                    <td className="px-6 py-4 text-slate-500 font-mono text-xs">/industries/{ind.slug}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase border ${
                        ind.status === 'PUBLISHED' 
                          ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                          : 'bg-amber-50 text-amber-600 border-amber-100'
                      }`}>
                        {ind.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button 
                          onClick={() => handleEdit(ind)} 
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-900 rounded-lg text-xs font-medium transition-all cursor-pointer shadow-sm"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          <span>Configure</span>
                        </button>
                        <button 
                          onClick={() => handleDelete(ind.id)} 
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-rose-50 hover:bg-rose-100/80 border border-rose-100 text-rose-600 rounded-lg text-xs font-medium transition-all cursor-pointer shadow-sm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Editor Headless Modal */}
      <Transition.Root show={isFormOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={setIsFormOpen}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" />
          </Transition.Child>

          <div className="fixed inset-0 z-10 overflow-y-auto">
            <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <Dialog.Panel className="relative transform overflow-hidden rounded-xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-2xl border border-slate-200 flex flex-col">
                  {/* Modal Header */}
                  <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <Dialog.Title className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Factory className="w-4 h-4 text-indigo-500" />
                      <span>{editingId ? 'Edit Sector Vertical Details' : 'Create Industry Vertical'}</span>
                    </Dialog.Title>
                    <button 
                      onClick={() => setIsFormOpen(false)} 
                      className="p-1 rounded-md text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-all cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Modal Form Body */}
                  <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-700">Sector Name *</label>
                        <input 
                          type="text" 
                          required 
                          placeholder="Textile Manufacturing"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                          value={name} 
                          onChange={(e) => setName(e.target.value)} 
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-700">Slug URL *</label>
                        <input 
                          type="text" 
                          required 
                          placeholder="textile"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                          value={slug} 
                          onChange={(e) => setSlug(e.target.value)} 
                        />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-700">Status *</label>
                      <select 
                        className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                        value={status} 
                        onChange={(e) => setStatus(e.target.value as any)}
                      >
                        <option value="DRAFT">Draft</option>
                        <option value="PUBLISHED">Published</option>
                      </select>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        Sector Overview (HTML supported) *
                      </label>
                      <textarea 
                        required 
                        placeholder="General overview description..."
                        className="w-full min-h-[90px] px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                        value={overview} 
                        onChange={(e) => setOverview(e.target.value)} 
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        Sector Challenges (HTML supported) *
                      </label>
                      <textarea 
                        required 
                        placeholder="Regulatory compliance, logistics, supply chains..."
                        className="w-full min-h-[90px] px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                        value={challenges} 
                        onChange={(e) => setChallenges(e.target.value)} 
                      />
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        Our Integrated Solutions (HTML supported) *
                      </label>
                      <textarea 
                        required 
                        placeholder="Automated logistics trackers, inventory APIs..."
                        className="w-full min-h-[90px] px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                        value={solutions} 
                        onChange={(e) => setSolutions(e.target.value)} 
                      />
                    </div>

                    {/* Modal Footer Actions */}
                    <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                      <button 
                        type="button" 
                        onClick={() => setIsFormOpen(false)} 
                        className="px-4 py-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-lg text-sm font-medium transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button 
                        type="submit" 
                        disabled={submitting}
                        className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg text-sm font-semibold transition-all shadow-sm cursor-pointer disabled:cursor-not-allowed"
                      >
                        {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                        <span>{submitting ? 'Saving Industry...' : 'Save Industry'}</span>
                      </button>
                    </div>
                  </form>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
    </div>
  );
}
