import { prisma } from '@/lib/prisma';

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const settings = await prisma.websiteSettings.findFirst();
  const primary = settings?.themePrimaryColor || '#0f766e';
  const secondary = settings?.themeSecondaryColor || '#2563eb';
  const background = settings?.themeBackgroundColor || '#f6f8fb';
  const surface = settings?.themeSurfaceColor || '#ffffff';
  const text = settings?.themeTextColor || '#111827';

  return (
    <div
      style={{
        '--admin-primary': primary,
        '--admin-secondary': secondary,
        '--admin-bg': background,
        '--admin-surface': surface,
        '--admin-text': text,
      } as React.CSSProperties}
    >
      {children}
    </div>
  );
}
