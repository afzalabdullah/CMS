import { ArrowRight, Building2, Globe2, Lightbulb, ShieldCheck, Target, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

const values = [
  {
    title: 'Integrity in Every Decision',
    description: 'Transparent reporting, honest delivery plans, and practical commitments that clients can trust.',
    icon: ShieldCheck,
  },
  {
    title: 'Useful Innovation',
    description: 'We modernize processes with technology that improves real operations, not novelty for its own sake.',
    icon: Lightbulb,
  },
  {
    title: 'Responsible Growth',
    description: 'Our teams build systems that support customers, partners, communities, and long-term sustainability.',
    icon: Globe2,
  },
];

const milestones = [
  {
    year: '2012',
    title: 'Company Foundation',
    description: 'Started with focused logistics and distribution support for regional business operations.',
  },
  {
    year: '2017',
    title: 'Operational Expansion',
    description: 'Expanded into broader supply-chain services, warehousing, and managed business processes.',
  },
  {
    year: '2022',
    title: 'Digital Systems Division',
    description: 'Launched software and automation services to connect business workflows with modern platforms.',
  },
];

export default async function AboutPage() {
  const settings = await prisma.websiteSettings.findFirst() || {
    companyName: 'Apex Enterprises',
  };

  return (
    <main className="bg-[var(--pub-bg)] text-[var(--pub-text)]">
      <section className="relative overflow-hidden border-b border-[color-mix(in_srgb,var(--pub-primary)_12%,transparent)]">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--pub-primary)_16%,transparent),transparent_44%),linear-gradient(90deg,color-mix(in_srgb,var(--pub-secondary)_12%,transparent),transparent_58%)]" />
        <div className="container relative mx-auto px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-[color-mix(in_srgb,var(--pub-primary)_22%,transparent)] bg-[color-mix(in_srgb,var(--pub-surface)_88%,white)] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--pub-primary)]">
              About {settings.companyName}
            </span>
            <h1 className="mt-6 text-4xl font-black tracking-tight text-[var(--pub-text)] sm:text-5xl lg:text-6xl">
              Built for dependable operations and modern business growth.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)]">
              {settings.companyName} combines business operations, service delivery, and technology systems into one
              practical partner for organizations that need reliable execution.
            </p>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <article className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[color-mix(in_srgb,var(--pub-surface)_92%,white)] p-6 shadow-sm sm:p-8">
            <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--pub-primary)] text-white">
              <Building2 className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-black tracking-tight text-[var(--pub-text)]">Corporate Overview</h2>
            <div className="mt-4 space-y-4 text-sm leading-7 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)] sm:text-base">
              <p>
                Founded in 2012, {settings.companyName} grew from a focused operations partner into a broader
                enterprise serving logistics, service management, and digital transformation needs.
              </p>
              <p>
                Our work is shaped by disciplined delivery, careful communication, and systems that make everyday
                business management easier for clients and internal teams.
              </p>
            </div>
          </article>

          <article className="rounded-lg border border-[color-mix(in_srgb,var(--pub-secondary)_16%,transparent)] bg-[color-mix(in_srgb,var(--pub-surface)_92%,white)] p-6 shadow-sm sm:p-8">
            <div className="mb-5 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-[var(--pub-secondary)] text-white">
              <Target className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="text-2xl font-black tracking-tight text-[var(--pub-text)]">Leadership Vision</h2>
            <blockquote className="mt-4 border-l-4 border-[var(--pub-primary)] pl-5 text-lg font-semibold leading-8 text-[var(--pub-text)]">
              Our goal is to build business infrastructure that feels clear, dependable, and ready for the next stage
              of growth.
            </blockquote>
            <div className="mt-6 text-sm text-[color-mix(in_srgb,var(--pub-text)_64%,transparent)]">
              <div className="font-bold text-[var(--pub-text)]">Abdullah Afzal</div>
              <div>Founder and CEO, {settings.companyName}</div>
            </div>
          </article>
        </div>
      </section>

      <section className="bg-[color-mix(in_srgb,var(--pub-surface)_62%,var(--pub-bg))] py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--pub-primary)]">Our values</span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[var(--pub-text)] sm:text-4xl">
              Principles behind every project
            </h2>
            <p className="mt-4 text-[color-mix(in_srgb,var(--pub-text)_66%,transparent)]">
              These values keep the design, service, and operational side of the business aligned.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {values.map((value) => {
              const Icon = value.icon;
              return (
                <div key={value.title} className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_13%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm">
                  <div className="mb-5 inline-flex h-11 w-11 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--pub-primary)_12%,white)] text-[var(--pub-primary)]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-black text-[var(--pub-text)]">{value.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_64%,transparent)]">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--pub-primary)]">Milestones</span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[var(--pub-text)] sm:text-4xl">
              A measured path of expansion
            </h2>
            <p className="mt-4 text-[color-mix(in_srgb,var(--pub-text)_66%,transparent)]">
              Growth has been intentional: add capability, improve reliability, then scale the systems around it.
            </p>
            <Link
              href="/contact"
              className="mt-7 inline-flex items-center gap-2 rounded-lg bg-[var(--pub-primary)] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:opacity-90"
            >
              Talk to our team
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="space-y-4">
            {milestones.map((milestone) => (
              <div key={milestone.year} className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-5 shadow-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                  <div className="inline-flex w-fit items-center rounded-lg bg-[color-mix(in_srgb,var(--pub-primary)_12%,white)] px-4 py-2 text-sm font-black text-[var(--pub-primary)]">
                    {milestone.year}
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-[var(--pub-text)]">{milestone.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_64%,transparent)]">
                      {milestone.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
            <div className="rounded-lg border border-[color-mix(in_srgb,var(--pub-secondary)_18%,transparent)] bg-[color-mix(in_srgb,var(--pub-secondary)_8%,var(--pub-surface))] p-5">
              <div className="flex items-center gap-3">
                <TrendingUp className="h-5 w-5 text-[var(--pub-secondary)]" aria-hidden="true" />
                <p className="text-sm font-bold text-[var(--pub-text)]">
                  Today, the company continues to expand its services through stronger systems and cleaner execution.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
