'use client';

import { useState } from 'react';
import Link from 'next/link';

interface MenuItem {
  id: string;
  label: string;
  url: string;
  openInNewTab: boolean;
  parentId: string | null;
  children?: MenuItem[];
}

interface HeaderProps {
  menus: MenuItem[];
  companyName: string;
}

export default function Header({ menus, companyName }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);

  const handleDropdownToggle = (id: string, e: React.MouseEvent) => {
    // If has children, prevent default navigation for parent link on mobile
    if (window.innerWidth < 1024) {
      e.preventDefault();
      setActiveDropdown(activeDropdown === id ? null : id);
    }
  };

  return (
    <>
      <style jsx>{`
        .header {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          height: var(--header-height);
          z-index: 1000;
          display: flex;
          align-items: center;
          background: rgba(11, 15, 25, 0.7);
          backdrop-filter: blur(12px);
          -webkit-backdrop-filter: blur(12px);
          border-bottom: 1px solid var(--surface-border);
          transition: background 0.3s ease;
        }

        .header-container {
          display: flex;
          align-items: center;
          justify-content: space-between;
          width: 100%;
        }

        .logo {
          font-size: 1.45rem;
          font-weight: 800;
          background: linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          letter-spacing: -0.03em;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .nav-list {
          display: flex;
          align-items: center;
          list-style: none;
          gap: 28px;
        }

        .nav-item {
          position: relative;
        }

        .nav-link {
          font-size: 0.95rem;
          font-weight: 550;
          color: var(--text-muted);
          padding: 8px 0;
          display: flex;
          align-items: center;
          gap: 4px;
          cursor: pointer;
        }

        .nav-link:hover {
          color: var(--text);
        }

        /* Dropdown style */
        .dropdown-menu {
          position: absolute;
          top: 100%;
          left: -20px;
          min-width: 220px;
          background: var(--surface);
          border: 1px solid var(--surface-border);
          border-radius: var(--radius-md);
          box-shadow: var(--shadow-lg);
          padding: 8px;
          display: none;
          flex-direction: column;
          gap: 4px;
        }

        .nav-item:hover .dropdown-menu {
          display: flex;
        }

        .dropdown-link {
          padding: 10px 16px;
          font-size: 0.9rem;
          color: var(--text-muted);
          border-radius: var(--radius-sm);
          font-weight: 500;
        }

        .dropdown-link:hover {
          background: var(--surface-hover);
          color: var(--text);
        }

        .mobile-toggle {
          display: none;
          background: transparent;
          border: none;
          color: var(--text);
          font-size: 1.5rem;
          cursor: pointer;
        }

        /* Chevron Icon */
        .chevron {
          width: 14px;
          height: 14px;
          transition: transform 0.2s ease;
        }

        .nav-item:hover .chevron {
          transform: rotate(180deg);
        }

        @media (max-width: 1024px) {
          .nav-list {
            position: fixed;
            top: var(--header-height);
            left: 0;
            right: 0;
            background: var(--background);
            flex-direction: column;
            padding: 32px 24px;
            gap: 16px;
            border-bottom: 1px solid var(--border);
            display: ${mobileMenuOpen ? 'flex' : 'none'};
            max-height: calc(100vh - var(--header-height));
            overflow-y: auto;
          }

          .nav-item {
            width: 100%;
          }

          .nav-link {
            width: 100%;
            justify-content: space-between;
            font-size: 1.1rem;
            padding: 12px 0;
            border-bottom: 1px solid rgba(255, 255, 255, 0.05);
          }

          .dropdown-menu {
            position: static;
            display: ${activeDropdown ? 'flex' : 'none'};
            background: rgba(0, 0, 0, 0.2);
            border: none;
            box-shadow: none;
            padding: 0 0 0 16px;
            margin-top: 8px;
          }

          .mobile-toggle {
            display: block;
          }
        }
      `}</style>

      <header className="header">
        <div className="container header-container">
          <Link href="/" className="logo">
            <span style={{ fontSize: '1.75rem', fontWeight: 800 }}>⚡</span>
            {companyName}
          </Link>

          <button className="mobile-toggle" onClick={toggleMobileMenu}>
            {mobileMenuOpen ? '✕' : '☰'}
          </button>

          <nav>
            <ul className="nav-list">
              {menus.map((menu) => {
                const hasChildren = menu.children && menu.children.length > 0;
                return (
                  <li key={menu.id} className="nav-item" onMouseEnter={() => hasChildren && setActiveDropdown(menu.id)} onMouseLeave={() => hasChildren && setActiveDropdown(null)}>
                    {hasChildren ? (
                      <>
                        <a 
                          href={menu.url}
                          className="nav-link"
                          onClick={(e) => handleDropdownToggle(menu.id, e)}
                        >
                          {menu.label}
                          <svg className="chevron" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                          </svg>
                        </a>
                        <div className="dropdown-menu" style={{ display: activeDropdown === menu.id || (window.innerWidth >= 1024 && activeDropdown === menu.id) ? 'flex' : 'none' }}>
                          {menu.children?.map((child) => (
                            <Link 
                              key={child.id} 
                              href={child.url} 
                              target={child.openInNewTab ? '_blank' : undefined} 
                              className="dropdown-link"
                              onClick={() => setMobileMenuOpen(false)}
                            >
                              {child.label}
                            </Link>
                          ))}
                        </div>
                      </>
                    ) : (
                      <Link 
                        href={menu.url} 
                        target={menu.openInNewTab ? '_blank' : undefined} 
                        className="nav-link"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {menu.label}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </header>
      <div style={{ height: 'var(--header-height)' }}></div>
    </>
  );
}
