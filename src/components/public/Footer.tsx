import Link from 'next/link';
import { Mail, MapPin, MessageSquare, Phone, Zap } from 'lucide-react';
import { FaFacebook, FaLinkedin, FaTwitter } from 'react-icons/fa';

interface SocialLinks {
  facebook?: string;
  twitter?: string;
  linkedin?: string;
}

interface WebsiteSettings {
  companyName: string;
  email?: string | null;
  phone?: string | null;
  whatsapp?: string | null;
  address?: string | null;
  socialLinks?: unknown;
  footerText?: string | null;
  seoDefaultDescription?: string | null;
}

interface FooterProps {
  settings: WebsiteSettings;
}

const quickLinks = [
  { href: '/about', label: 'About Us' },
  { href: '/services', label: 'Our Services' },
  { href: '/industries', label: 'Industries We Serve' },
  { href: '/products', label: 'Products and Solutions' },
];

export default function Footer({ settings }: FooterProps) {
  const social = getSocialLinks(settings.socialLinks);
  const socialClass = 'flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white transition hover:bg-white/20';

  return (
    <footer className="border-t border-[color-mix(in_srgb,var(--pub-primary)_18%,transparent)] bg-[color-mix(in_srgb,var(--pub-primary)_18%,#0f172a)] py-16 text-white">
      <div className="container mx-auto max-w-6xl space-y-12 px-4">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-lg font-black tracking-tight text-white">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-white/12">
                <Zap className="h-4 w-4 text-[var(--pub-secondary)]" aria-hidden="true" />
              </span>
              {settings.companyName}
            </div>
            <p className="text-sm font-medium leading-6 text-white/70">
              {settings.seoDefaultDescription || 'Delivering dependable services, products, and business systems.'}
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Quick Links</h2>
            <ul className="space-y-2 text-sm font-semibold">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-white/68 transition hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Contact Directory</h2>
            <ul className="space-y-3 text-sm font-medium text-white/70">
              {settings.address && (
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[var(--pub-secondary)]" aria-hidden="true" />
                  <span>{settings.address}</span>
                </li>
              )}
              {settings.phone && (
                <li className="flex items-center gap-2">
                  <Phone className="h-4 w-4 shrink-0 text-[var(--pub-secondary)]" aria-hidden="true" />
                  <span>{settings.phone}</span>
                </li>
              )}
              {settings.email && (
                <li className="flex items-center gap-2">
                  <Mail className="h-4 w-4 shrink-0 text-[var(--pub-secondary)]" aria-hidden="true" />
                  <span>{settings.email}</span>
                </li>
              )}
              {settings.whatsapp && (
                <li className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 shrink-0 text-[var(--pub-secondary)]" aria-hidden="true" />
                  <span>WhatsApp: {settings.whatsapp}</span>
                </li>
              )}
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Follow Us</h2>
            <div className="flex gap-3">
              {social.facebook && (
                <a href={social.facebook} target="_blank" rel="noreferrer" className={socialClass} aria-label="Facebook">
                  <FaFacebook className="h-4 w-4" />
                </a>
              )}
              {social.twitter && (
                <a href={social.twitter} target="_blank" rel="noreferrer" className={socialClass} aria-label="Twitter">
                  <FaTwitter className="h-4 w-4" />
                </a>
              )}
              {social.linkedin && (
                <a href={social.linkedin} target="_blank" rel="noreferrer" className={socialClass} aria-label="LinkedIn">
                  <FaLinkedin className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-white/12 pt-8 text-xs font-bold uppercase tracking-[0.16em] text-white/55 sm:flex-row sm:items-center sm:justify-between">
          <div>{settings.footerText || `© ${new Date().getFullYear()} ${settings.companyName}. All rights reserved.`}</div>
          <div>Powered by Apex CMS</div>
        </div>
      </div>
    </footer>
  );
}

function getSocialLinks(value: unknown): SocialLinks {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return {};
  }

  const record = value as Record<string, unknown>;

  return {
    facebook: typeof record.facebook === 'string' ? record.facebook : undefined,
    twitter: typeof record.twitter === 'string' ? record.twitter : undefined,
    linkedin: typeof record.linkedin === 'string' ? record.linkedin : undefined,
  };
}
