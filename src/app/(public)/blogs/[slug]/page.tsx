import { CalendarDays, Mail, Newspaper, UserRound } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function BlogDetailPage(context: Props) {
  const { slug } = await context.params;

  const post = await prisma.blog.findUnique({
    where: { slug: slug.toLowerCase().trim() },
    include: { category: true },
  });

  if (!post || post.status === 'DRAFT') {
    notFound();
  }

  const recentPosts = await prisma.blog.findMany({
    where: {
      status: 'PUBLISHED',
      id: { not: post.id },
    },
    take: 3,
    orderBy: { publishDate: 'desc' },
  });

  return (
    <main className="bg-[var(--pub-bg)] text-[var(--pub-text)]">
      <section className="relative overflow-hidden border-b border-[color-mix(in_srgb,var(--pub-primary)_12%,transparent)]">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--pub-primary)_16%,transparent),transparent_42%),linear-gradient(90deg,color-mix(in_srgb,var(--pub-secondary)_10%,transparent),transparent_60%)]" />
        <div className="container relative mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="flex flex-wrap gap-3 text-sm font-bold text-[color-mix(in_srgb,var(--pub-text)_66%,transparent)]">
            <span className="rounded-full bg-[var(--pub-primary)] px-4 py-2 text-xs uppercase tracking-[0.16em] text-white">
              {post.category.name}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--pub-surface)] px-4 py-2 shadow-sm">
              <CalendarDays className="h-4 w-4 text-[var(--pub-primary)]" aria-hidden="true" />
              {new Date(post.publishDate).toLocaleDateString()}
            </span>
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--pub-surface)] px-4 py-2 shadow-sm">
              <UserRound className="h-4 w-4 text-[var(--pub-primary)]" aria-hidden="true" />
              {post.author}
            </span>
          </div>
          <h1 className="mt-8 max-w-4xl text-4xl font-black tracking-tight text-[var(--pub-text)] sm:text-5xl lg:text-6xl">
            {post.title}
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)]">
            {post.shortDescription}
          </p>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
          <article>
            <div className="mb-8 flex aspect-[16/8] items-center justify-center overflow-hidden rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[color-mix(in_srgb,var(--pub-primary)_7%,var(--pub-bg))] shadow-sm">
              {post.featuredImage ? (
                <img src={post.featuredImage} alt={post.title} className="h-full w-full object-cover" />
              ) : (
                <Newspaper className="h-20 w-20 text-[var(--pub-primary)]" aria-hidden="true" />
              )}
            </div>
            <div
              className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-6 text-base leading-8 text-[color-mix(in_srgb,var(--pub-text)_70%,transparent)] shadow-sm sm:p-8 [&_a]:font-bold [&_a]:text-[var(--pub-primary)] [&_blockquote]:border-l-4 [&_blockquote]:border-[var(--pub-primary)] [&_blockquote]:pl-5 [&_h2]:mb-4 [&_h2]:mt-8 [&_h2]:text-2xl [&_h2]:font-black [&_h2]:text-[var(--pub-text)] [&_h3]:mb-3 [&_h3]:mt-6 [&_h3]:text-xl [&_h3]:font-black [&_h3]:text-[var(--pub-text)] [&_li]:mb-2 [&_ol]:ml-5 [&_ol]:list-decimal [&_p]:mb-5 [&_ul]:ml-5 [&_ul]:list-disc"
              dangerouslySetInnerHTML={{ __html: post.fullContent }}
            />
          </article>

          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm">
              <h2 className="text-xl font-black text-[var(--pub-text)]">Recent Articles</h2>
              {recentPosts.length === 0 ? (
                <p className="mt-4 text-sm text-[color-mix(in_srgb,var(--pub-text)_62%,transparent)]">
                  No other articles published yet.
                </p>
              ) : (
                <div className="mt-5 space-y-4">
                  {recentPosts.map((recent) => (
                    <Link key={recent.id} href={`/blogs/${recent.slug}`} className="block rounded-lg bg-[color-mix(in_srgb,var(--pub-primary)_7%,white)] p-4 transition hover:bg-[color-mix(in_srgb,var(--pub-primary)_12%,white)]">
                      <span className="line-clamp-2 text-sm font-black text-[var(--pub-text)]">{recent.title}</span>
                      <span className="mt-2 block text-xs font-bold text-[var(--pub-primary)]">
                        {new Date(recent.publishDate).toLocaleDateString()}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-lg border border-[color-mix(in_srgb,var(--pub-secondary)_18%,transparent)] bg-[color-mix(in_srgb,var(--pub-secondary)_8%,var(--pub-surface))] p-6">
              <Mail className="h-6 w-6 text-[var(--pub-secondary)]" aria-hidden="true" />
              <h2 className="mt-4 text-lg font-black text-[var(--pub-text)]">Need Press Info?</h2>
              <p className="mt-3 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_66%,transparent)]">
                Contact our team for media relations, assets, and publication guidelines.
              </p>
              <Link href="/contact" className="mt-5 inline-flex w-full justify-center rounded-lg bg-[var(--pub-primary)] px-4 py-3 text-sm font-bold text-white transition hover:opacity-90">
                Contact PR Office
              </Link>
            </div>
          </aside>
        </div>
      </section>
    </main>
  );
}
