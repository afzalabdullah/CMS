import { ArrowLeft, ArrowRight, BadgeCheck, BriefcaseBusiness, CheckCircle2, Factory } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function ServiceDetailPage(context: Props) {
  const { slug } = await context.params;

  const service = await prisma.service.findUnique({
    where: { slug: slug.toLowerCase().trim() },
    include: {
      industries: {
        include: { industry: true },
      },
    },
  });

  if (!service || service.status === 'DRAFT') {
    notFound();
  }

  const benefits = service.benefits.length > 0 ? service.benefits : [
    'Optimized efficiency and lower operations overhead',
    'Real-time tracking and automated status updates',
    'Dedicated support response for active projects',
  ];

  const features = service.features.length > 0 ? service.features : [
    'Enterprise-ready implementation approach',
    'Clear delivery milestones and reporting',
    'Configurable workflows for changing business needs',
  ];

  return (
    <main className="bg-[var(--pub-bg)] text-[var(--pub-text)]">
      <section className="relative overflow-hidden border-b border-[color-mix(in_srgb,var(--pub-primary)_12%,transparent)]">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--pub-primary)_16%,transparent),transparent_42%),linear-gradient(90deg,color-mix(in_srgb,var(--pub-secondary)_10%,transparent),transparent_60%)]" />
        <div className="container relative mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <Link href="/services" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--pub-primary)]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to services
          </Link>
          <div className="mt-8 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--pub-primary)_22%,transparent)] bg-[color-mix(in_srgb,var(--pub-surface)_88%,white)] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--pub-primary)]">
              <BriefcaseBusiness className="h-4 w-4" aria-hidden="true" />
              Service Capability
            </span>
            <h1 className="mt-6 text-4xl font-black tracking-tight text-[var(--pub-text)] sm:text-5xl lg:text-6xl">
              {service.title}
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)]">
              {service.shortDescription}
            </p>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <article className="space-y-8">
            <div className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm sm:p-8">
              <h2 className="text-2xl font-black tracking-tight text-[var(--pub-text)]">Capability Overview</h2>
              <div
                className="mt-5 text-base leading-8 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)] [&_a]:font-bold [&_a]:text-[var(--pub-primary)] [&_li]:mb-2 [&_ol]:ml-5 [&_ol]:list-decimal [&_p]:mb-4 [&_ul]:ml-5 [&_ul]:list-disc"
                dangerouslySetInnerHTML={{ __html: service.fullDescription }}
              />
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm">
                <h3 className="text-xl font-black text-[var(--pub-text)]">Core Features</h3>
                <ul className="mt-5 space-y-3">
                  {features.map((feature) => (
                    <li key={feature} className="flex gap-3 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_66%,transparent)]">
                      <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--pub-primary)]" aria-hidden="true" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg border border-[color-mix(in_srgb,var(--pub-secondary)_16%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm">
                <h3 className="text-xl font-black text-[var(--pub-text)]">Target Benefits</h3>
                <ul className="mt-5 space-y-3">
                  {benefits.map((benefit) => (
                    <li key={benefit} className="flex gap-3 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_66%,transparent)]">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[var(--pub-secondary)]" aria-hidden="true" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm">
              <h3 className="text-xl font-black text-[var(--pub-text)]">Book an Inquiry</h3>
              <p className="mt-3 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_64%,transparent)]">
                Need this service customized for your branch, team, or operations model?
              </p>
              <Link href="/contact" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--pub-primary)] px-5 py-3 text-sm font-bold text-white transition hover:opacity-90">
                Request Service Quote
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            {service.industries.length > 0 && (
              <div className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm">
                <h3 className="text-xl font-black text-[var(--pub-text)]">Relevant Industries</h3>
                <div className="mt-5 space-y-3">
                  {service.industries.map((item) => (
                    <Link
                      key={item.industry.id}
                      href={`/industries/${item.industry.slug}`}
                      className="flex items-center gap-3 rounded-lg bg-[color-mix(in_srgb,var(--pub-primary)_8%,white)] px-4 py-3 text-sm font-bold text-[var(--pub-primary)] transition hover:bg-[color-mix(in_srgb,var(--pub-primary)_14%,white)]"
                    >
                      <Factory className="h-4 w-4" aria-hidden="true" />
                      {item.industry.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      </section>
    </main>
  );
}
