import { ArrowRight, BadgeCheck, BriefcaseBusiness, Layers3 } from 'lucide-react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export default async function ServicesPage() {
  const services = await prisma.service.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { title: 'asc' },
  });

  return (
    <main className="bg-[var(--pub-bg)] text-[var(--pub-text)]">
      <section className="relative overflow-hidden border-b border-[color-mix(in_srgb,var(--pub-primary)_12%,transparent)]">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--pub-primary)_16%,transparent),transparent_42%),linear-gradient(90deg,color-mix(in_srgb,var(--pub-secondary)_10%,transparent),transparent_60%)]" />
        <div className="container relative mx-auto px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-[color-mix(in_srgb,var(--pub-primary)_22%,transparent)] bg-[color-mix(in_srgb,var(--pub-surface)_88%,white)] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--pub-primary)]">
              Services
            </span>
            <h1 className="mt-6 text-4xl font-black tracking-tight text-[var(--pub-text)] sm:text-5xl lg:text-6xl">
              Capabilities designed for real business execution.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)]">
              Explore published service lines across operations, management, distribution, and digital business systems.
            </p>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--pub-primary)]">What we do</span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[var(--pub-text)] sm:text-4xl">
              Service portfolio
            </h2>
          </div>
          <p className="max-w-xl text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_64%,transparent)]">
            Each service can be managed from the admin panel and inherits the active public website color theme.
          </p>
        </div>

        {services.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[color-mix(in_srgb,var(--pub-primary)_24%,transparent)] bg-[var(--pub-surface)] p-10 text-center">
            <Layers3 className="mx-auto h-10 w-10 text-[var(--pub-primary)]" aria-hidden="true" />
            <h3 className="mt-4 text-xl font-black text-[var(--pub-text)]">No services published yet</h3>
            <p className="mt-2 text-sm text-[color-mix(in_srgb,var(--pub-text)_62%,transparent)]">
              Publish services from the admin panel and they will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => (
              <Link
                key={service.id}
                href={`/services/${service.slug}`}
                className="group flex min-h-[260px] flex-col rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_13%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm transition hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--pub-primary)_38%,transparent)] hover:shadow-lg"
              >
                <div className="mb-5 flex items-center justify-between gap-4">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--pub-primary)_12%,white)] text-[var(--pub-primary)]">
                    <BriefcaseBusiness className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <BadgeCheck className="h-5 w-5 text-[var(--pub-secondary)]" aria-hidden="true" />
                </div>
                <h3 className="text-xl font-black text-[var(--pub-text)]">{service.title}</h3>
                <p className="mt-3 line-clamp-4 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_64%,transparent)]">
                  {service.shortDescription}
                </p>
                <span className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-bold text-[var(--pub-primary)]">
                  Learn more
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
