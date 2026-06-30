'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ExternalLink, LogOut, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import Sidebar from '@/components/admin/Sidebar';

interface AdminUser {
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'ADMIN_CONTENT' | 'HR' | 'SALES';
}

interface AdminChromeProps {
  children: React.ReactNode;
  companyName: string;
  user: AdminUser;
}

const pageLabels: Record<string, string> = {
  '/admin/dashboard': 'Dashboard',
  '/admin/homepage': 'Homepage Builder',
  '/admin/pages': 'Pages',
  '/admin/menus': 'Menus',
  '/admin/blogs': 'Blog Posts',
  '/admin/services': 'Services',
  '/admin/industries': 'Industries',
  '/admin/products': 'Products',
  '/admin/careers': 'Careers',
  '/admin/inquiries': 'Inquiries',
  '/admin/media': 'Media Library',
  '/admin/settings': 'Website Settings',
};

export default function AdminChrome({ children, companyName, user }: AdminChromeProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === 'undefined') return false;
    return window.localStorage.getItem('admin-sidebar-collapsed') === 'true';
  });

  useEffect(() => {
    document.documentElement.dataset.adminNav = collapsed ? 'collapsed' : 'expanded';

    return () => {
      delete document.documentElement.dataset.adminNav;
    };
  }, [collapsed]);

  const handleToggleSidebar = () => {
    setCollapsed((current) => {
      const next = !current;
      window.localStorage.setItem('admin-sidebar-collapsed', String(next));
      return next;
    });
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/admin/login';
    } catch (error) {
      console.error('Failed to log out:', error);
    }
  };

  const pageTitle = pageLabels[pathname] || 'Admin Console';

  return (
    <>
      <Sidebar user={user} companyName={companyName} collapsed={collapsed} />

      <header className="admin-navbar">
        <div className="flex min-w-0 items-center gap-3">
          <button
            onClick={handleToggleSidebar}
            className="admin-navbar-icon"
            type="button"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="h-5 w-5" /> : <PanelLeftClose className="h-5 w-5" />}
          </button>
          <div className="min-w-0">
            <p className="admin-kicker hidden sm:block">Admin Panel</p>
            <h1 className="truncate text-base font-black tracking-tight sm:text-lg">{pageTitle}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Link href="/" target="_blank" className="admin-navbar-action">
            <ExternalLink className="h-4 w-4" />
            <span className="hidden sm:inline">View Site</span>
          </Link>
          <div className="hidden min-w-0 border-l pl-3 md:block" style={{ borderColor: 'color-mix(in srgb, var(--admin-primary, #0f766e) 14%, #e2e8f0)' }}>
            <p className="truncate text-sm font-bold">{user.name}</p>
            <p className="truncate text-[11px] font-semibold capitalize text-slate-500">
              {user.role.replace(/_/g, ' ').toLowerCase()}
            </p>
          </div>
          <button onClick={handleLogout} className="admin-navbar-icon" type="button" title="Sign out">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      <main className="admin-main">
        <div className="admin-content">{children}</div>
      </main>
    </>
  );
}
