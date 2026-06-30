'use client';

import { Fragment, useCallback, useEffect, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { toast } from 'sonner';
import {
  Briefcase,
  FileText,
  Loader2,
  Plus,
  Settings,
  Trash2,
  X,
} from 'lucide-react';

interface Service {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  icon: string | null;
  status: 'DRAFT' | 'PUBLISHED';
}

type ServiceForm = {
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  icon: string;
  status: 'DRAFT' | 'PUBLISHED';
};

const emptyForm = {
  title: '',
  slug: '',
  shortDescription: '',
  fullDescription: '',
  icon: 'Briefcase',
  status: 'DRAFT' as const,
} satisfies ServiceForm;

export default function ServicesAdminPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<ServiceForm>(emptyForm);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let isMounted = true;

    fetch('/api/services?admin=true')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch services');
        return res.json();
      })
      .then((data) => {
        if (isMounted) setServices(data);
      })
      .catch((err: unknown) => {
        if (isMounted) toast.error(err instanceof Error ? err.message : 'Failed to fetch services');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/services?admin=true');
      if (!res.ok) throw new Error('Failed to fetch services');
      const data = await res.json();
      setServices(data);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to fetch services');
    } finally {
      setLoading(false);
    }
  }, []);

  const updateField = <K extends keyof ServiceForm>(field: K, value: ServiceForm[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleCreateNew = () => {
    setEditingId(null);
    setForm(emptyForm);
    setIsFormOpen(true);
  };

  const handleEdit = (service: Service) => {
    setEditingId(service.id);
    setForm({
      title: service.title,
      slug: service.slug,
      shortDescription: service.shortDescription,
      fullDescription: service.fullDescription,
      icon: service.icon || 'Briefcase',
      status: service.status,
    });
    setIsFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch(editingId ? `/api/services/${editingId}` : '/api/services', {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const errJson = await res.json();
        throw new Error(errJson.error || 'Failed to save service');
      }

      toast.success(editingId ? 'Service updated successfully!' : 'Service created successfully!');
      setIsFormOpen(false);
      fetchServices();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save service');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this service?')) return;

    try {
      const res = await fetch(`/api/services/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete service');
      toast.success('Service deleted successfully');
      fetchServices();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to delete service');
    }
  };

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div className="flex items-start gap-4">
          <div className="admin-icon-box">
            <Briefcase className="h-5 w-5" />
          </div>
          <div>
            <p className="admin-kicker">Content Catalog</p>
            <h1 className="admin-title">Services Manager</h1>
            <p className="admin-subtitle">
              Create, publish, and maintain the service pages shown on the public website.
            </p>
          </div>
        </div>
        <button onClick={handleCreateNew} className="admin-button-primary">
          <Plus className="h-4 w-4" />
          <span>Create Service</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="admin-card-soft p-5">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">Total Services</p>
          <p className="mt-3 text-3xl font-black text-slate-950">{services.length}</p>
        </div>
        <div className="admin-card-soft p-5">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">Published</p>
          <p className="mt-3 text-3xl font-black text-emerald-700">
            {services.filter((service) => service.status === 'PUBLISHED').length}
          </p>
        </div>
        <div className="admin-card-soft p-5">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">Drafts</p>
          <p className="mt-3 text-3xl font-black text-amber-700">
            {services.filter((service) => service.status === 'DRAFT').length}
          </p>
        </div>
      </div>

      <div className="admin-table-wrap">
        {loading ? (
          <div className="admin-empty">
            <Loader2 className="h-8 w-8 animate-spin text-slate-400" />
            <span className="text-sm font-semibold">Loading services...</span>
          </div>
        ) : services.length === 0 ? (
          <div className="admin-empty">
            <Briefcase className="h-8 w-8 text-slate-300" />
            <p className="text-sm font-semibold">No services created yet.</p>
            <button onClick={handleCreateNew} className="admin-button-secondary">
              <Plus className="h-4 w-4" />
              <span>Add first service</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Service Name</th>
                  <th>URL Route</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
                          <Briefcase className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-bold text-slate-950">{service.title}</p>
                          <p className="mt-0.5 max-w-md truncate text-xs text-slate-500">
                            {service.shortDescription}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="font-mono text-xs text-slate-500">/services/{service.slug}</td>
                    <td>
                      <span
                        className={`admin-badge ${
                          service.status === 'PUBLISHED'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-amber-200 bg-amber-50 text-amber-700'
                        }`}
                      >
                        {service.status}
                      </span>
                    </td>
                    <td className="text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => handleEdit(service)}
                          className="admin-button-secondary min-h-9 px-3 text-xs"
                        >
                          <Settings className="h-3.5 w-3.5" />
                          <span>Configure</span>
                        </button>
                        <button onClick={() => handleDelete(service.id)} className="admin-button-danger">
                          <Trash2 className="h-3.5 w-3.5" />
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
            <div className="fixed inset-0 bg-slate-950/45 backdrop-blur-sm transition-opacity" />
          </Transition.Child>

          <div className="fixed inset-0 z-10 overflow-y-auto">
            <div className="flex min-h-full items-end justify-center p-4 text-center sm:items-center">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
                enterTo="opacity-100 translate-y-0 sm:scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 translate-y-0 sm:scale-100"
                leaveTo="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              >
                <Dialog.Panel className="relative flex max-h-[90vh] w-full max-w-3xl transform flex-col overflow-hidden rounded-lg border border-slate-200 bg-white text-left shadow-2xl transition-all">
                  <div className="admin-section-head">
                    <Dialog.Title className="flex items-center gap-2 text-base font-black text-slate-950">
                      <Briefcase className="h-4 w-4 text-slate-500" />
                      {editingId ? 'Edit Service' : 'Create Service'}
                    </Dialog.Title>
                    <button
                      onClick={() => setIsFormOpen(false)}
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      type="button"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <form onSubmit={handleSubmit} className="overflow-y-auto p-5 sm:p-6">
                    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                      <div>
                        <label className="admin-label mb-2 block">Service Title *</label>
                        <input
                          type="text"
                          required
                          placeholder="ERP Software Development"
                          className="admin-field"
                          value={form.title}
                          onChange={(e) => updateField('title', e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="admin-label mb-2 block">Slug URL *</label>
                        <input
                          type="text"
                          required
                          placeholder="erp-software-development"
                          className="admin-field"
                          value={form.slug}
                          onChange={(e) => updateField('slug', e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="admin-label mb-2 block">Icon Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="Briefcase"
                          className="admin-field"
                          value={form.icon}
                          onChange={(e) => updateField('icon', e.target.value)}
                        />
                      </div>

                      <div>
                        <label className="admin-label mb-2 block">Status *</label>
                        <select
                          className="admin-field"
                          value={form.status}
                          onChange={(e) => updateField('status', e.target.value as ServiceForm['status'])}
                        >
                          <option value="DRAFT">Draft</option>
                          <option value="PUBLISHED">Published</option>
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label className="admin-label mb-2 block">Short Summary *</label>
                        <input
                          type="text"
                          required
                          placeholder="Brief summary of what this service offers..."
                          className="admin-field"
                          value={form.shortDescription}
                          onChange={(e) => updateField('shortDescription', e.target.value)}
                        />
                      </div>

                      <div className="sm:col-span-2">
                        <label className="admin-label mb-2 flex items-center gap-2">
                          <FileText className="h-3.5 w-3.5 text-slate-400" />
                          Full Service Description *
                        </label>
                        <textarea
                          required
                          placeholder="Detailed description of features, stack, and methodologies..."
                          className="admin-field min-h-40 resize-y"
                          value={form.fullDescription}
                          onChange={(e) => updateField('fullDescription', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="mt-6 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        onClick={() => setIsFormOpen(false)}
                        className="admin-button-secondary"
                      >
                        Cancel
                      </button>
                      <button type="submit" disabled={submitting} className="admin-button-primary">
                        {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                        <span>{submitting ? 'Saving Service...' : 'Save Service'}</span>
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
