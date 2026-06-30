import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { 
  FileText, 
  Newspaper, 
  Briefcase, 
  Users, 
  Mail, 
  ArrowUpRight 
} from 'lucide-react';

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
    <div className="space-y-8 animate-fade-in">
      {/* Dashboard Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Welcome back, {session.name}</h1>
          <p className="text-sm text-slate-500 mt-1">
            Today is {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            Portal Online
          </span>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isSuperOrContent && (
          <>
            {/* Total Pages */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Total Pages</span>
                <span className="text-3xl font-extrabold text-slate-900 block">{totalPages}</span>
              </div>
              <div className="w-12 h-12 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6" />
              </div>
            </div>

            {/* Total Blogs */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Total Blogs</span>
                <span className="text-3xl font-extrabold text-slate-900 block">{totalBlogs}</span>
              </div>
              <div className="w-12 h-12 bg-violet-50 border border-violet-100 text-violet-600 rounded-lg flex items-center justify-center shrink-0">
                <Newspaper className="w-6 h-6" />
              </div>
            </div>

            {/* Active Services */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Active Services</span>
                <span className="text-3xl font-extrabold text-slate-900 block">{totalServices}</span>
              </div>
              <div className="w-12 h-12 bg-sky-50 border border-sky-100 text-sky-600 rounded-lg flex items-center justify-center shrink-0">
                <Briefcase className="w-6 h-6" />
              </div>
            </div>
          </>
        )}

        {isHR && (
          <>
            {/* Active Jobs */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Active Jobs</span>
                <span className="text-3xl font-extrabold text-slate-900 block">{totalJobs}</span>
              </div>
              <div className="w-12 h-12 bg-teal-50 border border-teal-100 text-teal-600 rounded-lg flex items-center justify-center shrink-0">
                <Briefcase className="w-6 h-6" />
              </div>
            </div>

            {/* Job Applications */}
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Job Applications</span>
                <span className="text-3xl font-extrabold text-slate-900 block">{totalApplications}</span>
              </div>
              <div className="w-12 h-12 bg-amber-50 border border-amber-100 text-amber-600 rounded-lg flex items-center justify-center shrink-0">
                <Users className="w-6 h-6" />
              </div>
            </div>
          </>
        )}

        {isSales && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block">Contact Inquiries</span>
              <span className="text-3xl font-extrabold text-slate-900 block">{totalInquiries}</span>
            </div>
            <div className="w-12 h-12 bg-rose-50 border border-rose-100 text-rose-600 rounded-lg flex items-center justify-center shrink-0">
              <Mail className="w-6 h-6" />
            </div>
          </div>
        )}
      </div>

      {/* Recent Submission Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sales Inquiries */}
        {isSales && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col min-w-0">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Recent Inquiries</h2>
              <Link 
                href="/admin/inquiries" 
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100/80 px-2.5 py-1 rounded-md transition-all"
              >
                <span>View All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentInquiries.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-10">No inquiries received yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100 -my-2">
                {recentInquiries.map((inquiry: any) => (
                  <li key={inquiry.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0 flex flex-col">
                      <span className="text-sm font-semibold text-slate-900 truncate">{inquiry.subject}</span>
                      <span className="text-xs text-slate-500 truncate mt-0.5">From: {inquiry.name} ({inquiry.email})</span>
                    </div>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold tracking-wider uppercase shrink-0 ${
                      inquiry.status === 'NEW' 
                        ? 'bg-rose-50 text-rose-600 border border-rose-100' 
                        : 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                    }`}>
                      {inquiry.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* HR Job Applications */}
        {isHR && (
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col min-w-0">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <h2 className="text-base font-bold text-slate-900 tracking-tight">Recent Job Applications</h2>
              <Link 
                href="/admin/careers" 
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 bg-indigo-50 hover:bg-indigo-100/80 px-2.5 py-1 rounded-md transition-all"
              >
                <span>View All</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {recentApplications.length === 0 ? (
              <p className="text-slate-400 text-sm text-center py-10">No job applications received yet.</p>
            ) : (
              <ul className="divide-y divide-slate-100 -my-2">
                {recentApplications.map((app: any) => (
                  <li key={app.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0 flex flex-col">
                      <span className="text-sm font-semibold text-slate-900 truncate">{app.name}</span>
                      <span className="text-xs text-slate-500 truncate mt-0.5">For job position: {app.jobOpening.title}</span>
                    </div>
                    <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-bold bg-indigo-50 text-indigo-600 border border-indigo-100 tracking-wider uppercase shrink-0">
                      {app.status}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
