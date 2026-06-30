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
  LogOut 
} from 'lucide-react';

interface SidebarProps {
  user: {
    name: string;
    email: string;
    role: 'SUPER_ADMIN' | 'ADMIN_CONTENT' | 'HR' | 'SALES';
  };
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

export default function Sidebar({ user }: SidebarProps) {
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
    <aside className="w-[260px] bg-slate-900 border-r border-slate-800 flex flex-col h-screen fixed top-0 left-0 z-50 text-slate-300">
      {/* Brand Header */}
      <div className="p-5 flex items-center gap-3 border-b border-slate-800">
        <div className="w-9 h-9 bg-indigo-600 rounded-lg flex items-center justify-center font-extrabold text-white text-base shrink-0">
          A
        </div>
        <div>
          <div className="font-bold text-slate-100 text-sm tracking-tight">Apex CMS</div>
          <div className="text-[10px] text-emerald-400 font-semibold tracking-wider uppercase">Production</div>
        </div>
      </div>

      {/* Navigation Area */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {menuSections.map((section) => {
          const visibleItems = section.items.filter((item) => canSee(item.roles));
          if (visibleItems.length === 0) return null;

          return (
            <div key={section.label} className="space-y-1">
              <div className="px-3 text-[10px] font-semibold text-slate-500 tracking-wider uppercase">
                {section.label}
              </div>
              <ul className="space-y-[2px]">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.url || pathname.startsWith(item.url + '/');
                  return (
                    <li key={item.url}>
                      <Link
                        href={item.url}
                        className={`flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all ${
                          isActive 
                            ? 'bg-indigo-600 text-white font-semibold' 
                            : 'hover:bg-slate-800/60 hover:text-slate-100'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.title}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </nav>

      {/* User profile footer */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600/10 text-indigo-400 border border-indigo-500/20 flex items-center justify-center text-xs font-bold shrink-0">
            {initials}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="font-semibold text-xs text-slate-200 truncate">{user.name}</span>
            <span className="text-[10px] text-slate-500 truncate capitalize">{user.role.replace(/_/g, ' ').toLowerCase()}</span>
          </div>
        </div>
        <button 
          onClick={handleLogout} 
          className="w-full flex items-center justify-center gap-2 px-3 py-1.5 border border-rose-500/20 hover:border-rose-500/40 bg-rose-500/5 hover:bg-rose-500/10 text-rose-400 rounded-md text-xs font-medium transition-all"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign out</span>
        </button>
      </div>
    </aside>
  );
}
