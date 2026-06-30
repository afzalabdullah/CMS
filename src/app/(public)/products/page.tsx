import { ArrowRight, Box, PackageCheck, Tags } from 'lucide-react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export default async function ProductsPage() {
  const products = await prisma.product.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { name: 'asc' },
  });

  const categories = products.reduce<Record<string, typeof products>>((grouped, product) => {
    const category = product.category || 'General';
    grouped[category] = grouped[category] || [];
    grouped[category].push(product);
    return grouped;
  }, {});

  return (
    <main className="bg-[var(--pub-bg)] text-[var(--pub-text)]">
      <section className="relative overflow-hidden border-b border-[color-mix(in_srgb,var(--pub-primary)_12%,transparent)]">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--pub-primary)_16%,transparent),transparent_42%),linear-gradient(90deg,color-mix(in_srgb,var(--pub-secondary)_10%,transparent),transparent_60%)]" />
        <div className="container relative mx-auto px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-[color-mix(in_srgb,var(--pub-primary)_22%,transparent)] bg-[color-mix(in_srgb,var(--pub-surface)_88%,white)] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--pub-primary)]">
              Products
            </span>
            <h1 className="mt-6 text-4xl font-black tracking-tight text-[var(--pub-text)] sm:text-5xl lg:text-6xl">
              Product lines and solutions managed from your CMS.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)]">
              Browse published catalogs, software offerings, and business solutions grouped by category.
            </p>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        {products.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[color-mix(in_srgb,var(--pub-primary)_24%,transparent)] bg-[var(--pub-surface)] p-10 text-center">
            <Box className="mx-auto h-10 w-10 text-[var(--pub-primary)]" aria-hidden="true" />
            <h3 className="mt-4 text-xl font-black text-[var(--pub-text)]">No products published yet</h3>
            <p className="mt-2 text-sm text-[color-mix(in_srgb,var(--pub-text)_62%,transparent)]">
              Publish products from the admin panel to build this catalog automatically.
            </p>
          </div>
        ) : (
          <div className="space-y-14">
            {Object.entries(categories).map(([categoryName, categoryProducts]) => (
              <section key={categoryName}>
                <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--pub-primary)]">
                      <Tags className="h-4 w-4" aria-hidden="true" />
                      Category
                    </span>
                    <h2 className="mt-2 text-2xl font-black tracking-tight text-[var(--pub-text)] sm:text-3xl">
                      {categoryName}
                    </h2>
                  </div>
                  <span className="w-fit rounded-full bg-[color-mix(in_srgb,var(--pub-primary)_10%,white)] px-4 py-2 text-sm font-bold text-[var(--pub-primary)]">
                    {categoryProducts.length} item{categoryProducts.length === 1 ? '' : 's'}
                  </span>
                </div>

                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {categoryProducts.map((product) => {
                    const image = product.images[0];

                    return (
                      <Link
                        key={product.id}
                        href={`/products/${product.slug}`}
                        className="group overflow-hidden rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_13%,transparent)] bg-[var(--pub-surface)] shadow-sm transition hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--pub-primary)_38%,transparent)] hover:shadow-lg"
                      >
                        <div className="relative flex aspect-[4/3] items-center justify-center overflow-hidden bg-[color-mix(in_srgb,var(--pub-primary)_7%,var(--pub-bg))]">
                          {image ? (
                            <img
                              src={image}
                              alt={product.name}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <PackageCheck className="h-14 w-14 text-[var(--pub-primary)]" aria-hidden="true" />
                          )}
                          <div className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-[var(--pub-primary)] shadow-sm">
                            Available
                          </div>
                        </div>
                        <div className="p-6">
                          <h3 className="text-xl font-black text-[var(--pub-text)]">{product.name}</h3>
                          <p className="mt-3 line-clamp-3 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_64%,transparent)]">
                            {product.shortDescription}
                          </p>
                          <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[var(--pub-primary)]">
                            View details
                            <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
