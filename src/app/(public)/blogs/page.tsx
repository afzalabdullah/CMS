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

  // Get categories for sidebar
  const categories = await prisma.blogCategory.findMany({
    orderBy: { name: 'asc' },
  });

  // Query posts
  const posts = await prisma.blog.findMany({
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
    include: {
      category: true,
    },
    orderBy: {
      publishDate: 'desc',
    },
  });

  return (
    <>
      {/* Hero Header */}
      <section className="blogs-hero">
        <div className="container">
          <h1 className="blogs-title">Company News & Insights</h1>
          <p className="blogs-subtitle">Keep up-to-date with our active industry audits, supply chain milestones, and software system releases.</p>
        </div>
      </section>

      {/* Main Grid */}
      <section className="section" style={{ padding: '80px 0' }}>
        <div className="container">
          <div className="blogs-layout-grid">
            
            {/* Left Posts Listing */}
            <div>
              {posts.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>No articles found in this category.</p>
              ) : (
                <div className="blogs-grid-2">
                  {posts.map((post: any) => (
                    <div key={post.id} className="blog-list-card">
                      {/* Fallback Image */}
                      <div style={{ width: '100%', height: '200px', background: 'var(--background-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', borderBottom: '1px solid var(--border)' }}>
                        📰
                      </div>
                      
                      <div className="blog-list-card-body">
                        <div className="blog-list-meta">
                          <span>📅 {new Date(post.publishDate).toLocaleDateString()}</span>
                          <span>👤 {post.author}</span>
                        </div>
                        <h3 className="blog-list-card-title">{post.title}</h3>
                        <p className="blog-list-card-desc">{post.shortDescription}</p>
                        
                        <Link href={`/blogs/${post.slug}`} className="blog-list-card-link">
                          Read Full Article &rarr;
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Sidebar Category Filters */}
            <div className="blogs-sidebar">
              <div className="blogs-sidebar-card">
                <h3 className="blogs-sidebar-title">Categories</h3>
                <ul className="blogs-cat-list">
                  <li>
                    <Link href="/blogs" className={`blogs-cat-link ${!categorySlug ? 'active' : ''}`}>
                      <span>All Articles</span>
                    </Link>
                  </li>
                  {categories.map((cat: any) => (
                    <li key={cat.id}>
                      <Link 
                        href={`/blogs?category=${cat.slug}`}
                        className={`blogs-cat-link ${categorySlug === cat.slug ? 'active' : ''}`}
                      >
                        <span>{cat.name}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

          </div>
        </div>
      </section>
    </>
  );
}
