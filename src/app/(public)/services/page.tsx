import Link from 'next/link';
import { prisma } from '@/lib/prisma';

export default async function ServicesPage() {
  const services = await prisma.service.findMany({
    where: { status: 'PUBLISHED' },
    orderBy: { title: 'asc' },
  });

  return (
    <>
      {/* Hero Header */}
      <section className="services-hero">
        <div className="container">
          <h1 className="services-title">Our Capabilities & Services</h1>
          <p className="services-subtitle">Industry-leading solutions across physical manufacturing, logistics distribution, and custom software systems.</p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="section" style={{ padding: '80px 0' }}>
        <div className="container">
          {services.length === 0 ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No services published yet.</p>
          ) : (
            <div className="services-grid-3">
              {services.map((service: any) => (
                <div key={service.id} className="service-card">
                  <div className="service-card-body">
                    <span className="service-card-icon">{service.icon || '💼'}</span>
                    <h3 className="service-card-title">{service.title}</h3>
                    <p className="service-card-desc">{service.shortDescription}</p>
                    <Link href={`/services/${service.slug}`} className="service-card-link">
                      Learn More &rarr;
                    </Link>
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
