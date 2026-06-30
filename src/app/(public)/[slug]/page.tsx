import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { getSession, hasAccess } from '@/lib/auth';
import BlockRenderer from '@/components/public/BlockRenderer';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function CustomDynamicPage(context: Props) {
  const { slug } = await context.params;

  const page = await prisma.page.findUnique({
    where: { slug: slug.toLowerCase().trim() },
  });

  if (!page) {
    notFound();
  }

  // Handle draft check
  if (page.status === 'DRAFT') {
    const session = await getSession();
    if (!session || !hasAccess(session.role, ['ADMIN_CONTENT'])) {
      notFound(); // Return 404/Not Found if user has no edit permissions
    }
  }

  // Check if content is JSON blocks
  let blocks = null;
  try {
    const parsed = JSON.parse(page.content);
    if (Array.isArray(parsed) && (parsed.length === 0 || parsed[0].type)) {
      blocks = parsed;
    }
  } catch {
    // Normal HTML content fallback
  }

  return (
    <div className="w-full text-[var(--pub-text)] bg-[var(--pub-bg)] min-h-screen">
      {/* Hero */}
      <section 
        className="relative py-20 px-4 bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950/20 bg-cover bg-center overflow-hidden"
        style={
          page.bannerImage 
            ? { backgroundImage: `linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(17, 24, 39, 0.98) 100%), url(${page.bannerImage})` } 
            : {}
        }
      >
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.06),transparent_50%)]" />
        <div className="container mx-auto max-w-4xl text-center relative z-10 space-y-4">
          {page.status === 'DRAFT' && (
            <span className="inline-flex items-center px-2.5 py-1 rounded bg-amber-500/10 border border-amber-500/20 text-amber-500 text-[10px] font-bold tracking-wider uppercase mb-2">
              Draft Preview
            </span>
          )}
          <h1 className="text-3xl sm:text-5xl font-extrabold text-slate-100 tracking-tight leading-tight">
            {page.title}
          </h1>
          {page.seoDescription && (
            <p className="text-sm sm:text-base text-slate-400 max-w-2xl mx-auto leading-relaxed">
              {page.seoDescription}
            </p>
          )}
        </div>
      </section>

      {/* Main Content */}
      <section className="py-20 px-4">
        <div className="container mx-auto max-w-4xl">
          {blocks ? (
            <BlockRenderer blocks={blocks} />
          ) : (
            <div 
              className="prose prose-invert max-w-none leading-relaxed text-sm text-slate-300 whitespace-pre-wrap"
              dangerouslySetInnerHTML={{ __html: page.content }}
            />
          )}
        </div>
      </section>
    </div>
  );
}
