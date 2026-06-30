import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function ProductDetailPage(context: Props) {
  const { slug } = await context.params;

  const product = await prisma.product.findUnique({
    where: { slug: slug.toLowerCase().trim() },
  });

  if (!product || product.status === 'DRAFT') {
    notFound();
  }

  // Parse specifications
  const specs = (product.specifications as any) || {
    'Item Model': 'APX-' + product.slug.slice(0, 3).toUpperCase(),
    'Category Division': product.category,
    'Origin Manufacture': 'Apex Certified Facility',
    'Deployment Time': 'Immediate (1-3 Business Days)',
  };

  return (
    <>
      <div className="container">
        <div className="p-detail-grid">
          
          {/* Left Gallery (Fills with fallback Icon) */}
          <div className="p-detail-gallery">
            <div className="p-detail-main-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '6rem' }}>
              <span>📦</span>
            </div>
            <div className="p-detail-sub-imgs">
              <div className="p-detail-sub-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}><span>📂</span></div>
              <div className="p-detail-sub-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}><span>📊</span></div>
              <div className="p-detail-sub-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}><span>📄</span></div>
              <div className="p-detail-sub-img" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.5rem' }}><span>⚙️</span></div>
            </div>
          </div>

          {/* Right Product Specs & Content */}
          <div className="p-detail-content">
            <div className="p-detail-title-block">
              <div style={{ display: 'flex', gap: '12px' }}>
                <span className="badge badge-primary">{product.category}</span>
                <span className="badge badge-success">In Stock</span>
              </div>
              <h1 className="p-detail-name">{product.name}</h1>
              <p style={{ color: 'var(--text-muted)', fontSize: '1.15rem' }}>{product.shortDescription}</p>
            </div>

            {/* Content Body */}
            <div>
              <h2 style={{ fontSize: '1.35rem', marginBottom: '16px', color: 'var(--text)' }}>Product Description</h2>
              <div 
                style={{ color: 'var(--text-muted)', lineHeight: '1.7', fontSize: '1.05rem' }}
                dangerouslySetInnerHTML={{ __html: product.fullDescription }} 
              />
            </div>

            {/* Specifications Table */}
            <div>
              <h2 style={{ fontSize: '1.35rem', marginBottom: '16px', color: 'var(--text)' }}>Technical Specifications</h2>
              <table className="p-detail-spec-table">
                <tbody>
                  {Object.keys(specs).map((key) => (
                    <tr key={key}>
                      <th>{key}</th>
                      <td>{specs[key]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Actions */}
            <div className="p-detail-actions">
              <Link href="/contact" className="btn btn-primary">
                Inquire For Bulk Pricing / Order
              </Link>
              <Link href="/products" className="btn btn-outline">
                Back to Catalog
              </Link>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
