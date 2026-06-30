'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Lock, Mail, Loader2, ShieldCheck } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || 'Invalid credentials');
      }

      toast.success('Successfully authenticated!');
      router.push('/admin/dashboard');
      router.refresh();
    } catch (err: unknown) {
      console.error(err);
      toast.error(err instanceof Error ? err.message : 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-shell min-h-screen font-sans">
      <div className="grid min-h-screen lg:grid-cols-[1.1fr_0.9fr]">
        <section className="relative hidden overflow-hidden p-10 text-white lg:flex lg:flex-col lg:justify-between" style={{ backgroundColor: 'color-mix(in srgb, var(--admin-primary, #0f766e) 30%, #0f172a)' }}>
          <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, color-mix(in srgb, var(--admin-primary, #0f766e) 42%, transparent), transparent 34%), linear-gradient(45deg, color-mix(in srgb, var(--admin-secondary, #2563eb) 30%, transparent), transparent 42%)' }} />
          <div className="relative">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg text-sm font-black" style={{ backgroundColor: 'var(--admin-surface, #ffffff)', color: 'var(--admin-primary, #0f766e)' }}>
                A
              </div>
              <div>
                <div className="text-sm font-black tracking-tight">Apex CMS</div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em]" style={{ color: 'color-mix(in srgb, var(--admin-primary, #0f766e) 28%, white)' }}>
                  <ShieldCheck className="h-3 w-3" />
                  Secured Admin
                </div>
              </div>
            </div>
          </div>

          <div className="relative max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-white/65">Enterprise Website Operations</p>
            <h1 className="mt-4 text-5xl font-black leading-tight tracking-tight">
              Manage every page, lead, job, and campaign from one focused console.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-white/75">
              Content, media, products, services, careers, and inquiries stay organized behind a role-based control center.
            </p>
          </div>

          <div className="relative grid grid-cols-3 gap-3">
            {['Content', 'Careers', 'Inquiries'].map((item) => (
              <div key={item} className="rounded-lg border border-white/10 bg-white/10 p-4 backdrop-blur">
                <div className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">{item}</div>
                <div className="mt-3 h-1.5 rounded-full bg-white/20">
                  <div
                    className="h-full rounded-full bg-emerald-300"
                    style={{ width: item === 'Content' ? '86%' : item === 'Careers' ? '64%' : '72%' }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-6 lg:px-12">
          <div className="w-full max-w-md">
            <div className="mb-8 lg:hidden">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg text-sm font-black text-white" style={{ backgroundColor: 'var(--admin-primary, #0f766e)' }}>
                A
              </div>
              <h1 className="text-3xl font-black tracking-tight" style={{ color: 'var(--admin-text, #111827)' }}>Apex CMS</h1>
              <p className="mt-1 text-sm text-slate-500">Enterprise content management console</p>
            </div>

            <div className="admin-card p-6 sm:p-8">
              <div className="mb-7">
                <p className="admin-kicker">Admin Access</p>
                <h2 className="mt-2 text-2xl font-black tracking-tight text-slate-950">Welcome back</h2>
                <p className="mt-1 text-sm text-slate-500">Sign in to manage the website content.</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="admin-label mb-2 block">Email Address</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <Mail className="h-4 w-4" />
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="admin-field pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="admin-label mb-2 block">Password</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                      <Lock className="h-4 w-4" />
                    </span>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      className="admin-field pl-10"
                    />
                  </div>
                </div>

                <button type="submit" disabled={loading} className="admin-button-primary w-full">
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Signing in...</span>
                    </>
                  ) : (
                    <span>Sign in</span>
                  )}
                </button>
              </form>
            </div>

            <p className="mt-6 text-center text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
              Apex CMS - Enterprise Content Management
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
