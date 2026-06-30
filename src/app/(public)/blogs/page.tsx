import { CalendarDays, Newspaper, UserRound } from 'lucide-react';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

interface SearchParams {
  category?: string;
}

interface Props {
  searchParams: Promise<SearchParams>;
}

export default async function BlogsPage(context: Props) {
  const params = await context.searchParams;
  const categorySlug = params.category || '';

  const [categories, posts] = await Promise.all([
    prisma.blogCategory.findMany({ orderBy: { name: 'asc' } }),
    prisma.blog.findMany({
      where: {
        status: 'PUBLISHED',
        ...(categorySlug
          ? {
              category: {
                slug: categorySlug.toLowerCase().trim(),
              },
            }
          : {}),
      },
      include: { category: true },
      orderBy: { publishDate: 'desc' },
    }),
  ]);

  return (
    <main className="bg-[var(--pub-bg)] text-[var(--pub-text)]">
      <section className="relative overflow-hidden border-b border-[color-mix(in_srgb,var(--pub-primary)_12%,transparent)]">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--pub-primary)_16%,transparent),transparent_42%),linear-gradient(90deg,color-mix(in_srgb,var(--pub-secondary)_10%,transparent),transparent_60%)]" />
        <div className="container relative mx-auto px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-[color-mix(in_srgb,var(--pub-primary)_22%,transparent)] bg-[color-mix(in_srgb,var(--pub-surface)_88%,white)] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--pub-primary)]">
              Insights
            </span>
            <h1 className="mt-6 text-4xl font-black tracking-tight text-[var(--pub-text)] sm:text-5xl lg:text-6xl">
              Company news, updates, and useful thinking.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)]">
              Follow published articles from the CMS with category filtering and theme-aware presentation.
            </p>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
          <div>
            {posts.length === 0 ? (
              <div className="rounded-lg border border-dashed border-[color-mix(in_srgb,var(--pub-primary)_24%,transparent)] bg-[var(--pub-surface)] p-10 text-center">
                <Newspaper className="mx-auto h-10 w-10 text-[var(--pub-primary)]" aria-hidden="true" />
                <h3 className="mt-4 text-xl font-black text-[var(--pub-text)]">No articles found</h3>
                <p className="mt-2 text-sm text-[color-mix(in_srgb,var(--pub-text)_62%,transparent)]">
                  Try another category or publish a new article from the admin panel.
                </p>
              </div>
            ) : (
              <div className="grid gap-5 md:grid-cols-2">
                {posts.map((post) => (
                  <Link
                    href={`/blogs/${post.slug}`}
                    key={post.id}
                    className="group overflow-hidden rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_13%,transparent)] bg-[var(--pub-surface)] shadow-sm transition hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--pub-primary)_38%,transparent)] hover:shadow-lg"
                  >
                    <div className="flex aspect-[16/10] items-center justify-center bg-[color-mix(in_srgb,var(--pub-primary)_7%,var(--pub-bg))]">
                      {post.featuredImage ? (
                        <img src={post.featuredImage} alt={post.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                      ) : (
                        <Newspaper className="h-14 w-14 text-[var(--pub-primary)]" aria-hidden="true" />
                      )}
                    </div>
                    <div className="p-6">
                      <div className="flex flex-wrap gap-3 text-xs font-bold text-[color-mix(in_srgb,var(--pub-text)_60%,transparent)]">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays className="h-3.5 w-3.5 text-[var(--pub-primary)]" aria-hidden="true" />
                          {new Date(post.publishDate).toLocaleDateString()}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <UserRound className="h-3.5 w-3.5 text-[var(--pub-primary)]" aria-hidden="true" />
                          {post.author}
                        </span>
                      </div>
                      <h2 className="mt-4 text-xl font-black text-[var(--pub-text)]">{post.title}</h2>
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_64%,transparent)]">
                        {post.shortDescription}
                      </p>
                      <span className="mt-5 inline-flex text-sm font-bold text-[var(--pub-primary)]">Read full article</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-5 shadow-sm">
              <h2 className="text-lg font-black text-[var(--pub-text)]">Categories</h2>
              <div className="mt-5 space-y-2">
                <Link
                  href="/blogs"
                  className={`block rounded-lg px-4 py-3 text-sm font-bold transition ${!categorySlug ? 'bg-[var(--pub-primary)] text-white' : 'text-[color-mix(in_srgb,var(--pub-text)_70%,transparent)] hover:bg-[color-mix(in_srgb,var(--pub-primary)_8%,white)]'}`}
                >
                  All Articles
                </Link>
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/blogs?category=${cat.slug}`}
                    className={`block rounded-lg px-4 py-3 text-sm font-bold transition ${categorySlug === cat.slug ? 'bg-[var(--pub-primary)] text-white' : 'text-[color-mix(in_srgb,var(--pub-text)_70%,transparent)] hover:bg-[color-mix(in_srgb,var(--pub-primary)_8%,white)]'}`}
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
