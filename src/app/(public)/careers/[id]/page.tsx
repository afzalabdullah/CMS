import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import ApplyForm from '@/components/public/ApplyForm';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage(context: Props) {
  const { id } = await context.params;

  const job = await prisma.jobOpening.findUnique({
    where: { id },
  });

  if (!job || job.status === 'CLOSED') {
    notFound();
  }

  return (
    <>
      {/* Hero */}
      <section className="job-detail-hero">
        <div className="container">
          <h1 className="job-detail-title">{job.title}</h1>
          <div className="job-detail-meta">
            <span>💼 Department: {job.department}</span>
            <span>📍 Location: {job.location}</span>
            <span>⏱️ Job Type: {job.jobType.replace('_', ' ')}</span>
            <span>🎓 Experience Required: {job.experience}</span>
            {job.salaryRange && <span>💰 Range: {job.salaryRange}</span>}
          </div>
        </div>
      </section>

      {/* Main Layout Grid */}
      <section className="section" style={{ padding: '80px 0' }}>
        <div className="container">
          <div className="job-detail-grid">
            
            {/* Left Content */}
            <div className="job-detail-content">
              <div>
                <h2 style={{ fontSize: '1.5rem', marginBottom: '20px', color: 'var(--text)' }}>Role Description</h2>
                <div 
                  style={{ color: 'var(--text-muted)', fontSize: '1.05rem', lineHeight: '1.8' }}
                  dangerouslySetInnerHTML={{ __html: job.description }} 
                />
              </div>

              {job.requirements && job.requirements.length > 0 && (
                <div>
                  <h2 style={{ fontSize: '1.5rem', marginBottom: '16px', color: 'var(--text)' }}>Required Qualifications</h2>
                  <ul className="job-detail-requirements-list">
                    {job.requirements.map((req: string, i: number) => (
                      <li key={i} className="job-detail-req-item">
                        <span className="job-detail-req-bullet">&bull;</span>
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Right Application Form Sidebar */}
            <div className="job-detail-form-sidebar">
              <h3 style={{ fontSize: '1.25rem', color: 'var(--text)', marginBottom: '16px', borderBottom: '1px solid var(--border)', paddingBottom: '12px' }}>
                Quick Application Form
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
                Please fill in your details and attach your CV file (up to 10MB PDF). Our HR branch will review within 3 business days.
              </p>
              <ApplyForm jobId={job.id} />
            </div>

          </div>
        </div>
      </section>
    </>
  );
}
