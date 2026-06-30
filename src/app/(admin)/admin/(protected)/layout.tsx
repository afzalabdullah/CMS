import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/admin/Sidebar';

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();

  if (!session) {
    redirect('/admin/login');
  }

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: `
        .admin-shell {
          display: flex;
          height: 100vh;
          width: 100vw;
          overflow: hidden;
          background: #f1f5f9;

          /* Override ALL original dark-theme variables to light-theme */
          --background: #f1f5f9;
          --background-alt: #ffffff;
          --surface: #ffffff;
          --surface-hover: #f8fafc;
          --surface-border: #e2e8f0;
          --text: #0f172a;
          --text-muted: #64748b;
          --text-dim: #94a3b8;
          --border: #e2e8f0;
          --primary: #6366f1;
          --primary-hover: #4f46e5;
          --primary-glow: rgba(99, 102, 241, 0.08);
          --secondary: #8b5cf6;
          --secondary-hover: #7c3aed;
          --success: #22c55e;
          --warning: #f59e0b;
          --danger: #ef4444;
          --radius-sm: 6px;
          --radius-md: 8px;
          --radius-lg: 12px;
          --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.04);
          --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.07);
          --shadow-lg: 0 10px 25px rgba(0, 0, 0, 0.08);
          --shadow-glow: 0 0 20px rgba(99, 102, 241, 0.15);
        }
        .admin-content-area {
          flex: 1;
          margin-left: 260px;
          height: 100vh;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 32px 40px 60px;
          background: #f1f5f9;
        }
        .admin-content-area::-webkit-scrollbar {
          width: 6px;
        }
        .admin-content-area::-webkit-scrollbar-track {
          background: transparent;
        }
        .admin-content-area::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 3px;
        }
        .admin-content-area::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}} />
      <div className="admin-shell">
        <Sidebar user={session} />
        <main className="admin-content-area">
          {children}
        </main>
      </div>
    </>
  );
}
