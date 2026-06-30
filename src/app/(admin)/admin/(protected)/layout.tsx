import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import AdminChrome from '@/components/admin/AdminChrome';

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  const settings = await prisma.websiteSettings.findFirst();

  return (
    <div className="admin-shell font-sans">
      <AdminChrome user={session} companyName={settings?.companyName || 'Apex CMS'}>
        {children}
      </AdminChrome>
    </div>
  );
}
