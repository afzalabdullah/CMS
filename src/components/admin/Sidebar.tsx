'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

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
      { title: 'Dashboard', url: '/admin/dashboard', icon: '📊', roles: ['*'] },
    ],
  },
  {
    label: 'CONTENT',
    items: [
      { title: 'Homepage', url: '/admin/homepage', icon: '🏠', roles: ['ADMIN_CONTENT'] },
      { title: 'Pages', url: '/admin/pages', icon: '📄', roles: ['ADMIN_CONTENT'] },
      { title: 'Menus', url: '/admin/menus', icon: '🔗', roles: ['ADMIN_CONTENT'] },
      { title: 'Blog Posts', url: '/admin/blogs', icon: '📰', roles: ['ADMIN_CONTENT'] },
    ],
  },
  {
    label: 'CATALOG',
    items: [
      { title: 'Services', url: '/admin/services', icon: '💼', roles: ['ADMIN_CONTENT'] },
      { title: 'Industries', url: '/admin/industries', icon: '🏭', roles: ['ADMIN_CONTENT'] },
      { title: 'Products', url: '/admin/products', icon: '📦', roles: ['ADMIN_CONTENT'] },
    ],
  },
  {
    label: 'PEOPLE',
    items: [
      { title: 'Careers', url: '/admin/careers', icon: '👥', roles: ['HR'] },
      { title: 'Inquiries', url: '/admin/inquiries', icon: '✉️', roles: ['SALES'] },
    ],
  },
  {
    label: 'SYSTEM',
    items: [
      { title: 'Media', url: '/admin/media', icon: '🖼️', roles: ['ADMIN_CONTENT'] },
      { title: 'Settings', url: '/admin/settings', icon: '⚙️', roles: ['ADMIN_CONTENT'] },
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
    <aside className="cms-sidebar">
      {/* Brand */}
      <div className="cms-sidebar-brand">
        <div className="cms-sidebar-brand-icon">A</div>
        <div>
          <div className="cms-sidebar-brand-name">Apex CMS</div>
          <div className="cms-sidebar-brand-env">Production</div>
        </div>
      </div>

      {/* Scrollable nav area */}
      <nav className="cms-sidebar-nav">
        {menuSections.map((section) => {
          const visibleItems = section.items.filter((item) => canSee(item.roles));
          if (visibleItems.length === 0) return null;

          return (
            <div key={section.label} className="cms-sidebar-section">
              <div className="cms-sidebar-section-label">{section.label}</div>
              <ul className="cms-sidebar-menu">
                {visibleItems.map((item) => {
                  const isActive = pathname === item.url || pathname.startsWith(item.url + '/');
                  return (
                    <li key={item.url}>
                      <Link
                        href={item.url}
                        className={`cms-sidebar-link ${isActive ? 'active' : ''}`}
                      >
                        <span className="cms-sidebar-link-icon">{item.icon}</span>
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

      {/* User footer */}
      <div className="cms-sidebar-user">
        <div className="cms-sidebar-user-row">
          <div className="cms-sidebar-avatar">{initials}</div>
          <div className="cms-sidebar-user-info">
            <span className="cms-sidebar-user-name">{user.name}</span>
            <span className="cms-sidebar-user-role">{user.role.replace(/_/g, ' ')}</span>
          </div>
        </div>
        <button onClick={handleLogout} className="cms-sidebar-logout">
          Sign out
        </button>
      </div>
    </aside>
  );
}
