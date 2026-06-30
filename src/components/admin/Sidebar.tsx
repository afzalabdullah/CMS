'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  Home, 
  Link2, 
  FileText, 
  Briefcase, 
  Factory, 
  Package, 
  Newspaper, 
  Users, 
  Mail, 
  Image as ImageIcon, 
  Settings, 
  LogOut,
  ShieldCheck
} from 'lucide-react';

interface SidebarProps {
  user: {
    name: string;
    email: string;
    role: 'SUPER_ADMIN' | 'ADMIN_CONTENT' | 'HR' | 'SALES';
  };
  companyName: string;
  collapsed: boolean;
}

const menuSections = [
  {
    label: 'MAIN',
    items: [
      { title: 'Dashboard', url: '/admin/dashboard', icon: LayoutDashboard, roles: ['*'] },
    ],
  },
  {
    label: 'CONTENT',
    items: [
      { title: 'Homepage', url: '/admin/homepage', icon: Home, roles: ['ADMIN_CONTENT'] },
      { title: 'Pages', url: '/admin/pages', icon: FileText, roles: ['ADMIN_CONTENT'] },
      { title: 'Menus', url: '/admin/menus', icon: Link2, roles: ['ADMIN_CONTENT'] },
      { title: 'Blog Posts', url: '/admin/blogs', icon: Newspaper, roles: ['ADMIN_CONTENT'] },
    ],
  },
  {
    label: 'CATALOG',
    items: [
      { title: 'Services', url: '/admin/services', icon: Briefcase, roles: ['ADMIN_CONTENT'] },
      { title: 'Industries', url: '/admin/industries', icon: Factory, roles: ['ADMIN_CONTENT'] },
      { title: 'Products', url: '/admin/products', icon: Package, roles: ['ADMIN_CONTENT'] },
    ],
  },
  {
    label: 'PEOPLE',
    items: [
      { title: 'Careers', url: '/admin/careers', icon: Users, roles: ['HR'] },
      { title: 'Inquiries', url: '/admin/inquiries', icon: Mail, roles: ['SALES'] },
    ],
  },
  {
    label: 'SYSTEM',
    items: [
      { title: 'Media', url: '/admin/media', icon: ImageIcon, roles: ['ADMIN_CONTENT'] },
      { title: 'Settings', url: '/admin/settings', icon: Settings, roles: ['ADMIN_CONTENT'] },
    ],
  },
];

export default function Sidebar({ user, companyName, collapsed }: SidebarProps) {
  const pathname = usePathname();

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/admin/login';
    } catch (error) {
      console.error('Failed to log out:', error);
    }
  };

  const canSee = (roles: string[]) =>
    roles.includes('*') || roles.includes(user.role) || user.role === 'SUPER_ADMIN';

  const initials = user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  return (
    <aside
      className={`admin-sidebar ${
        collapsed ? 'lg:w-[84px]' : 'lg:w-[260px]'
      }`}
    >
      <div className="flex items-center justify-between gap-3 border-b px-4 py-4" style={{ borderColor: 'color-mix(in srgb, var(--admin-primary, #0f766e) 12%, #e2e8f0)' }}>
        <Link href="/admin/dashboard" className={`flex min-w-0 items-center gap-3 ${collapsed ? 'lg:justify-center' : ''}`}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-sm font-black text-white shadow-sm" style={{ backgroundColor: 'var(--admin-primary, #0f766e)' }}>
            A
          </div>
          <div className={`min-w-0 ${collapsed ? 'lg:hidden' : ''}`}>
            <div className="truncate text-sm font-black tracking-tight">{companyName}</div>
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: 'var(--admin-primary, #0f766e)' }}>
              <ShieldCheck className="h-3 w-3" />
              Production
            </div>
          </div>
        </Link>
      </div>

      <nav className={`flex-1 overflow-y-auto px-3 py-4 ${collapsed ? 'lg:px-2' : ''}`}>
        {menuSections.map((section) => {
          const visibleItems = section.items.filter((item) => canSee(item.roles));
          if (visibleItems.length === 0) return null;

          return (
            <div key={section.label} className={`mb-5 space-y-1 ${collapsed ? 'lg:w-full' : ''}`}>
              <div className={`px-3 text-[10px] font-black uppercase tracking-[0.18em] text-slate-400 ${collapsed ? 'lg:text-center lg:px-0' : ''}`}>
                {section.label}
              </div>
              <ul className={`space-y-1 ${collapsed ? 'lg:w-full' : ''}`}>
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.url || pathname.startsWith(item.url + '/');
                  return (
                    <li key={item.url}>
                      <Link
                        href={item.url}
                        title={collapsed ? item.title : undefined}
                        className={`flex h-10 items-center gap-2 rounded-lg px-3 text-xs font-bold transition lg:w-full ${
                          collapsed ? 'lg:justify-center lg:px-0' : ''
                        }`}
                        style={{
                          backgroundColor: isActive ? 'var(--admin-primary, #0f766e)' : 'transparent',
                          border: isActive ? '1px solid transparent' : '1px solid transparent',
                          color: isActive ? '#ffffff' : 'color-mix(in srgb, var(--admin-text, #111827) 76%, #64748b)',
                          boxShadow: isActive ? '0 1px 2px rgba(15, 23, 42, 0.12)' : undefined,
                        }}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className={`whitespace-nowrap ${collapsed ? 'lg:hidden' : ''}`}>{item.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      <div className="hidden border-t p-4 lg:block" style={{ borderColor: 'color-mix(in srgb, var(--admin-primary, #0f766e) 12%, #e2e8f0)', backgroundColor: 'color-mix(in srgb, var(--admin-primary, #0f766e) 4%, transparent)' }}>
        <div className={`mb-3 flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border bg-white text-xs font-black shadow-sm" style={{ borderColor: 'color-mix(in srgb, var(--admin-primary, #0f766e) 18%, #e2e8f0)', color: 'var(--admin-primary, #0f766e)' }}>
            {initials}
          </div>
          <div className={`flex min-w-0 flex-col ${collapsed ? 'lg:hidden' : ''}`}>
            <span className="truncate text-sm font-bold">{user.name}</span>
            <span className="truncate text-[11px] font-semibold capitalize text-slate-500">{user.role.replace(/_/g, ' ').toLowerCase()}</span>
          </div>
        </div>
        <button 
          onClick={handleLogout} 
          className={`admin-button-secondary w-full text-xs ${collapsed ? 'lg:px-0' : ''}`}
          title="Sign out"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span className={collapsed ? 'lg:hidden' : ''}>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
