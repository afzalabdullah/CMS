import { AlertTriangle, ArrowRight, BriefcaseBusiness, CheckCircle2, Factory } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function IndustryDetailPage(context: Props) {
  const { slug } = await context.params;

  const industry = await prisma.industry.findUnique({
    where: { slug: slug.toLowerCase().trim() },
    include: {
      services: {
        include: { service: true },
      },
    },
  });

  if (!industry || industry.status === 'DRAFT') {
    notFound();
  }

  return (
    <main className="bg-[var(--pub-bg)] text-[var(--pub-text)]">
      <section className="relative overflow-hidden border-b border-[color-mix(in_srgb,var(--pub-primary)_12%,transparent)]">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--pub-primary)_16%,transparent),transparent_42%),linear-gradient(90deg,color-mix(in_srgb,var(--pub-secondary)_10%,transparent),transparent_60%)]" />
        <div className="container relative mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-[color-mix(in_srgb,var(--pub-primary)_22%,transparent)] bg-[color-mix(in_srgb,var(--pub-surface)_88%,white)] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--pub-primary)]">
            <Factory className="h-4 w-4" aria-hidden="true" />
            Industry Sector
          </span>
          <h1 className="mt-6 max-w-3xl text-4xl font-black tracking-tight text-[var(--pub-text)] sm:text-5xl lg:text-6xl">
            {industry.name}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)]">
            Specialized services and practical solutions for the {industry.name} workspace.
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <article className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm sm:p-8">
            <h2 className="text-2xl font-black tracking-tight text-[var(--pub-text)]">Sector Overview</h2>
            <div
              className="mt-5 text-base leading-8 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)] [&_a]:font-bold [&_a]:text-[var(--pub-primary)] [&_li]:mb-2 [&_ol]:ml-5 [&_ol]:list-decimal [&_p]:mb-4 [&_ul]:ml-5 [&_ul]:list-disc"
              dangerouslySetInnerHTML={{ __html: industry.overview }}
            />
          </article>

          <aside className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm lg:sticky lg:top-24 lg:self-start">
            <h3 className="text-xl font-black text-[var(--pub-text)]">Need Assistance?</h3>
            <p className="mt-3 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_64%,transparent)]">
              Talk with our team about operations, compliance, or system improvements for {industry.name}.
            </p>
            <Link href="/contact" className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--pub-primary)] px-5 py-3 text-sm font-bold text-white transition hover:opacity-90">
              Talk to a Specialist
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      </section>

      <section className="bg-[color-mix(in_srgb,var(--pub-surface)_62%,var(--pub-bg))] py-16 lg:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-lg border border-red-200 bg-[color-mix(in_srgb,#ef4444_7%,var(--pub-surface))] p-6 shadow-sm">
              <h2 className="flex items-center gap-3 text-xl font-black text-red-600">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
                Common Market Obstacles
              </h2>
              <div
                className="mt-5 text-sm leading-7 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)] [&_li]:mb-2 [&_ol]:ml-5 [&_ol]:list-decimal [&_p]:mb-4 [&_ul]:ml-5 [&_ul]:list-disc"
                dangerouslySetInnerHTML={{ __html: industry.challenges || '' }}
              />
            </div>

            <div className="rounded-lg border border-emerald-200 bg-[color-mix(in_srgb,#10b981_7%,var(--pub-surface))] p-6 shadow-sm">
              <h2 className="flex items-center gap-3 text-xl font-black text-emerald-600">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                Integrated Solutions
              </h2>
              <div
                className="mt-5 text-sm leading-7 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)] [&_li]:mb-2 [&_ol]:ml-5 [&_ol]:list-decimal [&_p]:mb-4 [&_ul]:ml-5 [&_ul]:list-disc"
                dangerouslySetInnerHTML={{ __html: industry.solutions || '' }}
              />
            </div>
          </div>
        </div>
      </section>

      {industry.services.length > 0 && (
        <section className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="mx-auto mb-10 max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--pub-primary)]">Related services</span>
            <h2 className="mt-3 text-3xl font-black tracking-tight text-[var(--pub-text)] sm:text-4xl">
              Services for this sector
            </h2>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {industry.services.map((item) => (
              <Link
                key={item.service.id}
                href={`/services/${item.service.slug}`}
                className="group rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <BriefcaseBusiness className="h-9 w-9 text-[var(--pub-primary)]" aria-hidden="true" />
                <h3 className="mt-5 text-lg font-black text-[var(--pub-text)]">{item.service.title}</h3>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_64%,transparent)]">
                  {item.service.shortDescription}
                </p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[var(--pub-primary)]">
                  Read capability
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
