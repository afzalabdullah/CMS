import { BriefcaseBusiness, Clock3, GraduationCap, MapPin, Wallet } from 'lucide-react';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import ApplyForm from '@/components/public/ApplyForm';

interface Props {
  params: Promise<{ id: string }>;
}

export default async function JobDetailPage(context: Props) {
  const { id } = await context.params;

  const job = await prisma.jobOpening.findUnique({
    where: { id },
  });

  if (!job || job.status === 'CLOSED') {
    notFound();
  }

  const meta = [
    { label: 'Department', value: job.department, icon: BriefcaseBusiness },
    { label: 'Location', value: job.location, icon: MapPin },
    { label: 'Job Type', value: job.jobType.replace('_', ' '), icon: Clock3 },
    { label: 'Experience', value: job.experience, icon: GraduationCap },
    ...(job.salaryRange ? [{ label: 'Range', value: job.salaryRange, icon: Wallet }] : []),
  ];

  return (
    <main className="bg-[var(--pub-bg)] text-[var(--pub-text)]">
      <section className="relative overflow-hidden border-b border-[color-mix(in_srgb,var(--pub-primary)_12%,transparent)]">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--pub-primary)_16%,transparent),transparent_42%),linear-gradient(90deg,color-mix(in_srgb,var(--pub-secondary)_10%,transparent),transparent_60%)]" />
        <div className="container relative mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <span className="inline-flex rounded-full border border-[color-mix(in_srgb,var(--pub-primary)_22%,transparent)] bg-[color-mix(in_srgb,var(--pub-surface)_88%,white)] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--pub-primary)]">
            Open Role
          </span>
          <h1 className="mt-6 max-w-4xl text-4xl font-black tracking-tight text-[var(--pub-text)] sm:text-5xl lg:text-6xl">
            {job.title}
          </h1>
          <div className="mt-8 flex flex-wrap gap-3">
            {meta.map((item) => {
              const Icon = item.icon;
              return (
                <span key={item.label} className="inline-flex items-center gap-2 rounded-full bg-[var(--pub-surface)] px-4 py-2 text-sm font-bold text-[color-mix(in_srgb,var(--pub-text)_70%,transparent)] shadow-sm">
                  <Icon className="h-4 w-4 text-[var(--pub-primary)]" aria-hidden="true" />
                  {item.label}: {item.value}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
          <article className="space-y-8">
            <div className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm sm:p-8">
              <h2 className="text-2xl font-black text-[var(--pub-text)]">Role Description</h2>
              <div
                className="mt-5 text-base leading-8 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)] [&_a]:font-bold [&_a]:text-[var(--pub-primary)] [&_li]:mb-2 [&_ol]:ml-5 [&_ol]:list-decimal [&_p]:mb-4 [&_ul]:ml-5 [&_ul]:list-disc"
                dangerouslySetInnerHTML={{ __html: job.description }}
              />
            </div>

            {job.requirements.length > 0 && (
              <div className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm sm:p-8">
                <h2 className="text-2xl font-black text-[var(--pub-text)]">Required Qualifications</h2>
                <ul className="mt-5 space-y-3">
                  {job.requirements.map((requirement) => (
                    <li key={requirement} className="flex gap-3 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_66%,transparent)]">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[var(--pub-primary)]" />
                      <span>{requirement}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>

          <aside className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm lg:sticky lg:top-24 lg:self-start">
            <h2 className="text-xl font-black text-[var(--pub-text)]">Quick Application Form</h2>
            <p className="mt-3 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_64%,transparent)]">
              Add your details and attach your CV. The HR team will review your application after submission.
            </p>
            <div className="mt-6">
              <ApplyForm jobId={job.id} />
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
