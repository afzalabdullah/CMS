interface WebsiteSettings {
  companyName: string;
  email?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  address?: string | null;
  socialLinks?: any | null;
  footerText?: string | null;
  seoDefaultDescription?: string | null;
}

interface FooterProps {
  settings: WebsiteSettings;
}

export default function Footer({ settings }: FooterProps) {
  const social = settings.socialLinks || {};

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <div className="company-name">{settings.companyName}</div>
            <p>{settings.seoDefaultDescription || 'Delivering premium manufacturing, distribution, and enterprise software engineering services globally.'}</p>
          </div>

          <div className="footer-col">
            <div className="footer-title">Quick Links</div>
            <ul className="footer-links">
              <li><a href="/about">About Us</a></li>
              <li><a href="/services">Our Services</a></li>
              <li><a href="/industries">Industries We Serve</a></li>
              <li><a href="/products">Products & Solutions</a></li>
            </ul>
          </div>

          <div className="footer-col">
            <div className="footer-title">Contact Directory</div>
            <ul className="footer-links">
              {settings.address && <li>📍 {settings.address}</li>}
              {settings.phone && <li>📞 {settings.phone}</li>}
              {settings.email && <li>✉️ {settings.email}</li>}
              {settings.whatsapp && <li>💬 WhatsApp: {settings.whatsapp}</li>}
            </ul>
          </div>

          <div className="footer-col">
            <div className="footer-title">Follow Us</div>
            <div className="social-icons">
              {social.facebook && (
                <a href={social.facebook} target="_blank" rel="noreferrer" className="social-icon" aria-label="Facebook">
                  FB
                </a>
              )}
              {social.twitter && (
                <a href={social.twitter} target="_blank" rel="noreferrer" className="social-icon" aria-label="Twitter">
                  TW
                </a>
              )}
              {social.linkedin && (
                <a href={social.linkedin} target="_blank" rel="noreferrer" className="social-icon" aria-label="LinkedIn">
                  LN
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <div>{settings.footerText || `© ${new Date().getFullYear()} ${settings.companyName}. All rights reserved.`}</div>
          <div>Powered by Corporate CMS</div>
        </div>
      </div>
    </footer>
  );
}
