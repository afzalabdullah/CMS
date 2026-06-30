'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Menu, X, ChevronDown } from 'lucide-react';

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
    if (window.innerWidth < 1024) {
      e.preventDefault();
      setActiveDropdown(activeDropdown === id ? null : id);
    }
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 h-16 bg-slate-950/80 backdrop-blur-md border-b border-slate-900/60 z-50 flex items-center transition-all duration-300">
        <div className="container mx-auto px-4 max-w-6xl flex items-center justify-between w-full">
          {/* Logo brand */}
          <Link href="/" className="flex items-center gap-2 group">
            <span className="text-xl font-extrabold text-transparent bg-clip-text bg-gradient-to-tr from-indigo-500 to-sky-400 group-hover:scale-110 transition-transform duration-200">
              ⚡
            </span>
            <span className="text-base font-extrabold text-slate-100 tracking-tight">
              {companyName}
            </span>
          </Link>

          {/* Hamburger toggle */}
          <button 
            onClick={toggleMobileMenu} 
            className="lg:hidden p-1 rounded-md text-slate-400 hover:text-slate-100 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>

          {/* Desktop & Mobile Navigation wrapper */}
          <nav className={`
            lg:block absolute lg:static top-16 left-0 right-0 lg:h-auto bg-slate-950 lg:bg-transparent border-b lg:border-none border-slate-900 px-6 py-8 lg:p-0 transition-all duration-300 ${
              mobileMenuOpen ? 'block' : 'hidden'
            }
          `}>
            <ul className="flex flex-col lg:flex-row items-stretch lg:items-center gap-4 lg:gap-8 list-none">
              {menus.map((menu) => {
                const hasChildren = menu.children && menu.children.length > 0;
                return (
                  <li 
                    key={menu.id} 
                    className="relative group/item" 
                    onMouseEnter={() => hasChildren && setActiveDropdown(menu.id)} 
                    onMouseLeave={() => hasChildren && setActiveDropdown(null)}
                  >
                    {hasChildren ? (
                      <>
                        <a 
                          href={menu.url}
                          className="flex items-center justify-between lg:justify-start gap-1 text-slate-400 hover:text-slate-100 text-sm font-semibold py-2 lg:py-1 cursor-pointer transition-colors"
                          onClick={(e) => handleDropdownToggle(menu.id, e)}
                        >
                          <span>{menu.label}</span>
                          <ChevronDown className="w-4 h-4 text-slate-500 group-hover/item:rotate-180 transition-transform duration-200" />
                        </a>

                        {/* Dropdown list */}
                        <div className={`
                          lg:absolute top-full left-0 lg:-left-4 min-w-[200px] bg-slate-900 border lg:border-slate-800 rounded-lg p-2 lg:shadow-xl flex flex-col gap-1 z-50 transition-all ${
                            activeDropdown === menu.id ? 'flex' : 'hidden'
                          }
                        `}>
                          {menu.children?.map((child) => (
                            <Link 
                              key={child.id} 
                              href={child.url} 
                              target={child.openInNewTab ? '_blank' : undefined} 
                              className="px-3.5 py-2 hover:bg-slate-800 text-slate-400 hover:text-slate-100 text-xs font-semibold rounded-md transition-colors"
                              onClick={() => { setMobileMenuOpen(false); setActiveDropdown(null); }}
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
                        className="block text-slate-400 hover:text-slate-100 text-sm font-semibold py-2 lg:py-1 transition-colors"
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
      <div className="h-16 shrink-0"></div>
    </>
  );
}
