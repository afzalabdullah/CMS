import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function IndustryDetailPage(context: Props) {
  const { slug } = await context.params;

  const industry = await prisma.industry.findUnique({
    where: { slug: slug.toLowerCase().trim() },
    include: {
      services: {
        include: {
          service: true,
        },
      },
    },
  });

  if (!industry || industry.status === 'DRAFT') {
    notFound();
  }

  return (
    <>
      {/* Industry Header Banner */}
      <section className="ind-detail-hero">
        <div className="container">
          <div style={{ marginBottom: '16px' }}>
            <span className="badge badge-primary">Industry Sector Vertical</span>
          </div>
          <h1 className="ind-detail-title">{industry.name}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '700px' }}>
            Specialized engineering and compliance answers tailored for the {industry.name} workspace.
          </p>
        </div>
      </section>

      {/* Overview Block */}
      <section className="section" style={{ padding: '80px 0' }}>
        <div className="container">
          <div className="ind-grid-2">
            <div>
              <h2 style={{ fontSize: '1.75rem', marginBottom: '20px', color: 'var(--text)' }}>Sector Overview</h2>
              <div 
                className="ind-rich-block"
                dangerouslySetInnerHTML={{ __html: industry.overview }} 
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', justifySelf: 'center', justifyContent: 'center' }}>
              <div style={{ padding: '32px', background: 'var(--surface)', borderRadius: 'var(--radius-md)', border: '1px solid var(--surface-border)' }}>
                <h3 style={{ fontSize: '1.2rem', marginBottom: '12px' }}>⏱️ Need Assistance?</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '20px' }}>
                  Our sales managers have certified experience in auditing operations, logistics compliance pipelines, and factory ERP integrations for {industry.name}.
                </p>
                <Link href="/contact" className="btn btn-primary" style={{ width: '100%' }}>
                  Talk to a Specialist
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Challenges & Solutions */}
      <section className="ind-problem-solution" style={{ padding: '80px 0' }}>
        <div className="container">
          <div className="grid grid-2">
            <div className="ind-problem-card">
              <h3 style={{ color: 'var(--danger)', fontSize: '1.35rem', marginBottom: '16px', display: 'flex', gap: '8px' }}>
                <span>⚠️</span> Common Market Obstacles
              </h3>
              <div 
                style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: '1.7' }}
                dangerouslySetInnerHTML={{ __html: industry.challenges || '' }} 
              />
            </div>

            <div className="ind-sol-card">
              <h3 style={{ color: 'var(--success)', fontSize: '1.35rem', marginBottom: '16px', display: 'flex', gap: '8px' }}>
                <span>✓</span> Our Integrated Solutions
              </h3>
              <div 
                style={{ color: 'var(--text-muted)', fontSize: '1rem', lineHeight: '1.7' }}
                dangerouslySetInnerHTML={{ __html: industry.solutions || '' }} 
              />
            </div>
          </div>
        </div>
      </section>

      {/* Related Services */}
      {industry.services && industry.services.length > 0 && (
        <section className="section" style={{ padding: '80px 0' }}>
          <div className="container">
            <div style={{ textAlign: 'center', marginBottom: '48px' }}>
              <h2>Integrated Services for this Sector</h2>
              <p style={{ color: 'var(--text-muted)' }}>Proven solutions we deploy regularly to support this vertical.</p>
            </div>

            <div className="ind-related-grid">
              {industry.services.map((is: any) => (
                <div key={is.service.id} className="ind-related-card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '2rem' }}>{is.service.icon || '💼'}</span>
                    <span className="badge badge-success">Active</span>
                  </div>
                  <h3 style={{ fontSize: '1.25rem', color: 'var(--text)' }}>{is.service.title}</h3>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: '1.5' }}>
                    {is.service.shortDescription}
                  </p>
                  <Link href={`/services/${is.service.slug}`} className="btn btn-outline btn-sm" style={{ marginTop: 'auto' }}>
                    Read Capability Detail &rarr;
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
