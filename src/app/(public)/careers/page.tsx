import { ArrowRight, BriefcaseBusiness, Clock3, MapPin, Rocket, Sparkles, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

const culture = [
  {
    title: 'Growth Pathways',
    description: 'Learning support, internal promotion tracks, and project ownership for people who like to build.',
    icon: Rocket,
  },
  {
    title: 'Balanced Delivery',
    description: 'Clear priorities, practical timelines, and room for focused work across teams and departments.',
    icon: Clock3,
  },
  {
    title: 'Modern Tooling',
    description: 'Teams work with clean workflows, useful systems, and technology that supports better execution.',
    icon: TrendingUp,
  },
];

export default async function CareersPage() {
  const jobs = await prisma.jobOpening.findMany({
    where: { status: 'OPEN' },
    orderBy: { title: 'asc' },
  });

  return (
    <main className="bg-[var(--pub-bg)] text-[var(--pub-text)]">
      <section className="relative overflow-hidden border-b border-[color-mix(in_srgb,var(--pub-primary)_12%,transparent)]">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--pub-primary)_16%,transparent),transparent_42%),linear-gradient(90deg,color-mix(in_srgb,var(--pub-secondary)_10%,transparent),transparent_60%)]" />
        <div className="container relative mx-auto px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-[color-mix(in_srgb,var(--pub-primary)_22%,transparent)] bg-[color-mix(in_srgb,var(--pub-surface)_88%,white)] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--pub-primary)]">
              Careers
            </span>
            <h1 className="mt-6 text-4xl font-black tracking-tight text-[var(--pub-text)] sm:text-5xl lg:text-6xl">
              Join a team building practical systems for growing businesses.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)]">
              Explore active roles and find a place where operational thinking, design, and technology meet.
            </p>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--pub-primary)]">Culture</span>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-[var(--pub-text)] sm:text-4xl">
            Work with clarity and momentum
          </h2>
          <p className="mt-4 text-[color-mix(in_srgb,var(--pub-text)_66%,transparent)]">
            We look for people who care about reliable execution, good communication, and useful improvements.
          </p>
        </div>

        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {culture.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_13%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm">
                <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--pub-primary)_12%,white)] text-[var(--pub-primary)]">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <h3 className="text-lg font-black text-[var(--pub-text)]">{item.title}</h3>
                <p className="mt-3 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_64%,transparent)]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="bg-[color-mix(in_srgb,var(--pub-surface)_62%,var(--pub-bg))] py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--pub-primary)]">Open roles</span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[var(--pub-text)] sm:text-4xl">
              Active job listings
            </h2>
            <p className="mt-4 text-[color-mix(in_srgb,var(--pub-text)_66%,transparent)]">
              Apply directly from the job detail page with your resume and contact information.
            </p>
          </div>

          {jobs.length === 0 ? (
            <div className="mx-auto max-w-2xl rounded-lg border border-dashed border-[color-mix(in_srgb,var(--pub-primary)_24%,transparent)] bg-[var(--pub-surface)] p-10 text-center">
              <Sparkles className="mx-auto h-10 w-10 text-[var(--pub-primary)]" aria-hidden="true" />
              <h3 className="mt-4 text-xl font-black text-[var(--pub-text)]">No active openings right now</h3>
              <p className="mt-2 text-sm text-[color-mix(in_srgb,var(--pub-text)_62%,transparent)]">
                Please check back soon for new opportunities.
              </p>
            </div>
          ) : (
            <div className="mx-auto max-w-4xl space-y-4">
              {jobs.map((job) => (
                <Link
                  key={job.id}
                  href={`/careers/${job.id}`}
                  className="group block rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_13%,transparent)] bg-[var(--pub-surface)] p-5 shadow-sm transition hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--pub-primary)_38%,transparent)] hover:shadow-lg sm:p-6"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <h3 className="text-xl font-black text-[var(--pub-text)]">{job.title}</h3>
                      <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold text-[color-mix(in_srgb,var(--pub-text)_66%,transparent)]">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--pub-primary)_9%,white)] px-3 py-1.5">
                          <BriefcaseBusiness className="h-3.5 w-3.5 text-[var(--pub-primary)]" aria-hidden="true" />
                          {job.department}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--pub-primary)_9%,white)] px-3 py-1.5">
                          <MapPin className="h-3.5 w-3.5 text-[var(--pub-primary)]" aria-hidden="true" />
                          {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[color-mix(in_srgb,var(--pub-secondary)_10%,white)] px-3 py-1.5">
                          <Clock3 className="h-3.5 w-3.5 text-[var(--pub-secondary)]" aria-hidden="true" />
                          {job.jobType.replace('_', ' ')}
                        </span>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-2 text-sm font-bold text-[var(--pub-primary)]">
                      View and apply
                      <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
