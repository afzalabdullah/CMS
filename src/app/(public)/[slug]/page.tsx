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
    <>
      {/* Hero */}
      <section 
        className="custom-page-hero"
        style={
          page.bannerImage 
            ? { backgroundImage: `linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(17, 24, 39, 0.98) 100%), url(${page.bannerImage})` } 
            : {}
        }
      >
        <div className="container">
          {page.status === 'DRAFT' && (
            <span className="badge badge-warning" style={{ marginBottom: '16px' }}>Draft Preview</span>
          )}
          <h1 className="custom-page-title">{page.title}</h1>
          {page.seoDescription && <p className="custom-page-desc">{page.seoDescription}</p>}
        </div>
      </section>

      {/* Main Content */}
      <section className="section" style={{ padding: '80px 0' }}>
        <div className="container">
          {blocks ? (
            <BlockRenderer blocks={blocks} />
          ) : (
            <div 
              className="custom-page-rich-body"
              dangerouslySetInnerHTML={{ __html: page.content }}
            />
          )}
        </div>
      </section>
    </>
  );
}
