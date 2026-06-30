import Link from 'next/link';
import type { Blog, BlogCategory, HomepageSection } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import HeroCarousel, { type HeroSlide } from '@/components/public/HeroCarousel';
import PartnersCarousel from '@/components/public/PartnersCarousel';

type HomepageSectionContent = Pick<HomepageSection, 'title' | 'subtitle' | 'description' | 'buttonText' | 'buttonLink' | 'image'>;
type BlogWithCategory = Blog & { category: BlogCategory };

// Active section helper
function isSectionActive(sections: HomepageSection[], key: string): boolean {
  const section = sections.find((s) => s.sectionKey === key);
  return section ? section.isActive : false;
}

// Get section content helper
function getSection(sections: HomepageSection[], key: string): HomepageSectionContent {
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

function parseHeroSlides(section: ReturnType<typeof getSection>): HeroSlide[] {
  if (section.image) {
    try {
      const parsed = JSON.parse(section.image);
      if (Array.isArray(parsed)) {
        return parsed.map((slide, index) => ({
          id: slide.id || `hero-${index}`,
          mediaType: slide.mediaType === 'video' ? 'video' : 'image',
          src: slide.src || '',
          title: slide.title || section.title || '',
          subtitle: slide.subtitle || section.subtitle || '',
          description: slide.description || section.description || '',
          buttonText: slide.buttonText || section.buttonText || '',
          buttonLink: slide.buttonLink || section.buttonLink || '',
          overlay: slide.overlay || 'medium',
        }));
      }
    } catch {
      // Existing sites may have a plain image URL in this field.
    }
  }

  return [
    {
      id: 'hero-default',
      mediaType: section.image && /\.(mp4|webm|ogg)$/i.test(section.image) ? 'video' : 'image',
      src: section.image || '',
      title: section.title || 'Build a better digital operation',
      subtitle: section.subtitle || 'Enterprise CMS',
      description: section.description || '',
      buttonText: section.buttonText || '',
      buttonLink: section.buttonLink || '',
      overlay: 'medium',
    },
  ];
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
  const heroSlides = parseHeroSlides(heroSec);

  return (
    <div className="w-full text-[var(--pub-text)] bg-[var(--pub-bg)] min-h-screen flex flex-col font-sans">
      
      {/* 1. Hero Section */}
      {isSectionActive(sections, 'HERO') && (
        <HeroCarousel slides={heroSlides} />
      )}

      {/* 2. Company Introduction (About) */}
      {isSectionActive(sections, 'ABOUT') && (
        <section className="py-20 px-4 bg-[var(--pub-surface)]/30 border-y border-slate-900/60">
          <div className="container mx-auto max-w-5xl">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
              <div className="space-y-5 animate-slide-up">
                <span className="text-xs font-extrabold tracking-widest text-[var(--pub-primary)] uppercase block">
                  {aboutSec.subtitle || 'Company Overview'}
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
                  {aboutSec.title || 'About Our Enterprise'}
                </h2>
                <p className="text-sm text-slate-400 leading-relaxed font-medium">
                  {aboutSec.description}
                </p>
                {aboutSec.buttonText && aboutSec.buttonLink && (
                  <div className="pt-2">
                    <Link 
                      href={aboutSec.buttonLink} 
                      className="inline-flex items-center justify-center px-5 py-2.5 bg-transparent border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-slate-100 rounded-lg text-xs font-bold transition-all duration-200"
                    >
                      {aboutSec.buttonText}
                    </Link>
                  </div>
                )}
              </div>
              <div className="w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-900/60 border border-slate-800 shadow-xl relative animate-fade-in">
                {aboutSec.image ? (
                  <img src={aboutSec.image} alt={aboutSec.title || 'About us'} className="w-full h-full object-cover" />
                ) : (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 text-xs">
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
        <section className="py-20 px-4 bg-slate-950/20">
          <div className="container mx-auto max-w-5xl space-y-12">
            <div className="text-center space-y-3 max-w-2xl mx-auto">
              {statsSec.subtitle && (
                <span className="text-xs font-extrabold tracking-widest text-[var(--pub-primary)] uppercase block">
                  {statsSec.subtitle}
                </span>
              )}
              {statsSec.title && (
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
                  {statsSec.title}
                </h2>
              )}
              {statsSec.description && (
                <p className="text-sm text-slate-400 leading-relaxed font-medium">
                  {statsSec.description}
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {stats.map((stat) => (
                <div 
                  key={stat.id} 
                  className="bg-[var(--pub-surface)]/20 border border-slate-900/60 rounded-xl p-6 text-center space-y-2 hover:-translate-y-1 transition-all duration-300 shadow-sm"
                >
                  <div className="text-3xl font-black text-[var(--pub-primary)] tracking-tight">{stat.value}</div>
                  <div className="text-xs font-semibold text-slate-400">{stat.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Services Section */}
      {isSectionActive(sections, 'SERVICES') && services.length > 0 && (
        <section className="py-20 px-4 bg-[var(--pub-surface)]/30 border-y border-slate-900/60">
          <div className="container mx-auto max-w-5xl space-y-12">
            <div className="text-center space-y-3 max-w-2xl mx-auto">
              <span className="text-xs font-extrabold tracking-widest text-[var(--pub-primary)] uppercase block">
                {servicesSec.subtitle || 'What We Offer'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
                {servicesSec.title || 'Our Services Overview'}
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed font-medium">
                {servicesSec.description}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <div 
                  key={service.id} 
                  className="bg-[var(--pub-surface)]/30 border border-slate-900/60 rounded-xl p-6 hover:-translate-y-1.5 transition-all duration-300 shadow-md flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    <div className="text-3xl text-[var(--pub-primary)]">{service.icon || '💼'}</div>
                    <h3 className="text-lg font-bold text-slate-100">{service.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed font-medium">{service.shortDescription}</p>
                  </div>
                  <Link 
                    href={`/services/${service.slug}`} 
                    className="mt-6 inline-flex items-center gap-1 text-xs font-bold text-[var(--pub-primary)] hover:opacity-85 transition-opacity"
                  >
                    Learn More ➔
                  </Link>
                </div>
              ))}
            </div>
            {servicesSec.buttonText && servicesSec.buttonLink && (
              <div className="text-center pt-4">
                <Link 
                  href={servicesSec.buttonLink} 
                  className="inline-flex items-center justify-center px-5 py-2.5 bg-transparent border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-slate-100 rounded-lg text-xs font-bold transition-all duration-200"
                >
                  {servicesSec.buttonText}
                </Link>
              </div>
            )}
          </div>
        </section>
      )}

      {/* 5. Industries Section */}
      {isSectionActive(sections, 'INDUSTRIES') && industries.length > 0 && (
        <section className="py-20 px-4 bg-slate-950/10">
          <div className="container mx-auto max-w-5xl space-y-12">
            <div className="text-center space-y-3 max-w-2xl mx-auto">
              <span className="text-xs font-extrabold tracking-widest text-[var(--pub-primary)] uppercase block">
                {industriesSec.subtitle || 'Sectors'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
                {industriesSec.title || 'Industries We Serve'}
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed font-medium">
                {industriesSec.description}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {industries.map((industry) => (
                <div 
                  key={industry.id} 
                  className="bg-[var(--pub-surface)]/20 border border-slate-900/40 rounded-xl p-6 hover:-translate-y-1.5 transition-all duration-300 shadow-md flex flex-col justify-between"
                >
                  <div className="space-y-3">
                    <h3 className="text-lg font-bold text-slate-100">{industry.name}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed font-medium">
                      {industry.overview.substring(0, 140)}
                      {industry.overview.length > 140 ? '...' : ''}
                    </p>
                  </div>
                  <Link 
                    href={`/industries/${industry.slug}`} 
                    className="mt-6 inline-flex items-center gap-1 text-xs font-bold text-[var(--pub-primary)] hover:opacity-85 transition-opacity"
                  >
                    Explore Solutions ➔
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Partners / Affiliations */}
      {isSectionActive(sections, 'PARTNERS') && partners.length > 0 && (
        <section className="overflow-hidden py-18 px-4 bg-[var(--pub-surface)]/30 border-y border-[color-mix(in_srgb,var(--pub-primary)_12%,transparent)]">
          <div className="container mx-auto max-w-6xl space-y-10">
            <div className="mx-auto max-w-2xl text-center">
              <span className="block text-xs font-extrabold tracking-widest text-[var(--pub-primary)] uppercase">
                {partnersSec.subtitle || 'Partners & Affiliations'}
              </span>
              <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold text-[var(--pub-text)] tracking-tight">
                {partnersSec.title || 'Trusted by Customers, Partners, and Affiliates'}
              </h2>
              {partnersSec.description && (
                <p className="mt-3 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)]">
                  {partnersSec.description}
                </p>
              )}
            </div>

            <PartnersCarousel partners={partners} />
          </div>
        </section>
      )}

      {/* 7. Latest Blogs & News */}
      {isSectionActive(sections, 'BLOGS') && blogs.length > 0 && (
        <section className="py-20 px-4 bg-slate-950/10">
          <div className="container mx-auto max-w-5xl space-y-12">
            <div className="text-center space-y-3 max-w-2xl mx-auto">
              <span className="text-xs font-extrabold tracking-widest text-[var(--pub-primary)] uppercase block">
                {blogsSec.subtitle || 'Insights'}
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 tracking-tight">
                {blogsSec.title || 'Latest Blogs & News'}
              </h2>
              <p className="text-sm text-slate-400 leading-relaxed font-medium">
                {blogsSec.description}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {(blogs as BlogWithCategory[]).map((blog) => (
                <div 
                  key={blog.id} 
                  className="bg-[var(--pub-surface)]/20 border border-slate-900/60 rounded-xl overflow-hidden hover:-translate-y-1.5 transition-all duration-300 shadow-md flex flex-col justify-between"
                >
                  <div className="w-full h-44 bg-slate-900/40 relative">
                    {blog.featuredImage ? (
                      <img src={blog.featuredImage} alt={blog.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 text-[10px] uppercase font-bold tracking-wider">
                        📰 <em>Featured Image</em>
                      </div>
                    )}
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        <span>{blog.category.name}</span>
                        <span>&bull;</span>
                        <span>{new Date(blog.publishDate).toLocaleDateString()}</span>
                      </div>
                      <h3 className="text-sm font-bold text-slate-100 line-clamp-2 leading-snug">{blog.title}</h3>
                      <p className="text-[11px] text-slate-400 leading-relaxed line-clamp-3 font-medium">{blog.shortDescription}</p>
                    </div>
                    <Link 
                      href={`/blogs/${blog.slug}`} 
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[var(--pub-primary)] hover:opacity-85 transition-opacity pt-2"
                    >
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
        <section className="py-20 px-4 bg-gradient-to-br from-indigo-950/20 via-slate-900 to-slate-950/30 border-t border-slate-900/60 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.06),transparent_50%)]" />
          <div className="container mx-auto max-w-4xl space-y-6 relative z-10">
            <span className="text-xs font-extrabold tracking-widest text-[var(--pub-secondary)] uppercase block">
              {ctaSec.subtitle || 'Partner With Us'}
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight leading-tight">
              {ctaSec.title || 'Let\'s Build Something Exceptional'}
            </h2>
            <p className="text-sm text-slate-400 max-w-2xl mx-auto leading-relaxed font-medium">
              {ctaSec.description}
            </p>
            {ctaSec.buttonText && ctaSec.buttonLink && (
              <div className="pt-4">
                <Link 
                  href={ctaSec.buttonLink} 
                  className="inline-flex items-center justify-center px-6 py-3 bg-[var(--pub-secondary)] hover:opacity-90 text-white rounded-lg text-sm font-bold shadow-lg shadow-[var(--pub-secondary)]/25 transition-all duration-350"
                >
                  {ctaSec.buttonText}
                </Link>
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
