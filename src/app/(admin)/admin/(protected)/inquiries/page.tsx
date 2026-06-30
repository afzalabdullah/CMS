'use client';

import { useState, useEffect, Fragment } from 'react';
import { toast } from 'sonner';
import { Dialog, Transition } from '@headlessui/react';
import { 
  Loader2, 
  Mail, 
  X,
  Clock,
  User,
  Inbox
} from 'lucide-react';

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
      toast.error(err.message || 'Failed to fetch contact inquiries');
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
      toast.success('Inquiry status updated successfully');
      
      // Update local state
      setInquiries(
        inquiries.map((inq) => (inq.id === id ? { ...inq, status: newStatus as any } : inq))
      );
      if (activeInquiry && activeInquiry.id === id) {
        setActiveInquiry({ ...activeInquiry, status: newStatus as any });
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to update status');
    } finally {
      setUpdatingStatusId(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Contact Inquiries</h1>
            <p className="text-sm text-slate-500 mt-0.5">Review and manage general, sales, and support customer inquiries.</p>
          </div>
        </div>
      </div>

      {/* Inquiries Table Card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
            <span className="text-sm font-medium">Loading contact inquiries...</span>
          </div>
        ) : inquiries.length === 0 ? (
          <div className="p-12 text-center text-slate-400 space-y-2">
            <Inbox className="w-8 h-8 mx-auto text-slate-300" />
            <p className="text-sm font-medium">No contact inquiries received yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Name / Company</th>
                  <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Subject</th>
                  <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Inquiry Type</th>
                  <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inquiries.map((inquiry) => (
                  <tr 
                    key={inquiry.id} 
                    onClick={() => setActiveInquiry(inquiry)}
                    className="hover:bg-slate-50/70 transition-colors cursor-pointer"
                  >
                    <td className="px-6 py-4 text-slate-500 font-mono text-xs">
                      {new Date(inquiry.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 font-semibold text-slate-900">
                      {inquiry.name} 
                      {inquiry.company && (
                        <span className="font-normal text-slate-400 text-xs block mt-0.5">({inquiry.company})</span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-slate-700 max-w-xs truncate">{inquiry.subject}</td>
                    <td className="px-6 py-4">
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-100/50">
                        {inquiry.inquiryType}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase border ${
                        inquiry.status === 'NEW' 
                          ? 'bg-rose-50 text-rose-600 border-rose-100' 
                          : inquiry.status === 'CLOSED'
                          ? 'bg-slate-100 text-slate-600 border-slate-200'
                          : inquiry.status === 'IN_PROGRESS'
                          ? 'bg-amber-50 text-amber-600 border-amber-100'
                          : 'bg-emerald-50 text-emerald-600 border-emerald-100'
                      }`}>
                        {inquiry.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Detail Inspector Headless Modal */}
      <Transition.Root show={activeInquiry !== null} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={() => setActiveInquiry(null)}>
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
                <Dialog.Panel className="relative transform overflow-hidden rounded-xl bg-white text-left shadow-2xl transition-all sm:my-8 sm:w-full sm:max-w-xl border border-slate-200 flex flex-col">
                  {/* Modal Header */}
                  <div className="bg-slate-50 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <Dialog.Title className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <Mail className="w-4 h-4 text-indigo-500" />
                      <span>Inquiry Details Inspector</span>
                    </Dialog.Title>
                    <button 
                      onClick={() => setActiveInquiry(null)} 
                      className="p-1 rounded-md text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-all cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Modal Body */}
                  {activeInquiry && (
                    <div className="p-6 space-y-5">
                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Inquirer Contact Details</span>
                        <div className="bg-slate-50 border border-slate-200/60 rounded-lg p-3 text-sm text-slate-800 space-y-1">
                          <div className="font-bold flex items-center gap-1.5">
                            <User className="w-4 h-4 text-slate-400" />
                            {activeInquiry.name}
                          </div>
                          <div className="text-xs text-slate-500">{activeInquiry.email} &bull; {activeInquiry.phone}</div>
                          {activeInquiry.company && (
                            <div className="text-xs text-slate-500 mt-1 border-t border-slate-200/50 pt-1">
                              Company / Organization: <span className="font-semibold">{activeInquiry.company}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Inquiry Type</span>
                          <span className="inline-flex items-center px-3 py-1 rounded bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold">
                            {activeInquiry.inquiryType}
                          </span>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Current Status</span>
                          <select
                            className="w-full px-2.5 py-1 bg-white border border-slate-200 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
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

                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Subject</span>
                        <div className="text-sm font-semibold text-slate-900 border-b border-slate-100 pb-2">{activeInquiry.subject}</div>
                      </div>

                      <div className="space-y-1">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Message Details</span>
                        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 text-sm text-slate-700 font-normal leading-relaxed whitespace-pre-wrap max-h-[160px] overflow-y-auto">
                          {activeInquiry.message}
                        </div>
                      </div>

                      {/* Modal Footer Actions */}
                      <div className="flex justify-end pt-3 border-t border-slate-100">
                        <button 
                          type="button" 
                          onClick={() => setActiveInquiry(null)} 
                          className="px-4 py-2 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 rounded-lg text-sm font-medium transition-all cursor-pointer"
                        >
                          Close Detail View
                        </button>
                      </div>
                    </div>
                  )}
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition.Root>
    </div>
  );
}
