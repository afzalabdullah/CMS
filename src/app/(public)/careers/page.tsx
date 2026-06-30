import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export default async function CareersPage() {
  const jobs = await prisma.jobOpening.findMany({
    where: { status: 'OPEN' },
    orderBy: { title: 'asc' },
  });

  return (
    <>
      {/* Hero Header */}
      <section className="careers-hero">
        <div className="container">
          <h1 className="careers-title">Careers & Job Openings</h1>
          <p className="careers-subtitle">Build the future with us. Explore our corporate divisions and active talent postings below.</p>
        </div>
      </section>

      {/* Culture & Benefits */}
      <section className="section" style={{ padding: '80px 0' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2>Working at Apex Corp</h2>
            <p style={{ color: 'var(--text-muted)' }}>We look for creative problem solvers who value operational transparency and clean software structures.</p>
          </div>

          <div className="careers-culture-grid">
            <div className="careers-culture-card">
              <h3 className="careers-culture-title">🚀 Growth Trajectory</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>We encourage active learning, courses support, and internal promotional pathways across engineering divisions.</p>
            </div>

            <div className="careers-culture-card">
              <h3 className="careers-culture-title">⏱️ Flexible Hours</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Core overlap hours with remote adaptability ensure that team members preserve work-life margins.</p>
            </div>

            <div className="careers-culture-card">
              <h3 className="careers-culture-title">📈 Modern Tech Stack</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Say goodbye to legacy bloat. We use Prisma, Postgres, Next.js, and TypeScript across our active developer branches.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Active Listings */}
      <section className="section" style={{ padding: '80px 0', background: 'var(--background-alt)' }}>
        <div className="container" style={{ maxWidth: '900px' }}>
          <div style={{ textAlign: 'center', marginBottom: '32px' }}>
            <h2>Active Job Listings</h2>
            <p style={{ color: 'var(--text-muted)' }}>Find your next role below. Apply directly with your Resume PDF.</p>
          </div>

          {jobs.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-dim)', padding: '40px 0' }}>No job openings are currently active. Please check back later!</p>
          ) : (
            <div className="careers-jobs-list">
              {jobs.map((job: any) => (
                <div key={job.id} className="careers-job-card">
                  <div className="careers-job-info">
                    <h3 className="careers-job-title">{job.title}</h3>
                    <div className="careers-job-meta">
                      <span>💼 {job.department}</span>
                      <span>📍 {job.location}</span>
                      <span>⏱️ {job.jobType.replace('_', ' ')}</span>
                    </div>
                  </div>

                  <Link href={`/careers/${job.id}`} className="btn btn-primary">
                    View Details &amp; Apply
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
