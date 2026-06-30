import { prisma } from '@/lib/prisma';
import ContactForm from '@/components/public/ContactForm';

export default async function ContactPage() {
  const settings = await prisma.websiteSettings.findFirst() || {
    companyName: 'Apex Enterprises',
    email: 'info@apexcorp.com',
    phone: '+1 234 567 890',
    address: '123 Business Rd, Tech Suite 500, Silicon Valley, CA',
    googleMapIframe: '',
  };

  const defaultIframe = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3172.332530030438!2d-122.01116148469502!3d37.3346803798425!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x808fb591273517df%3A0x47ed333ee7f9024f!2sApple%20Park!5e0!3m2!1sen!2sus!4v1625000000000!5m2!1sen!2sus`;
  const mapIframe = settings.googleMapIframe || defaultIframe;

  return (
    <>
      {/* Hero Header */}
      <section className="contact-hero">
        <div className="container">
          <h1 className="contact-title">Contact Us</h1>
          <p className="contact-subtitle">Have questions or want to discuss a quote? Get in touch with our department-wise divisions.</p>
        </div>
      </section>

      {/* Grid */}
      <section className="section" style={{ padding: '80px 0' }}>
        <div className="container">
          <div className="contact-page-grid">
            {/* Form */}
            <div>
              <ContactForm />
            </div>

            {/* Timings & Addresses */}
            <div className="contact-info-col">
              <div className="contact-info-card">
                <div className="contact-info-title">
                  Headquarters Information
                </div>
                <ul className="contact-info-list">
                  <li className="contact-info-item">
                    <span className="contact-info-icon">📍</span>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text)' }}>Office Address</div>
                      <div>{settings.address}</div>
                    </div>
                  </li>

                  <li className="contact-info-item">
                    <span className="contact-info-icon">📞</span>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text)' }}>Phone Lines</div>
                      <div>{settings.phone}</div>
                    </div>
                  </li>

                  <li className="contact-info-item">
                    <span className="contact-info-icon">✉️</span>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text)' }}>General Support Email</div>
                      <div>{settings.email}</div>
                    </div>
                  </li>

                  <li className="contact-info-item">
                    <span className="contact-info-icon">💬</span>
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text)' }}>WhatsApp Business</div>
                      <div>{settings.whatsapp}</div>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="contact-info-card">
                <div className="contact-info-title">
                  Department Directories
                </div>
                <ul className="contact-info-list">
                  <li className="contact-info-item">
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text)' }}>Sales & Quotes Division</div>
                      <div style={{ fontSize: '0.9rem' }}>Email: sales@apexcorp.com | Phone: ext. 102</div>
                    </div>
                  </li>
                  <li className="contact-info-item">
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text)' }}>HR & Careers Division</div>
                      <div style={{ fontSize: '0.9rem' }}>Email: talent@apexcorp.com | Phone: ext. 104</div>
                    </div>
                  </li>
                  <li className="contact-info-item">
                    <div>
                      <div style={{ fontWeight: 600, color: 'var(--text)' }}>Operations & Partners</div>
                      <div style={{ fontSize: '0.9rem' }}>Email: operations@apexcorp.com | Phone: ext. 106</div>
                    </div>
                  </li>
                </ul>
              </div>

              <div className="contact-info-card" style={{ background: 'var(--background-alt)' }}>
                <div style={{ fontWeight: 600, color: 'var(--text)', marginBottom: '8px' }}>⏱️ Office Timings</div>
                <div style={{ fontSize: '0.95rem', color: 'var(--text-muted)' }}>
                  Monday &ndash; Friday: 09:00 AM &ndash; 06:00 PM (PST / EST)<br />
                  Saturday &ndash; Sunday: Closed
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Google Map Section */}
      <section className="contact-map-section">
        <iframe 
          src={mapIframe} 
          className="contact-map-iframe" 
          allowFullScreen={false} 
          loading="lazy" 
          title="Office Location Map"
        />
      </section>
    </>
  );
}
