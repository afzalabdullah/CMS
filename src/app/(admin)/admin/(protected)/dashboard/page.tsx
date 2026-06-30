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
  ArrowUpRight,
  Activity,
  Globe2,
  ShieldCheck,
} from 'lucide-react';

type RecentInquiry = {
  id: string;
  subject: string;
  name: string;
  email: string;
  status: string;
};

type RecentApplication = {
  id: string;
  name: string;
  status: string;
  jobOpening: {
    title: string;
  };
};

export default async function AdminDashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  const role = session.role;
  const isSuperOrContent = role === 'SUPER_ADMIN' || role === 'ADMIN_CONTENT';
  const isHR = role === 'HR' || role === 'SUPER_ADMIN';
  const isSales = role === 'SALES' || role === 'SUPER_ADMIN';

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

  const inquiryItems = recentInquiries as RecentInquiry[];
  const applicationItems = recentApplications as RecentApplication[];

  const metrics = [
    isSuperOrContent && {
      label: 'Total Pages',
      value: totalPages,
      description: 'CMS-managed static and dynamic pages',
      icon: FileText,
      tone: 'bg-slate-950 text-white',
    },
    isSuperOrContent && {
      label: 'Blog Posts',
      value: totalBlogs,
      description: 'News, articles, and publishing assets',
      icon: Newspaper,
      tone: 'bg-indigo-50 text-indigo-700',
    },
    isSuperOrContent && {
      label: 'Services',
      value: totalServices,
      description: 'Capabilities visible on the website',
      icon: Briefcase,
      tone: 'bg-sky-50 text-sky-700',
    },
    isHR && {
      label: 'Open Jobs',
      value: totalJobs,
      description: 'Career roles managed by HR',
      icon: Briefcase,
      tone: 'bg-emerald-50 text-emerald-700',
    },
    isHR && {
      label: 'Applications',
      value: totalApplications,
      description: 'Candidate submissions in pipeline',
      icon: Users,
      tone: 'bg-amber-50 text-amber-700',
    },
    isSales && {
      label: 'Inquiries',
      value: totalInquiries,
      description: 'Contact and sales conversations',
      icon: Mail,
      tone: 'bg-rose-50 text-rose-700',
    },
  ].filter(Boolean) as Array<{
    label: string;
    value: number;
    description: string;
    icon: typeof FileText;
    tone: string;
  }>;

  const shortcuts = [
    isSuperOrContent && { label: 'Edit homepage', href: '/admin/homepage', icon: Globe2 },
    isSuperOrContent && { label: 'Manage media', href: '/admin/media', icon: FileText },
    isHR && { label: 'Review careers', href: '/admin/careers', icon: Users },
    isSales && { label: 'Open inquiries', href: '/admin/inquiries', icon: Mail },
  ].filter(Boolean) as Array<{ label: string; href: string; icon: typeof FileText }>;

  return (
    <div className="admin-page">
      <section className="admin-page-header">
        <div className="flex items-start gap-4">
          <div className="admin-icon-box">
            <Activity className="h-5 w-5" />
          </div>
          <div>
            <p className="admin-kicker">Command Center</p>
            <h1 className="admin-title">Welcome back, {session.name}</h1>
            <p className="admin-subtitle">
              Today is {new Date().toLocaleDateString(undefined, {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}. Your role controls the website areas shown below.
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-black uppercase tracking-[0.14em] text-emerald-700">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          Portal Online
        </span>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <article key={metric.label} className="admin-card-soft p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-500">{metric.label}</p>
                  <p className="mt-3 text-4xl font-black tracking-tight text-slate-950">{metric.value}</p>
                  <p className="mt-2 text-sm leading-6 text-slate-500">{metric.description}</p>
                </div>
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg ${metric.tone}`}>
                  <Icon className="h-5 w-5" />
                </div>
              </div>
            </article>
          );
        })}
      </section>

      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1fr_360px]">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {isSales && (
            <div className="admin-card overflow-hidden">
              <div className="admin-section-head">
                <div>
                  <h2 className="text-base font-black text-slate-950">Recent Inquiries</h2>
                  <p className="text-sm text-slate-500">Newest contact and sales messages.</p>
                </div>
                <Link href="/admin/inquiries" className="admin-button-secondary min-h-9 px-3 text-xs">
                  <span>View</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {inquiryItems.length === 0 ? (
                <div className="admin-empty">
                  <Mail className="h-8 w-8 text-slate-300" />
                  <p className="text-sm font-semibold">No inquiries received yet.</p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {inquiryItems.map((inquiry) => (
                    <li key={inquiry.id} className="flex items-center justify-between gap-4 px-5 py-4">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-950">{inquiry.subject}</p>
                        <p className="mt-1 truncate text-xs text-slate-500">
                          {inquiry.name} - {inquiry.email}
                        </p>
                      </div>
                      <span className={`admin-badge shrink-0 ${inquiry.status === 'NEW' ? 'border-rose-200 bg-rose-50 text-rose-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}>
                        {inquiry.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {isHR && (
            <div className="admin-card overflow-hidden">
              <div className="admin-section-head">
                <div>
                  <h2 className="text-base font-black text-slate-950">Recent Applications</h2>
                  <p className="text-sm text-slate-500">Latest candidates submitted through careers.</p>
                </div>
                <Link href="/admin/careers" className="admin-button-secondary min-h-9 px-3 text-xs">
                  <span>View</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {applicationItems.length === 0 ? (
                <div className="admin-empty">
                  <Users className="h-8 w-8 text-slate-300" />
                  <p className="text-sm font-semibold">No job applications received yet.</p>
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {applicationItems.map((app) => (
                    <li key={app.id} className="flex items-center justify-between gap-4 px-5 py-4">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-slate-950">{app.name}</p>
                        <p className="mt-1 truncate text-xs text-slate-500">For {app.jobOpening.title}</p>
                      </div>
                      <span className="admin-badge shrink-0 border-indigo-200 bg-indigo-50 text-indigo-700">
                        {app.status}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </div>

        <aside className="admin-card-soft p-5">
          <div className="flex items-center gap-3">
            <div className="admin-icon-box h-10 w-10">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-950">Admin Shortcuts</h2>
              <p className="text-sm text-slate-500">Jump into your allowed work areas.</p>
            </div>
          </div>
          <div className="mt-5 grid gap-2">
            {shortcuts.map((shortcut) => {
              const Icon = shortcut.icon;
              return (
                <Link key={shortcut.href} href={shortcut.href} className="admin-button-secondary justify-between">
                  <span className="inline-flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {shortcut.label}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-slate-400" />
                </Link>
              );
            })}
          </div>
        </aside>
      </section>
    </div>
  );
}
