import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function AdminDashboardPage() {
  const session = await getSession();
  
  if (!session) {
    redirect('/admin/login');
  }

  const role = session.role;
  const isSuperOrContent = role === 'SUPER_ADMIN' || role === 'ADMIN_CONTENT';
  const isHR = role === 'HR' || role === 'SUPER_ADMIN';
  const isSales = role === 'SALES' || role === 'SUPER_ADMIN';

  // Run counts queries in parallel
  const [
    totalPages,
    totalBlogs,
    totalServices,
    totalJobs,
    totalApplications,
    totalInquiries,
    recentInquiries,
    recentApplications,
  ] = await Promise.all([
    isSuperOrContent ? prisma.page.count() : Promise.resolve(0),
    isSuperOrContent ? prisma.blog.count() : Promise.resolve(0),
    isSuperOrContent ? prisma.service.count() : Promise.resolve(0),
    isHR ? prisma.jobOpening.count() : Promise.resolve(0),
    isHR ? prisma.jobApplication.count() : Promise.resolve(0),
    isSales ? prisma.contactInquiry.count() : Promise.resolve(0),
    isSales
      ? prisma.contactInquiry.findMany({ take: 5, orderBy: { createdAt: 'desc' } })
      : Promise.resolve([]),
    isHR
      ? prisma.jobApplication.findMany({
          take: 5,
          include: { jobOpening: true },
          orderBy: { createdAt: 'desc' },
        })
      : Promise.resolve([]),
  ]);

  return (
    <>
      <div className="dash-header">
        <div>
          <h1 className="dash-welcome-title">Welcome Back, {session.name}</h1>
          <p className="dash-date-display">Today is {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <span className="badge badge-success" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
          Portal Online
        </span>
      </div>

      {/* Metric Cards Grid */}
      <div className="dash-metrics-grid">
        {isSuperOrContent && (
          <>
            <div className="dash-metric-card">
              <span className="dash-metric-label">Total Pages</span>
              <div className="dash-metric-value">{totalPages}</div>
            </div>
            <div className="dash-metric-card">
              <span className="dash-metric-label">Total Blogs</span>
              <div className="dash-metric-value">{totalBlogs}</div>
            </div>
            <div className="dash-metric-card">
              <span className="dash-metric-label">Active Services</span>
              <div className="dash-metric-value">{totalServices}</div>
            </div>
          </>
        )}

        {isHR && (
          <>
            <div className="dash-metric-card">
              <span className="dash-metric-label">Active Jobs</span>
              <div className="dash-metric-value">{totalJobs}</div>
            </div>
            <div className="dash-metric-card">
              <span className="dash-metric-label">Job Applications</span>
              <div className="dash-metric-value">{totalApplications}</div>
            </div>
          </>
        )}

        {isSales && (
          <div className="dash-metric-card">
            <span className="dash-metric-label">Contact Inquiries</span>
            <div className="dash-metric-value">{totalInquiries}</div>
          </div>
        )}
      </div>

      {/* Recent submissions lists */}
      <div className="dash-sections-layout">
        {/* Sales/Recent Inquiries Section */}
        {isSales && (
          <div className="dash-list-card">
            <div className="dash-list-header">
              <h2 className="dash-list-title">Recent Contact Inquiries</h2>
              <Link href="/admin/inquiries" className="badge badge-primary">
                View All
              </Link>
            </div>

            {recentInquiries.length === 0 ? (
              <p style={{ color: 'var(--text-dim)', textAlign: 'center', padding: '24px 0' }}>No inquiries received yet.</p>
            ) : (
              <ul className="dash-data-list">
                {recentInquiries.map((inquiry: any) => (
                  <li key={inquiry.id} className="dash-list-item">
                    <div className="dash-item-info">
                      <span className="dash-item-title">{inquiry.subject}</span>
                      <span className="dash-item-subtitle">From: {inquiry.name} ({inquiry.email})</span>
                    </div>
                    <span className={`badge ${inquiry.status === 'NEW' ? 'badge-danger' : 'badge-success'}`}>
                      {inquiry.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* HR/Recent Applications Section */}
        {isHR && (
          <div className="dash-list-card">
            <div className="dash-list-header">
              <h2 className="dash-list-title">Recent Job Applications</h2>
              <Link href="/admin/careers" className="badge badge-primary">
                View All
              </Link>
            </div>

            {recentApplications.length === 0 ? (
              <p style={{ color: 'var(--text-dim)', textAlign: 'center', padding: '24px 0' }}>No job applications received yet.</p>
            ) : (
              <ul className="dash-data-list">
                {recentApplications.map((app: any) => (
                  <li key={app.id} className="dash-list-item">
                    <div className="dash-item-info">
                      <span className="dash-item-title">{app.name}</span>
                      <span className="dash-item-subtitle">For: {app.jobOpening.title}</span>
                    </div>
                    <span className="badge badge-primary">
                      {app.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </>
  );
}
