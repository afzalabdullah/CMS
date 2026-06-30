import { prisma } from '@/lib/prisma';

export default async function AboutPage() {
  const settings = await prisma.websiteSettings.findFirst() || {
    companyName: 'Apex Enterprises',
  };

  return (
    <>
      {/* Hero Header */}
      <section className="about-hero">
        <div className="container">
          <h1 className="about-title">About Our Enterprise</h1>
          <p className="about-subtitle">Pioneering standard-setting operations across manufacturing, supply chain logistics, and software engineering.</p>
        </div>
      </section>

      {/* Corporate Overview & Pillars */}
      <section className="section" style={{ padding: '80px 0' }}>
        <div className="container">
          <div className="card-grid">
            <div className="card-about">
              <h2 className="card-about-title"><span>🏢</span> Corporate History</h2>
              <div className="rich-content">
                <p>Founded in 2012, {settings.companyName} has grown from a local logistics supplier into a multi-national conglomerate spanning FMCG manufacturing, state-of-the-art software systems, and global distribution logistics networks.</p>
                <p>We pride ourselves on technological adaptability and rigorous operational principles, ensuring our stakeholders and clients receive unmatched efficiency and support.</p>
              </div>
            </div>

            <div className="card-about">
              <h2 className="card-about-title"><span>🎯</span> CEO Statement</h2>
              <div className="ceo-quote">
                &ldquo;Our vision is not simply to grow, but to architect sustainable infrastructure and software systems that empower tomorrow's industries to run friction-free.&rdquo;
              </div>
              <div>
                <div className="ceo-name">Abdullah Afzal</div>
                <div className="ceo-title">Founder & CEO, {settings.companyName}</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vision & Values */}
      <section className="section" style={{ padding: '80px 0', background: 'var(--background-alt)' }}>
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2>Our Founding Core Values</h2>
            <p style={{ color: 'var(--text-muted)' }}>The guiding principles that steer our day-to-day choices and long-term directions.</p>
          </div>

          <div className="values-grid">
            <div className="value-item">
              <div style={{ fontSize: '2rem', marginBottom: '16px' }}>🛡️</div>
              <h3 className="value-title">Incorruptible Integrity</h3>
              <p style={{ color: 'var(--text-muted)' }}>We stand by absolute transparency, ethical business standards, and honest project assessments.</p>
            </div>

            <div className="value-item">
              <div style={{ fontSize: '2rem', marginBottom: '16px' }}>🚀</div>
              <h3 className="value-title">Constant Innovation</h3>
              <p style={{ color: 'var(--text-muted)' }}>We constantly refine our mechanical systems and software modules to maintain state-of-the-art reliability.</p>
            </div>

            <div className="value-item">
              <div style={{ fontSize: '2rem', marginBottom: '16px' }}>🌍</div>
              <h3 className="value-title">Global Stewardship</h3>
              <p style={{ color: 'var(--text-muted)' }}>Building operations that minimize environmental footprints and actively improve local community wealth.</p>
            </div>
          </div>
        </div>
      </section>

      {/* History Timeline */}
      <section className="section" style={{ padding: '80px 0' }}>
        <div className="container" style={{ maxWidth: '800px' }}>
          <div style={{ textAlign: 'center', marginBottom: '48px' }}>
            <h2>Corporate Growth Timeline</h2>
            <p style={{ color: 'var(--text-muted)' }}>A track record of constant expansion and service validation.</p>
          </div>

          <div className="timeline">
            <div className="timeline-item">
              <div className="timeline-year">2012</div>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--text)', marginBottom: '8px' }}>Conglomerate Foundation</h3>
              <p className="timeline-desc">Initialized basic logistics operations and client distributions in textile processing centers.</p>
            </div>

            <div className="timeline-item">
              <div className="timeline-year">2017</div>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--text)', marginBottom: '8px' }}>FMCG & Supply Chain Expansion</h3>
              <p className="timeline-desc">Added custom food processing operations and warehousing facilities handling large export volumes.</p>
            </div>

            <div className="timeline-item">
              <div className="timeline-year">2022</div>
              <h3 style={{ fontSize: '1.15rem', color: 'var(--text)', marginBottom: '8px' }}>Software Engineering Launch</h3>
              <p className="timeline-desc">Launched custom ERP development division supplying automated workflow modules directly to factory floors.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
