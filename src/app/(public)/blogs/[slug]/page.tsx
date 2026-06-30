import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function BlogDetailPage(context: Props) {
  const { slug } = await context.params;

  const post = await prisma.blog.findUnique({
    where: { slug: slug.toLowerCase().trim() },
    include: {
      category: true,
    },
  });

  if (!post || post.status === 'DRAFT') {
    notFound();
  }

  // Get recent articles
  const recentPosts = await prisma.blog.findMany({
    where: {
      status: 'PUBLISHED',
      id: { not: post.id },
    },
    take: 3,
    orderBy: {
      publishDate: 'desc',
    },
  });

  return (
    <>
      {/* Hero */}
      <section className="blog-detail-hero">
        <div className="container">
          <div className="blog-detail-meta" style={{ marginBottom: '16px' }}>
            <span className="badge badge-primary">{post.category.name}</span>
            <span>📅 {new Date(post.publishDate).toLocaleDateString()}</span>
            <span>👤 Author: {post.author}</span>
          </div>
          <h1 className="blog-detail-title">{post.title}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.25rem', maxWidth: '800px' }}>
            {post.shortDescription}
          </p>
        </div>
      </section>

      {/* Grid Content */}
      <section className="section" style={{ padding: '80px 0' }}>
        <div className="container">
          <div className="blog-detail-layout-grid">
            
            {/* Left Content */}
            <div>
              {/* Fallback Featured Visual Banner */}
              <div style={{ width: '100%', height: '380px', background: 'var(--background-alt)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '5rem', marginBottom: '32px' }}>
                📰
              </div>
              
              <div 
                className="blog-detail-rich-body"
                dangerouslySetInnerHTML={{ __html: post.fullContent }} 
              />
            </div>

            {/* Right Sidebar Recent Articles */}
            <div className="blog-detail-sidebar">
              <div className="blog-detail-sidebar-card">
                <h3 className="blog-detail-sidebar-title">Recent Articles</h3>
                
                {recentPosts.length === 0 ? (
                  <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem' }}>No other articles published yet.</p>
                ) : (
                  <ul className="blog-detail-recent-list" style={{ listStyle: 'none' }}>
                    {recentPosts.map((recent: any) => (
                      <li key={recent.id}>
                        <div className="blog-detail-recent-item">
                          <Link href={`/blogs/${recent.slug}`} className="blog-detail-recent-title">
                            {recent.title}
                          </Link>
                          <span className="blog-detail-recent-meta">
                            {new Date(recent.publishDate).toLocaleDateString()}
                          </span>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="blog-detail-sidebar-card" style={{ background: 'var(--background-alt)' }}>
                <h3 style={{ fontSize: '1.15rem', color: 'var(--text)', marginBottom: '12px' }}>Need Press Info?</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '16px', lineHeight: '1.5' }}>
                  Contact our media relations office for assets and guidelines.
                </p>
                <Link href="/contact" className="badge badge-primary" style={{ display: 'block', textAlign: 'center', padding: '10px' }}>
                  Contact PR Office
                </Link>
              </div>
            </div>

          </div>
        </div>
      </section>
    </>
  );
}
