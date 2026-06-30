import { ArrowLeft, Box, Download, FileText, PackageCheck } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';

interface Props {
  params: Promise<{ slug: string }>;
}

type SpecValue = string | number | boolean | null;

function getSpecs(value: unknown, fallback: Record<string, SpecValue>) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return fallback;
  }

  return value as Record<string, SpecValue>;
}

export default async function ProductDetailPage(context: Props) {
  const { slug } = await context.params;

  const product = await prisma.product.findUnique({
    where: { slug: slug.toLowerCase().trim() },
  });

  if (!product || product.status === 'DRAFT') {
    notFound();
  }

  const specs = getSpecs(product.specifications, {
    'Item Model': `APX-${product.slug.slice(0, 3).toUpperCase()}`,
    'Category Division': product.category,
    'Origin Manufacture': 'Certified Facility',
    'Deployment Time': 'Immediate to 3 business days',
  });

  const heroImage = product.images[0];
  const gallery = product.images.slice(0, 4);

  return (
    <main className="bg-[var(--pub-bg)] text-[var(--pub-text)]">
      <section className="container mx-auto px-4 py-12 sm:px-6 lg:px-8 lg:py-20">
        <Link href="/products" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--pub-primary)]">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to catalog
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
          <div className="space-y-4">
            <div className="flex aspect-square items-center justify-center overflow-hidden rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[color-mix(in_srgb,var(--pub-primary)_7%,var(--pub-bg))] shadow-sm">
              {heroImage ? (
                <img src={heroImage} alt={product.name} className="h-full w-full object-cover" />
              ) : (
                <PackageCheck className="h-24 w-24 text-[var(--pub-primary)]" aria-hidden="true" />
              )}
            </div>

            <div className="grid grid-cols-4 gap-3">
              {(gallery.length > 0 ? gallery : ['', '', '', '']).map((image, index) => (
                <div
                  key={`${image || 'placeholder'}-${index}`}
                  className="flex aspect-square items-center justify-center overflow-hidden rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_12%,transparent)] bg-[var(--pub-surface)]"
                >
                  {image ? (
                    <img src={image} alt={`${product.name} gallery ${index + 1}`} className="h-full w-full object-cover" />
                  ) : (
                    <Box className="h-7 w-7 text-[var(--pub-primary)]" aria-hidden="true" />
                  )}
                </div>
              ))}
            </div>
          </div>

          <article className="space-y-8">
            <div>
              <div className="flex flex-wrap gap-2">
                <span className="rounded-full bg-[var(--pub-primary)] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-white">
                  {product.category}
                </span>
                <span className="rounded-full bg-[color-mix(in_srgb,#10b981_12%,white)] px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
                  Available
                </span>
              </div>
              <h1 className="mt-6 text-4xl font-black tracking-tight text-[var(--pub-text)] sm:text-5xl">
                {product.name}
              </h1>
              <p className="mt-5 text-lg leading-8 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)]">
                {product.shortDescription}
              </p>
            </div>

            <div className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm">
              <h2 className="flex items-center gap-3 text-xl font-black text-[var(--pub-text)]">
                <FileText className="h-5 w-5 text-[var(--pub-primary)]" aria-hidden="true" />
                Product Description
              </h2>
              <div
                className="mt-5 text-sm leading-7 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)] [&_a]:font-bold [&_a]:text-[var(--pub-primary)] [&_li]:mb-2 [&_ol]:ml-5 [&_ol]:list-decimal [&_p]:mb-4 [&_ul]:ml-5 [&_ul]:list-disc"
                dangerouslySetInnerHTML={{ __html: product.fullDescription }}
              />
            </div>

            <div className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm">
              <h2 className="text-xl font-black text-[var(--pub-text)]">Technical Specifications</h2>
              <div className="mt-5 overflow-hidden rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_12%,transparent)]">
                {Object.entries(specs).map(([key, value]) => (
                  <div key={key} className="grid grid-cols-[0.9fr_1.1fr] border-b border-[color-mix(in_srgb,var(--pub-primary)_10%,transparent)] last:border-b-0">
                    <div className="bg-[color-mix(in_srgb,var(--pub-primary)_7%,var(--pub-bg))] px-4 py-3 text-sm font-black text-[var(--pub-text)]">
                      {key}
                    </div>
                    <div className="px-4 py-3 text-sm text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)]">
                      {String(value ?? '')}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/contact" className="inline-flex items-center justify-center rounded-lg bg-[var(--pub-primary)] px-5 py-3 text-sm font-bold text-white transition hover:opacity-90">
                Inquire For Pricing
              </Link>
              {product.brochureUrl && (
                <a href={product.brochureUrl} className="inline-flex items-center justify-center gap-2 rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_22%,transparent)] bg-[var(--pub-surface)] px-5 py-3 text-sm font-bold text-[var(--pub-primary)] transition hover:bg-[color-mix(in_srgb,var(--pub-primary)_8%,white)]">
                  <Download className="h-4 w-4" aria-hidden="true" />
                  Download Brochure
                </a>
              )}
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
