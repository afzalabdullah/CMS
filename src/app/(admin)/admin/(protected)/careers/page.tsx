'use client';

import { useState, useEffect, Fragment } from 'react';
import { toast } from 'sonner';
import { Dialog, Transition } from '@headlessui/react';
import { 
  Plus, 
  Settings, 
  Loader2, 
  Users, 
  X,
  FileText,
  Briefcase,
  Download
} from 'lucide-react';

interface JobOpening {
  id: string;
  title: string;
  department: string;
  location: string;
  jobType: 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'REMOTE';
  experience: string;
  salaryRange: string | null;
  description: string;
  requirements: string[];
  status: 'OPEN' | 'CLOSED';
}

interface JobApplication {
  id: string;
  jobOpeningId: string;
  name: string;
  email: string;
  phone: string;
  cvUrl: string;
  coverLetter: string | null;
  status: 'NEW' | 'SHORTLISTED' | 'INTERVIEW' | 'REJECTED' | 'HIRED';
  createdAt: string;
  jobOpening: JobOpening;
}

export default function CareersAdminPage() {
  const [activeTab, setActiveTab] = useState<'JOBS' | 'APPLICANTS'>('JOBS');
  
  const [jobs, setJobs] = useState<JobOpening[]>([]);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [loading, setLoading] = useState(true);

  // Job Opening form states
  const [isJobFormOpen, setIsJobFormOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState<string | null>(null);
  const [jobTitle, setJobTitle] = useState('');
  const [jobDept, setJobDept] = useState('');
  const [jobLoc, setJobLoc] = useState('');
  const [jobType, setJobType] = useState<'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'REMOTE'>('FULL_TIME');
  const [jobExp, setJobExp] = useState('');
  const [jobSalary, setJobSalary] = useState('');
  const [jobDesc, setJobDesc] = useState('');
  const [jobReqs, setJobReqs] = useState('');
  const [jobStatus, setJobStatus] = useState<'OPEN' | 'CLOSED'>('OPEN');

  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchCareersData();
  }, [activeTab]);

  const fetchCareersData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'JOBS') {
        const res = await fetch('/api/careers?admin=true');
        if (!res.ok) throw new Error('Failed to load job listings');
        const data = await res.json();
        setJobs(data);
      } else {
        const res = await fetch('/api/careers/applications');
        if (!res.ok) throw new Error('Failed to load applicants');
        const data = await res.json();
        setApplications(data);
      }
    } catch (err: any) {
      toast.error(err.message || 'Failed to fetch careers data');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateJob = () => {
    setEditingJobId(null);
    setJobTitle('');
    setJobDept('');
    setJobLoc('');
    setJobType('FULL_TIME');
    setJobExp('');
    setJobSalary('');
    setJobDesc('');
    setJobReqs('');
    setJobStatus('OPEN');
    setIsJobFormOpen(true);
  };

  const handleEditJob = (job: JobOpening) => {
    setEditingJobId(job.id);
    setJobTitle(job.title);
    setJobDept(job.department);
    setJobLoc(job.location);
    setJobType(job.jobType);
    setJobExp(job.experience);
    setJobSalary(job.salaryRange || '');
    setJobDesc(job.description);
    setJobReqs(job.requirements.join('\n'));
    setJobStatus(job.status);
    setIsJobFormOpen(true);
  };

  const handleSaveJob = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      title: jobTitle,
      department: jobDept,
      location: jobLoc,
      jobType,
      experience: jobExp,
      salaryRange: jobSalary || null,
      description: jobDesc,
      requirements: jobReqs.split('\n').filter((r) => r.trim() !== ''),
      status: jobStatus,
    };

    try {
      let res;
      if (editingJobId) {
        res = await fetch(`/api/careers/${editingJobId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      } else {
        res = await fetch('/api/careers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
      }

      if (!res.ok) throw new Error('Failed to save job opening');
      toast.success(editingJobId ? 'Job opening updated successfully!' : 'Job opening created successfully!');
      setIsJobFormOpen(false);
      fetchCareersData();
    } catch (err: any) {
      toast.error(err.message || 'Failed to save job opening');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      const res = await fetch('/api/careers/applications', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status: newStatus }),
      });

      if (!res.ok) throw new Error('Failed to update applicant status');
      toast.success('Applicant status updated');
      setApplications(
        applications.map((app) => (app.id === id ? { ...app, status: newStatus as any } : app))
      );
    } catch (err: any) {
      toast.error(err.message || 'Failed to update applicant status');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Careers & Talent Acquisition</h1>
            <p className="text-sm text-slate-500 mt-0.5">Manage corporate job openings and review candidate applications.</p>
          </div>
        </div>
        <div>
          {activeTab === 'JOBS' && (
            <button 
              onClick={handleCreateJob} 
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-sm font-semibold transition-all shadow-sm cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create Job Opening</span>
            </button>
          )}
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex gap-2 border-b border-slate-200">
        <button 
          className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-[2px] transition-all cursor-pointer ${
            activeTab === 'JOBS' 
              ? 'border-indigo-600 text-indigo-600 font-semibold' 
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
          onClick={() => setActiveTab('JOBS')}
        >
          <span className="flex items-center gap-2">
            <Briefcase className="w-4 h-4" />
            Job Openings List
          </span>
        </button>
        <button 
          className={`px-4 py-2.5 text-sm font-medium border-b-2 -mb-[2px] transition-all cursor-pointer ${
            activeTab === 'APPLICANTS' 
              ? 'border-indigo-600 text-indigo-600 font-semibold' 
              : 'border-transparent text-slate-500 hover:text-slate-700'
          }`}
          onClick={() => setActiveTab('APPLICANTS')}
        >
          <span className="flex items-center gap-2">
            <FileText className="w-4 h-4" />
            Applicants & Resumes
          </span>
        </button>
      </div>

      {/* Talent acquisition list card */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-400 gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
            <span className="text-sm font-medium">Loading talent data...</span>
          </div>
        ) : activeTab === 'JOBS' ? (
          /* TAB 1: JOB LISTINGS TABLE */
          jobs.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <Briefcase className="w-8 h-8 mx-auto text-slate-300" />
              <p className="text-sm font-medium">No job openings created yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Job Title</th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Department</th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Location</th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Job Type</th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Status</th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {jobs.map((job) => (
                    <tr key={job.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4 font-semibold text-slate-900">{job.title}</td>
                      <td className="px-6 py-4 text-slate-500">{job.department}</td>
                      <td className="px-6 py-4 text-slate-500">{job.location}</td>
                      <td className="px-6 py-4 text-slate-500 capitalize">{job.jobType.replace('_', ' ').toLowerCase()}</td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase border ${
                          job.status === 'OPEN' 
                            ? 'bg-emerald-50 text-emerald-600 border-emerald-100' 
                            : 'bg-rose-50 text-rose-600 border-rose-100'
                        }`}>
                          {job.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button 
                          onClick={() => handleEditJob(job)} 
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-200 hover:border-slate-300 text-slate-700 hover:text-slate-900 rounded-lg text-xs font-medium transition-all cursor-pointer shadow-sm"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          <span>Configure</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        ) : (
          /* TAB 2: APPLICANTS LISTINGS TABLE */
          applications.length === 0 ? (
            <div className="p-12 text-center text-slate-400 space-y-2">
              <FileText className="w-8 h-8 mx-auto text-slate-300" />
              <p className="text-sm font-medium">No job applications received yet.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200">
                    <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Candidate / Info</th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Target Position</th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Submitted</th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider">Resume (CV)</th>
                    <th className="px-6 py-4 font-semibold text-slate-600 text-xs uppercase tracking-wider text-right">Application Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900">{app.name}</div>
                        <div className="text-xs text-slate-500 font-mono mt-0.5">{app.email} &bull; {app.phone}</div>
                      </td>
                      <td className="px-6 py-4 text-slate-900">
                        <div>{app.jobOpening.title}</div>
                        <div className="text-xs text-slate-400 mt-0.5">{app.jobOpening.department}</div>
                      </td>
                      <td className="px-6 py-4 text-slate-500">{new Date(app.createdAt).toLocaleDateString()}</td>
                      <td className="px-6 py-4">
                        <a 
                          href={app.cvUrl} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="inline-flex items-center gap-1 px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-600 rounded text-xs font-semibold border border-indigo-100 transition-all"
                        >
                          <Download className="w-3 h-3" />
                          <span>View Resume</span>
                        </a>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <select
                          className="px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-950 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                          value={app.status}
                          onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        >
                          <option value="NEW">New Submit</option>
                          <option value="SHORTLISTED">Shortlisted</option>
                          <option value="INTERVIEW">Interview Call</option>
                          <option value="REJECTED">Rejected</option>
                          <option value="HIRED">Hired</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )
        )}
      </div>

      {/* Editor Headless Modal */}
      <Transition.Root show={isJobFormOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50" onClose={setIsJobFormOpen}>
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
                      <Briefcase className="w-4 h-4 text-indigo-500" />
                      <span>{editingJobId ? 'Edit Job Opening Settings' : 'Create Job Opening'}</span>
                    </Dialog.Title>
                    <button 
                      onClick={() => setIsJobFormOpen(false)} 
                      className="p-1 rounded-md text-slate-400 hover:bg-slate-200 hover:text-slate-600 transition-all cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Modal Form Body */}
                  <form onSubmit={handleSaveJob} className="p-6 space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-700">Job Title *</label>
                        <input 
                          type="text" 
                          required 
                          placeholder="Senior Software Engineer"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                          value={jobTitle} 
                          onChange={(e) => setJobTitle(e.target.value)} 
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-700">Department *</label>
                        <input 
                          type="text" 
                          required 
                          placeholder="Engineering"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                          value={jobDept} 
                          onChange={(e) => setJobDept(e.target.value)} 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-700">Location *</label>
                        <input 
                          type="text" 
                          required 
                          placeholder="Remote / Silicon Valley"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                          value={jobLoc} 
                          onChange={(e) => setJobLoc(e.target.value)} 
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-700">Job Type *</label>
                        <select 
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                          value={jobType} 
                          onChange={(e) => setJobType(e.target.value as any)}
                        >
                          <option value="FULL_TIME">Full Time</option>
                          <option value="PART_TIME">Part Time</option>
                          <option value="CONTRACT">Contract</option>
                          <option value="REMOTE">Remote</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-700">Required Experience *</label>
                        <input 
                          type="text" 
                          required 
                          placeholder="3+ Years"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                          value={jobExp} 
                          onChange={(e) => setJobExp(e.target.value)} 
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-700">Salary Range (Optional)</label>
                        <input 
                          type="text" 
                          placeholder="$80,000 - $110,000"
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                          value={jobSalary} 
                          onChange={(e) => setJobSalary(e.target.value)} 
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                      <div className="flex flex-col gap-1.5 sm:col-span-2">
                        <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                          <FileText className="w-3.5 h-3.5 text-slate-400" />
                          Job Description (HTML supported) *
                        </label>
                        <textarea 
                          required 
                          placeholder="Role summary, daily routines, responsibilities..."
                          className="w-full min-h-[110px] px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                          value={jobDesc} 
                          onChange={(e) => setJobDesc(e.target.value)} 
                        />
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-slate-700">Job Status *</label>
                        <select 
                          className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-950 font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                          value={jobStatus} 
                          onChange={(e) => setJobStatus(e.target.value as any)}
                        >
                          <option value="OPEN">Open (Accepting Submissions)</option>
                          <option value="CLOSED">Closed (Hidden)</option>
                        </select>
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-slate-400" />
                        Requirements (One qualification per line) *
                      </label>
                      <textarea 
                        required 
                        placeholder="B.S. in Computer Science&#10;Proficiency in Node.js & React"
                        className="w-full min-h-[100px] px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all" 
                        value={jobReqs} 
                        onChange={(e) => setJobReqs(e.target.value)} 
                      />
                    </div>

                    {/* Modal Footer Actions */}
                    <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
                      <button 
                        type="button" 
                        onClick={() => setIsJobFormOpen(false)} 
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
                        <span>{submitting ? 'Saving Job...' : 'Save Job Opening'}</span>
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
