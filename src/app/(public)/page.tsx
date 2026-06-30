import Link from 'next/link';
import { prisma } from '@/lib/prisma';
import styles from './homepage.module.css';

// Active section helper
function isSectionActive(sections: any[], key: string): boolean {
  const section = sections.find((s) => s.sectionKey === key);
  return section ? section.isActive : false;
}

// Get section content helper
function getSection(sections: any[], key: string) {
  return (
    sections.find((s) => s.sectionKey === key) || {
      title: '',
      subtitle: '',
      description: '',
      buttonText: '',
      buttonLink: '',
      image: null,
    }
  );
}

export default async function Homepage() {
  // Query all database elements in parallel
  const [sections, stats, services, industries, partners, blogs] = await Promise.all([
    prisma.homepageSection.findMany({ orderBy: { order: 'asc' } }),
    prisma.statsCounter.findMany({ where: { isActive: true }, orderBy: { order: 'asc' } }),
    prisma.service.findMany({ where: { status: 'PUBLISHED' }, take: 6, orderBy: { createdAt: 'desc' } }),
    prisma.industry.findMany({ where: { status: 'PUBLISHED' }, take: 6, orderBy: { createdAt: 'desc' } }),
    prisma.partner.findMany({ where: { isActive: true }, orderBy: { order: 'asc' } }),
    prisma.blog.findMany({
      where: { status: 'PUBLISHED' },
      take: 3,
      include: { category: true },
      orderBy: { publishDate: 'desc' },
    }),
  ]);

  const heroSec = getSection(sections, 'HERO');
  const aboutSec = getSection(sections, 'ABOUT');
  const statsSec = getSection(sections, 'STATS');
  const servicesSec = getSection(sections, 'SERVICES');
  const industriesSec = getSection(sections, 'INDUSTRIES');
  const partnersSec = getSection(sections, 'PARTNERS');
  const blogsSec = getSection(sections, 'BLOGS');
  const ctaSec = getSection(sections, 'CTA');

  return (
    <div className={styles.pageWrapper}>
      {/* 1. Hero Section */}
      {isSectionActive(sections, 'HERO') && (
        <section className={styles.hero}>
          <div className="container">
            <div className={styles.heroContent}>
              {heroSec.subtitle && <span className={styles.heroSubtitle}>{heroSec.subtitle}</span>}
              {heroSec.title && <h1 className={styles.heroTitle}>{heroSec.title}</h1>}
              {heroSec.description && <p className={styles.heroDesc}>{heroSec.description}</p>}
              {heroSec.buttonText && heroSec.buttonLink && (
                <Link href={heroSec.buttonLink} className="btn btn-primary btn-lg">
                  {heroSec.buttonText}
                </Link>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 2. Company Introduction (About) */}
      {isSectionActive(sections, 'ABOUT') && (
        <section className={`${styles.section} ${styles.sectionAlt}`}>
          <div className="container">
            <div className={styles.aboutGrid}>
              <div className={styles.aboutText}>
                <span className={styles.sectionSubtitle}>{aboutSec.subtitle || 'Company Overview'}</span>
                <h2 className={styles.sectionTitle}>{aboutSec.title || 'About Our Enterprise'}</h2>
                <p className={styles.sectionDesc}>{aboutSec.description}</p>
                {aboutSec.buttonText && aboutSec.buttonLink && (
                  <Link href={aboutSec.buttonLink} className="btn btn-outline" style={{ alignSelf: 'flex-start' }}>
                    {aboutSec.buttonText}
                  </Link>
                )}
              </div>
              <div className={styles.aboutImageWrapper}>
                {aboutSec.image ? (
                  <img src={aboutSec.image} alt={aboutSec.title || 'About us'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div className={styles.placeholderImg}>
                    📷 <em>Company Profile Image</em>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. Stats Section */}
      {isSectionActive(sections, 'STATS') && stats.length > 0 && (
        <section className={styles.section}>
          <div className="container">
            <div className={styles.sectionHeader}>
              {statsSec.subtitle && <span className={styles.sectionSubtitle}>{statsSec.subtitle}</span>}
              {statsSec.title && <h2 className={styles.sectionTitle}>{statsSec.title}</h2>}
              {statsSec.description && <p className={styles.sectionDesc}>{statsSec.description}</p>}
            </div>
            <div className={styles.statsGrid}>
              {stats.map((stat) => (
                <div key={stat.id} className={styles.statCard}>
                  <div className={styles.statValue}>{stat.value}</div>
                  <div className={styles.statLabel}>{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Services Section */}
      {isSectionActive(sections, 'SERVICES') && services.length > 0 && (
        <section className={`${styles.section} ${styles.sectionAlt}`}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <span className={styles.sectionSubtitle}>{servicesSec.subtitle || 'What We Offer'}</span>
              <h2 className={styles.sectionTitle}>{servicesSec.title || 'Our Services Overview'}</h2>
              <p className={styles.sectionDesc}>{servicesSec.description}</p>
            </div>
            <div className={styles.cardGrid}>
              {services.map((service) => (
                <div key={service.id} className={styles.card}>
                  <div className={styles.cardBody}>
                    <div style={{ fontSize: '2rem' }}>{service.icon || '💼'}</div>
                    <h3 className={styles.cardTitle}>{service.title}</h3>
                    <p className={styles.cardDesc}>{service.shortDescription}</p>
                    <Link href={`/services/${service.slug}`} className={styles.cardLink}>
                      Learn More ➔
                    </Link>
                  </div>
                </div>
              ))}
            </div>
            {servicesSec.buttonText && servicesSec.buttonLink && (
              <div style={{ textAlign: 'center', marginTop: '48px' }}>
                <Link href={servicesSec.buttonLink} className="btn btn-outline">
                  {servicesSec.buttonText}
                </Link>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 5. Industries Section */}
      {isSectionActive(sections, 'INDUSTRIES') && industries.length > 0 && (
        <section className={styles.section}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <span className={styles.sectionSubtitle}>{industriesSec.subtitle || 'Sectors'}</span>
              <h2 className={styles.sectionTitle}>{industriesSec.title || 'Industries We Serve'}</h2>
              <p className={styles.sectionDesc}>{industriesSec.description}</p>
            </div>
            <div className={styles.cardGrid}>
              {industries.map((industry) => (
                <div key={industry.id} className={styles.card}>
                  <div className={styles.cardBody}>
                    <h3 className={styles.cardTitle}>{industry.name}</h3>
                    <p className={styles.cardDesc}>
                      {industry.overview.substring(0, 150)}
                      {industry.overview.length > 150 ? '...' : ''}
                    </p>
                    <Link href={`/industries/${industry.slug}`} className={styles.cardLink}>
                      Explore Solutions ➔
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Partners / Certifications */}
      {isSectionActive(sections, 'PARTNERS') && partners.length > 0 && (
        <section className={`${styles.section} ${styles.sectionAlt}`}>
          <div className="container">
            <div className={styles.sectionHeader} style={{ marginBottom: '40px' }}>
              <span className={styles.sectionSubtitle}>{partnersSec.subtitle || 'Trust'}</span>
              <h2 className={styles.sectionTitle}>{partnersSec.title || 'Our Global Partners'}</h2>
            </div>
            <div className={styles.partnersContainer}>
              {partners.map((partner) => (
                <div key={partner.id} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <img src={partner.logoUrl} alt={partner.name} className={styles.partnerLogo} />
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: '8px' }}>{partner.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Latest Blogs & News */}
      {isSectionActive(sections, 'BLOGS') && blogs.length > 0 && (
        <section className={styles.section}>
          <div className="container">
            <div className={styles.sectionHeader}>
              <span className={styles.sectionSubtitle}>{blogsSec.subtitle || 'Insights'}</span>
              <h2 className={styles.sectionTitle}>{blogsSec.title || 'Latest Blogs & News'}</h2>
              <p className={styles.sectionDesc}>{blogsSec.description}</p>
            </div>
            <div className={styles.blogGrid}>
              {blogs.map((blog) => (
                <div key={blog.id} className={styles.blogCard}>
                  {blog.featuredImage ? (
                    <img src={blog.featuredImage} alt={blog.title} style={{ width: '100%', height: '200px', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ height: '200px', background: 'var(--surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dim)' }}>
                      📰 <em>Blog Featured Image</em>
                    </div>
                  )}
                  <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    <div className={styles.blogMeta}>
                      <span>{blog.category.name}</span>
                      <span>•</span>
                      <span>{new Date(blog.publishDate).toLocaleDateString()}</span>
                    </div>
                    <h3 style={{ fontSize: '1.25rem', color: 'var(--text)' }}>{blog.title}</h3>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineContent: '1.5' }}>{blog.shortDescription}</p>
                    <Link href={`/blogs/${blog.slug}`} className={styles.cardLink}>
                      Read Article ➔
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Call to Action */}
      {isSectionActive(sections, 'CTA') && (
        <section className={styles.ctaSection}>
          <div className="container">
            <div className={styles.ctaContainer}>
              <span className={styles.sectionSubtitle} style={{ color: 'var(--secondary)' }}>
                {ctaSec.subtitle || 'Partner With Us'}
              </span>
              <h2 className={styles.sectionTitle} style={{ fontSize: '2.5rem' }}>
                {ctaSec.title || 'Let\'s Build Something Exceptional'}
              </h2>
              <p className={styles.sectionDesc} style={{ color: 'rgba(255,255,255,0.7)' }}>
                {ctaSec.description}
              </p>
              {ctaSec.buttonText && ctaSec.buttonLink && (
                <div style={{ marginTop: '16px' }}>
                  <Link href={ctaSec.buttonLink} className="btn btn-secondary btn-lg">
                    {ctaSec.buttonText}
                  </Link>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
