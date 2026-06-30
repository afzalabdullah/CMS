'use client';

import { useState, useEffect } from 'react';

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
  const [error, setError] = useState<string | null>(null);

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
    setError(null);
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
      setError(err.message);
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
    setError(null);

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
      
      setIsJobFormOpen(false);
      fetchCareersData();
    } catch (err: any) {
      setError(err.message);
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
      
      setApplications(
        applications.map((app) => (app.id === id ? { ...app, status: newStatus as any } : app))
      );
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <>
      <style jsx>{`
        .header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 32px;
        }

        .title {
          font-size: 1.75rem;
          color: var(--text);
        }

        .tab-bar {
          display: flex;
          gap: 8px;
          border-bottom: 1px solid var(--border);
          margin-bottom: 32px;
        }

        .tab-btn {
          padding: 12px 24px;
          background: transparent;
          border: none;
          color: var(--text-muted);
          font-weight: 600;
          cursor: pointer;
          font-size: 0.95rem;
          border-bottom: 2px solid transparent;
        }

        .tab-btn:hover {
          color: var(--text);
        }

        .tab-btn.active {
          color: var(--primary);
          border-bottom-color: var(--primary);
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

        .table tr:hover {
          background: rgba(255, 255, 255, 0.02);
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
          max-height: 90vh;
          overflow-y: auto;
          background: var(--surface);
          border: 1px solid var(--surface-border);
          border-radius: var(--radius-lg);
          padding: 40px;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
      `}</style>

      <div className="header">
        <h1 className="title">Careers & Talent Acquisition</h1>
        {activeTab === 'JOBS' && (
          <button onClick={handleCreateNew => handleCreateJob()} className="btn btn-primary">
            ➕ Create Job Opening
          </button>
        )}
      </div>

      <div className="tab-bar">
        <button className={`tab-btn ${activeTab === 'JOBS' ? 'active' : ''}`} onClick={() => setActiveTab('JOBS')}>
          Job Openings List
        </button>
        <button className={`tab-btn ${activeTab === 'APPLICANTS' ? 'active' : ''}`} onClick={() => setActiveTab('APPLICANTS')}>
          Applicants & Resumes
        </button>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', borderRadius: 'var(--radius-sm)', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      {loading ? (
        <p style={{ color: 'var(--text-dim)' }}>Loading talent data...</p>
      ) : (
        <>
          {/* TAB 1: Job Openings */}
          {activeTab === 'JOBS' && (
            <div className="card">
              {jobs.length === 0 ? (
                <p style={{ color: 'var(--text-dim)' }}>No job openings created yet.</p>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Job Title</th>
                      <th>Department</th>
                      <th>Location</th>
                      <th>Job Type</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jobs.map((job) => (
                      <tr key={job.id}>
                        <td style={{ fontWeight: 600, color: 'var(--text)' }}>{job.title}</td>
                        <td>{job.department}</td>
                        <td>{job.location}</td>
                        <td>{job.jobType.replace('_', ' ')}</td>
                        <td>
                          <span className={`badge ${job.status === 'OPEN' ? 'badge-success' : 'badge-danger'}`}>
                            {job.status}
                          </span>
                        </td>
                        <td>
                          <button onClick={() => handleEditJob(job)} className="btn btn-outline btn-sm">Configure</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* TAB 2: Job Applicants */}
          {activeTab === 'APPLICANTS' && (
            <div className="card">
              {applications.length === 0 ? (
                <p style={{ color: 'var(--text-dim)' }}>No applications received yet.</p>
              ) : (
                <table className="table">
                  <thead>
                    <tr>
                      <th>Applicant</th>
                      <th>Target Opening</th>
                      <th>Submitted Date</th>
                      <th>CV File</th>
                      <th>Application Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((app) => (
                      <tr key={app.id}>
                        <td style={{ fontWeight: 600, color: 'var(--text)' }}>
                          {app.name}
                          <div style={{ fontSize: '0.8rem', fontWeight: 400, color: 'var(--text-dim)' }}>
                            {app.email} | {app.phone}
                          </div>
                        </td>
                        <td>
                          {app.jobOpening.title}
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>{app.jobOpening.department}</div>
                        </td>
                        <td>{new Date(app.createdAt).toLocaleDateString()}</td>
                        <td>
                          <a href={app.cvUrl} target="_blank" rel="noreferrer" className="badge badge-primary">
                            📄 Download CV
                          </a>
                        </td>
                        <td>
                          <select
                            className="form-select"
                            style={{ padding: '4px 8px', fontSize: '0.85rem' }}
                            value={app.status}
                            onChange={(e) => handleStatusChange(app.id, e.target.value)}
                          >
                            <option value="NEW">New</option>
                            <option value="SHORTLISTED">Shortlisted</option>
                            <option value="INTERVIEW">Interview</option>
                            <option value="REJECTED">Rejected</option>
                            <option value="HIRED">Hired</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </>
      )}

      {/* Create / Edit Job Modal */}
      {isJobFormOpen && (
        <div className="editor-modal">
          <div className="modal-body animate-fade-in-up">
            <h2 style={{ fontSize: '1.5rem', marginBottom: '24px', color: 'var(--text)', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
              {editingJobId ? '🔧 Edit Job Opening' : '➕ Create Job Opening'}
            </h2>

            <form onSubmit={handleSaveJob} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div className="form-grid">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Job Title *</label>
                  <input type="text" required className="form-input" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} placeholder="Senior Software Engineer" />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Department *</label>
                  <input type="text" required className="form-input" value={jobDept} onChange={(e) => setJobDept(e.target.value)} placeholder="Engineering" />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Location *</label>
                  <input type="text" required className="form-input" value={jobLoc} onChange={(e) => setJobLoc(e.target.value)} placeholder="Remote / Silicon Valley" />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Job Type *</label>
                  <select className="form-select" value={jobType} onChange={(e) => setJobType(e.target.value as any)}>
                    <option value="FULL_TIME">Full Time</option>
                    <option value="PART_TIME">Part Time</option>
                    <option value="CONTRACT">Contract</option>
                    <option value="REMOTE">Remote</option>
                  </select>
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Required Experience *</label>
                  <input type="text" required className="form-input" value={jobExp} onChange={(e) => setJobExp(e.target.value)} placeholder="3+ Years" />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Salary Range (Optional)</label>
                  <input type="text" className="form-input" value={jobSalary} onChange={(e) => setJobSalary(e.target.value)} placeholder="$80,000 - $110,000" />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 200px', gap: '20px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Job Description (HTML markup supported) *</label>
                  <textarea required className="form-textarea" style={{ minHeight: '120px' }} value={jobDesc} onChange={(e) => setJobDesc(e.target.value)} placeholder="Write details..." />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Job Status *</label>
                  <select className="form-select" value={jobStatus} onChange={(e) => setJobStatus(e.target.value as any)}>
                    <option value="OPEN">Open (Accepting Submits)</option>
                    <option value="CLOSED">Closed (Hidden)</option>
                  </select>
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Requirements (One qualification per line) *</label>
                <textarea required className="form-textarea" style={{ minHeight: '100px' }} value={jobReqs} onChange={(e) => setJobReqs(e.target.value)} placeholder="B.S. in Computer Science&#10;Proficiency in Node.js & React" />
              </div>

              <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end', marginTop: '12px' }}>
                <button type="button" onClick={() => setIsJobFormOpen(false)} className="btn btn-outline">Cancel</button>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? 'Saving...' : 'Save Job Opening'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
