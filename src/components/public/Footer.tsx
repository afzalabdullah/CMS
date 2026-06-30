import {
  MapPin,
  Phone,
  Mail,
  MessageSquare,
} from 'lucide-react';
import { FaFacebook, FaTwitter, FaLinkedin } from 'react-icons/fa';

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
    <footer className="bg-slate-950 text-slate-400 border-t border-slate-900/60 py-16 font-sans">
      <div className="container mx-auto px-4 max-w-6xl space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">

          {/* Col 1: Profile */}
          <div className="space-y-4">
            <div className="text-slate-100 font-extrabold text-lg tracking-tight flex items-center gap-1.5">
              <span className="text-indigo-500">⚡</span>
              {settings.companyName}
            </div>
            <p className="text-xs leading-relaxed text-slate-400 font-medium">
              {settings.seoDefaultDescription || 'Delivering premium manufacturing, distribution, and enterprise software engineering services globally.'}
            </p>
          </div>

          {/* Col 2: Quick Links */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Quick Links</h4>
            <ul className="space-y-2 text-xs font-semibold list-none pl-0">
              <li>
                <a href="/about" className="hover:text-indigo-400 transition-colors">About Us</a>
              </li>
              <li>
                <a href="/services" className="hover:text-indigo-400 transition-colors">Our Services</a>
              </li>
              <li>
                <a href="/industries" className="hover:text-indigo-400 transition-colors">Industries We Serve</a>
              </li>
              <li>
                <a href="/products" className="hover:text-indigo-400 transition-colors">Products & Solutions</a>
              </li>
            </ul>
          </div>

          {/* Col 3: Contact Directory */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Contact Directory</h4>
            <ul className="space-y-2.5 text-xs list-none pl-0 font-medium">
              {settings.address && (
                <li className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                  <span>{settings.address}</span>
                </li>
              )}
              {settings.phone && (
                <li className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>{settings.phone}</span>
                </li>
              )}
              {settings.email && (
                <li className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>{settings.email}</span>
                </li>
              )}
              {settings.whatsapp && (
                <li className="flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-slate-500 shrink-0" />
                  <span>WhatsApp: {settings.whatsapp}</span>
                </li>
              )}
            </ul>
          </div>

          {/* Col 4: Social Icons */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Follow Us</h4>
            <div className="flex gap-3">
              {social.facebook && (
                <a
                  href={social.facebook} target="_blank" rel="noreferrer"
                  className="w-9 h-9 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-slate-300 hover:text-slate-100 rounded-lg flex items-center justify-center transition-all"
                  aria-label="Facebook"
                >
                  <FaFacebook className="w-4 h-4" />
                </a>
              )}
              {social.twitter && (
                <a
                  href={social.twitter} target="_blank" rel="noreferrer"
                  className="w-9 h-9 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-slate-300 hover:text-slate-100 rounded-lg flex items-center justify-center transition-all"
                  aria-label="Twitter"
                >
                  <FaTwitter className="w-4 h-4" />
                </a>
              )}
              {social.linkedin && (
                <a
                  href={social.linkedin} target="_blank" rel="noreferrer"
                  className="w-9 h-9 bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-slate-300 hover:text-slate-100 rounded-lg flex items-center justify-center transition-all"
                  aria-label="LinkedIn"
                >
                  <FaLinkedin className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Footer Bottom info */}
        <div className="border-t border-slate-900/60 pt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 text-[10px] font-semibold text-slate-500 uppercase tracking-wider">
          <div>{settings.footerText || `© ${new Date().getFullYear()} ${settings.companyName}. All rights reserved.`}</div>
          <div>Powered by Apex CMS</div>
        </div>
      </div>
    </footer>
  );
}
