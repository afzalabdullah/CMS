import { notFound } from 'next/navigation';
import Link from 'next/link';
import { prisma } from '@/lib/prisma';

interface Props {
  params: Promise<{ slug: string }>;
}

export default async function ServiceDetailPage(context: Props) {
  const { slug } = await context.params;

  const service = await prisma.service.findUnique({
    where: { slug: slug.toLowerCase().trim() },
    include: {
      industries: {
        include: {
          industry: true,
        },
      },
    },
  });

  if (!service || service.status === 'DRAFT') {
    notFound();
  }

  // Parse details safely
  const benefits = (service.benefits as string[]) || [
    'Optimized efficiency and lower operations overhead',
    'Real-time tracking and automated status updates',
    'Dedicated support engineering response',
  ];

  const features = (service.features as string[]) || [
    'Highly compatible enterprise architecture integrations',
    'Cloud-native data schemas and high security keys',
    'Automated reports delivery configurations',
  ];

  return (
    <>
      {/* Service Header Banner */}
      <section className="serv-detail-hero">
        <div className="container">
          <div className="serv-detail-meta" style={{ marginBottom: '16px' }}>
            <span className="badge badge-primary">Service Capability</span>
            <span style={{ fontSize: '2rem' }}>{service.icon || '💼'}</span>
          </div>
          <h1 className="serv-detail-title">{service.title}</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', maxWidth: '700px' }}>
            {service.shortDescription}
          </p>
        </div>
      </section>

      {/* Main Details Panel */}
      <section className="section" style={{ padding: '80px 0' }}>
        <div className="container">
          <div className="serv-grid-layout">
            
            {/* Left Main Description */}
            <div className="serv-main-content">
              <div>
                <h2 style={{ fontSize: '1.75rem', marginBottom: '20px', color: 'var(--text)' }}>Service Capability Overview</h2>
                <div 
                  style={{ color: 'var(--text-muted)', fontSize: '1.1rem', lineHeight: '1.8' }}
                  dangerouslySetInnerHTML={{ __html: service.fullDescription }} 
                />
              </div>

              {/* Technical Features & Benefits Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px', borderTop: '1px solid var(--border)', paddingTop: '40px' }}>
                <div>
                  <h3 style={{ fontSize: '1.3rem', marginBottom: '16px', color: 'var(--text)' }}>Core Features & Stack</h3>
                  <ul className="serv-features-list">
                    {features.map((feat, index) => (
                      <li key={index} className="serv-list-item">
                        <span className="serv-list-icon">&mdash;</span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 style={{ fontSize: '1.3rem', marginBottom: '16px', color: 'var(--text)' }}>Target Benefits</h3>
                  <ul className="serv-benefits-list">
                    {benefits.map((ben, index) => (
                      <li key={index} className="serv-list-item">
                        <span className="serv-list-icon">✓</span>
                        <span>{ben}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>

            {/* Right Sidebar Form / Context */}
            <div className="serv-sidebar">
              <div className="serv-sidebar-card">
                <h3 className="serv-sidebar-title">Book an Inquiry</h3>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
                  Need this service customized for your factory floor or logistics branch? Talk with our sales team.
                </p>
                <Link href="/contact" className="btn btn-primary" style={{ width: '100%' }}>
                  Request Service Quote
                </Link>
              </div>

              {service.industries && service.industries.length > 0 && (
                <div className="serv-sidebar-card">
                  <h3 className="serv-sidebar-title">Relevant Industry Sectors</h3>
                  <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {service.industries.map((is: any) => (
                      <li key={is.industry.id}>
                        <Link 
                          href={`/industries/${is.industry.slug}`}
                          className="badge badge-primary" 
                          style={{ display: 'block', textAlign: 'center', padding: '8px 12px' }}
                        >
                          🏭 {is.industry.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

          </div>
        </div>
      </section>
    </>
  );
}
