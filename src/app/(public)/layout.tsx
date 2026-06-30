import { prisma } from '@/lib/prisma';
import Header from '@/components/public/Header';
import Footer from '@/components/public/Footer';
import type { Menu } from '@prisma/client';

type MenuWithChildren = Menu & {
  children: Menu[];
};

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await prisma.websiteSettings.findFirst() || {
    companyName: 'Apex Enterprises',
    email: 'info@apex.com',
    phone: '+1 555 0100',
    whatsapp: '+1 555 0100',
    address: 'Corporate Office',
    googleMapIframe: '',
    themePrimaryColor: '#0f766e',
    themeSecondaryColor: '#2563eb',
    themeBackgroundColor: '#f6f8fb',
    themeSurfaceColor: '#ffffff',
    themeTextColor: '#111827',
  };

  // Fetch active menus
  const menus = await prisma.menu.findMany({
    where: { isActive: true },
    orderBy: { order: 'asc' },
  });

  const rootMenus = menus.filter((menu) => !menu.parentId);
  const childMenus = menus.filter((menu) => menu.parentId);

  const structuredMenus: MenuWithChildren[] = rootMenus.map((parent) => ({
    ...parent,
    children: childMenus
      .filter((child) => child.parentId === parent.id)
      .sort((a, b) => a.order - b.order),
  }));

  const primary = settings.themePrimaryColor || '#0f766e';
  const secondary = settings.themeSecondaryColor || '#2563eb';
  const background = settings.themeBackgroundColor || '#f6f8fb';
  const surface = settings.themeSurfaceColor || '#ffffff';
  const text = settings.themeTextColor || '#111827';

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        :root {
          --pub-primary: ${primary};
          --pub-secondary: ${secondary};
          --pub-bg: ${background};
          --pub-surface: ${surface};
          --pub-text: ${text};
          --primary: ${primary};
          --secondary: ${secondary};
          --background: ${background};
          --background-alt: color-mix(in srgb, ${surface} 72%, ${background});
          --surface: ${surface};
          --surface-border: color-mix(in srgb, ${primary} 16%, transparent);
          --border: color-mix(in srgb, ${primary} 16%, transparent);
          --text: ${text};
          --text-muted: color-mix(in srgb, ${text} 68%, transparent);
          --text-dim: color-mix(in srgb, ${text} 46%, transparent);
          --success: #22c55e;
          --danger: #ef4444;
          --radius-sm: 0.5rem;
          --radius-md: 0.75rem;
          --radius-lg: 1rem;
          --shadow-lg: 0 24px 60px rgba(0, 0, 0, 0.16);
        }
      `}} />
      <div 
        style={{ backgroundColor: 'var(--pub-bg)', color: 'var(--pub-text)' }}
        className="min-h-screen flex flex-col font-sans"
      >
        <Header menus={structuredMenus} companyName={settings.companyName} />
        <main className="flex-1">{children}</main>
        <Footer settings={settings} />
      </div>
    </>
  );
}
