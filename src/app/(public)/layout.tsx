import { prisma } from '@/lib/prisma';
import Header from '@/components/public/Header';
import Footer from '@/components/public/Footer';

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await prisma.websiteSettings.findFirst() || {
    companyName: 'Apex Enterprises',
    themePrimaryColor: '#3b82f6',
    themeSecondaryColor: '#14b8a6',
    themeBackgroundColor: '#0b0f19',
    themeSurfaceColor: '#1f2937',
    themeTextColor: '#f9fafb',
  };

  // Fetch active menus
  const menus = await prisma.menu.findMany({
    where: { isActive: true },
    orderBy: { order: 'asc' },
  });

  const rootMenus = menus.filter((m: any) => !m.parentId);
  const childMenus = menus.filter((m: any) => m.parentId);

  const structuredMenus = rootMenus.map((parent: any) => ({
    ...parent,
    children: childMenus
      .filter((child: any) => child.parentId === parent.id)
      .sort((a: any, b: any) => a.order - b.order),
  }));

  const primary = settings.themePrimaryColor || '#3b82f6';
  const secondary = settings.themeSecondaryColor || '#14b8a6';
  const background = settings.themeBackgroundColor || '#0b0f19';
  const surface = settings.themeSurfaceColor || '#1f2937';
  const text = settings.themeTextColor || '#f9fafb';

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        :root {
          --pub-primary: ${primary};
          --pub-secondary: ${secondary};
          --pub-bg: ${background};
          --pub-surface: ${surface};
          --pub-text: ${text};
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
