import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export default async function ProductsPage() {
  const products = await prisma.product.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { name: 'asc' },
  });

  // Group products by category
  const categories: { [key: string]: typeof products } = {};
  products.forEach((prod: any) => {
    if (!categories[prod.category]) {
      categories[prod.category] = [];
    }
    categories[prod.category].push(prod);
  });

  return (
    <>
      {/* Hero Header */}
      <section className="prod-hero">
        <div className="container">
          <h1 className="prod-title">Our Products & Solutions</h1>
          <p className="prod-subtitle">Browse our physical inventory catalogs, distribution machinery, and enterprise systems software products.</p>
        </div>
      </section>

      {/* Categories Loop */}
      <section className="section" style={{ padding: '80px 0' }}>
        <div className="container">
          {products.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No products published yet.</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '64px' }}>
              {Object.keys(categories).map((catName) => (
                <div key={catName}>
                  <h2 className="prod-category-title">{catName}</h2>
                  <div className="prod-grid-3">
                    {categories[catName].map((product: any) => (
                      <div key={product.id} className="prod-card">
                        {/* Fallback image */}
                        <div style={{ width: '100%', height: '220px', background: 'var(--background-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem', borderBottom: '1px solid var(--border)' }}>
                          📦
                        </div>

                        <div className="prod-card-body">
                          <h3 className="prod-card-title">{product.name}</h3>
                          <p className="prod-card-desc">{product.shortDescription}</p>

                          <div className="prod-card-footer">
                            <span className="badge badge-success">Available</span>
                            <Link href={`/products/${product.slug}`} className="btn btn-outline btn-sm">
                              View Specs
                            </Link>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
