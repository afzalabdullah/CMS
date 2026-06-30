'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import {
  Palette,
  Building,
  Phone,
  Link2,
  Search,
  Save,
  Loader2,
  Globe,
  Sparkles
} from 'lucide-react';
import { FaFacebook, FaTwitter, FaLinkedin } from 'react-icons/fa';
import MediaPicker from '@/components/admin/MediaPicker';

export default function SettingsAdminPage() {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [companyName, setCompanyName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [faviconUrl, setFaviconUrl] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [address, setAddress] = useState('');
  const [footerText, setFooterText] = useState('');
  const [googleMapIframe, setGoogleMapIframe] = useState('');
  const [seoDefaultTitle, setSeoDefaultTitle] = useState('');
  const [seoDefaultDescription, setSeoDefaultDescription] = useState('');

  // Colors states
  const [themePrimaryColor, setThemePrimaryColor] = useState('#0f766e');
  const [themeSecondaryColor, setThemeSecondaryColor] = useState('#2563eb');
  const [themeBackgroundColor, setThemeBackgroundColor] = useState('#f6f8fb');
  const [themeSurfaceColor, setThemeSurfaceColor] = useState('#ffffff');
  const [themeTextColor, setThemeTextColor] = useState('#111827');

  // Social links
  const [facebook, setFacebook] = useState('');
  const [twitter, setTwitter] = useState('');
  const [linkedin, setLinkedin] = useState('');

  // Media Picker Open states
  const [isLogoPickerOpen, setIsLogoPickerOpen] = useState(false);
  const [isFaviconPickerOpen, setIsFaviconPickerOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    fetch('/api/settings')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load website settings');
        return res.json();
      })
      .then((data) => {
        if (!isMounted) return;

        setCompanyName(data.companyName || '');
        setLogoUrl(data.logoUrl || '');
        setFaviconUrl(data.faviconUrl || '');
        setEmail(data.email || '');
        setPhone(data.phone || '');
        setWhatsapp(data.whatsapp || '');
        setAddress(data.address || '');
        setFooterText(data.footerText || '');
        setGoogleMapIframe(data.googleMapIframe || '');
        setSeoDefaultTitle(data.seoDefaultTitle || '');
        setSeoDefaultDescription(data.seoDefaultDescription || '');

        setThemePrimaryColor(data.themePrimaryColor || '#0f766e');
        setThemeSecondaryColor(data.themeSecondaryColor || '#2563eb');
        setThemeBackgroundColor(data.themeBackgroundColor || '#f6f8fb');
        setThemeSurfaceColor(data.themeSurfaceColor || '#ffffff');
        setThemeTextColor(data.themeTextColor || '#111827');

        const social = data.socialLinks || {};
        setFacebook(social.facebook || '');
        setTwitter(social.twitter || '');
        setLinkedin(social.linkedin || '');
      })
      .catch((err: unknown) => {
        if (isMounted) toast.error(err instanceof Error ? err.message : 'Failed to fetch settings');
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const applyPreset = (primary: string, secondary: string, bg: string, surface: string, text: string) => {
    setThemePrimaryColor(primary);
    setThemeSecondaryColor(secondary);
    setThemeBackgroundColor(bg);
    setThemeSurfaceColor(surface);
    setThemeTextColor(text);
    toast.success('Theme preset applied. Click Save to apply it across the website and admin panel.');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    const payload = {
      companyName,
      logoUrl,
      faviconUrl,
      email,
      phone,
      whatsapp,
      address,
      footerText,
      googleMapIframe,
      seoDefaultTitle,
      seoDefaultDescription,
      themePrimaryColor,
      themeSecondaryColor,
      themeBackgroundColor,
      themeSurfaceColor,
      themeTextColor,
      socialLinks: {
        facebook,
        twitter,
        linkedin,
      },
    };

    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error('Failed to update website settings');
      toast.success('Global website settings updated successfully!');

      // Force reload page to apply dynamic variables immediately
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to save configurations');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
      {/* Title Header */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-50 border border-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
          <Globe className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Global Website Settings</h1>
          <p className="text-sm text-slate-500 mt-0.5">Manage global configuration, dynamic theme engine, branding profiles, and metadata presets.</p>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 flex flex-col items-center justify-center text-slate-400 gap-3 shadow-sm">
          <Loader2 className="w-8 h-8 animate-spin text-slate-400" />
          <span className="text-sm font-medium">Loading system configurations...</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Section 1: Color Customizer */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-6">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Palette className="w-4 h-4 text-slate-500" />
              <h2 className="text-sm font-bold text-slate-900">Global Website Color Customizer</h2>
            </div>
            <p className="text-xs text-slate-500 -mt-2 leading-relaxed">
              Design the color parameters. Applied dynamic color updates will take effect on the public corporate site in real-time.
            </p>

            {/* Presets Row */}
            <div className="bg-slate-50 border border-slate-200/60 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center gap-3 text-xs">
              <span className="font-semibold text-slate-600 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                Theme Presets:
              </span>
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => applyPreset('#4f46e5', '#06b6d4', '#f8fafc', '#ffffff', '#0f172a')} className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-md font-medium transition-all cursor-pointer">SaaS Indigo</button>
                <button type="button" onClick={() => applyPreset('#0284c7', '#0d9488', '#f5f9fc', '#ffffff', '#102033')} className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-md font-medium transition-all cursor-pointer">SaaS Sky</button>
                <button type="button" onClick={() => applyPreset('#059669', '#2563eb', '#f6fbf9', '#ffffff', '#0f1f1a')} className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-md font-medium transition-all cursor-pointer">SaaS Emerald</button>
                <button type="button" onClick={() => applyPreset('#0f766e', '#2563eb', '#f6f8fb', '#ffffff', '#111827')} className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-md font-medium transition-all cursor-pointer">Corporate Teal</button>
                <button type="button" onClick={() => applyPreset('#1e3a8a', '#0891b2', '#f7f9fc', '#ffffff', '#111827')} className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-md font-medium transition-all cursor-pointer">Corporate Navy</button>
                <button type="button" onClick={() => applyPreset('#334155', '#0f766e', '#f8fafc', '#ffffff', '#0f172a')} className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-md font-medium transition-all cursor-pointer">Enterprise Slate</button>
                <button type="button" onClick={() => applyPreset('#22d3ee', '#818cf8', '#0b1120', '#111827', '#f8fafc')} className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 rounded-md font-medium transition-all cursor-pointer">SaaS Dark</button>
              </div>
            </div>

            {/* Colors Swatches Picker */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-700">Primary Color</label>
                <input
                  type="color"
                  className="w-full h-11 rounded-lg border border-slate-200 cursor-pointer p-0.5"
                  value={themePrimaryColor}
                  onChange={(e) => setThemePrimaryColor(e.target.value)}
                />
                <span className="text-[10px] font-mono text-slate-500 text-center">{themePrimaryColor}</span>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-700">Secondary Color</label>
                <input
                  type="color"
                  className="w-full h-11 rounded-lg border border-slate-200 cursor-pointer p-0.5"
                  value={themeSecondaryColor}
                  onChange={(e) => setThemeSecondaryColor(e.target.value)}
                />
                <span className="text-[10px] font-mono text-slate-500 text-center">{themeSecondaryColor}</span>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-700">Background Color</label>
                <input
                  type="color"
                  className="w-full h-11 rounded-lg border border-slate-200 cursor-pointer p-0.5"
                  value={themeBackgroundColor}
                  onChange={(e) => setThemeBackgroundColor(e.target.value)}
                />
                <span className="text-[10px] font-mono text-slate-500 text-center">{themeBackgroundColor}</span>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-700">Surface Color</label>
                <input
                  type="color"
                  className="w-full h-11 rounded-lg border border-slate-200 cursor-pointer p-0.5"
                  value={themeSurfaceColor}
                  onChange={(e) => setThemeSurfaceColor(e.target.value)}
                />
                <span className="text-[10px] font-mono text-slate-500 text-center">{themeSurfaceColor}</span>
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-slate-700">Text Color</label>
                <input
                  type="color"
                  className="w-full h-11 rounded-lg border border-slate-200 cursor-pointer p-0.5"
                  value={themeTextColor}
                  onChange={(e) => setThemeTextColor(e.target.value)}
                />
                <span className="text-[10px] font-mono text-slate-500 text-center">{themeTextColor}</span>
              </div>
            </div>
          </div>

          {/* Section 2: Branding Profile */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Building className="w-4 h-4 text-slate-500" />
              <h2 className="text-sm font-bold text-slate-900">Company Profile & Branding</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Company / Brand Name *</label>
                <input
                  type="text"
                  required
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Branding Logo path / url</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="/uploads/logo.png"
                    className="flex-1 min-w-0 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setIsLogoPickerOpen(true)}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-lg text-xs font-medium shrink-0 transition-all cursor-pointer"
                  >
                    Browse
                  </button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Favicon Shortcut path / url</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="/favicon.ico"
                    className="flex-1 min-w-0 px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                    value={faviconUrl}
                    onChange={(e) => setFaviconUrl(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setIsFaviconPickerOpen(true)}
                    className="px-3 py-2 bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-700 rounded-lg text-xs font-medium shrink-0 transition-all cursor-pointer"
                  >
                    Browse
                  </button>
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Footer Copyright Text</label>
                <input
                  type="text"
                  placeholder="© 2026 Apex Enterprises. All rights reserved."
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  value={footerText}
                  onChange={(e) => setFooterText(e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Contact & Address details */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Phone className="w-4 h-4 text-slate-500" />
              <h2 className="text-sm font-bold text-slate-900">Contact & Location Settings</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Support Email Address</label>
                <input
                  type="email"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Phone Support Number</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">WhatsApp Chat URL / Number</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700">Office Location / Street Address</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">Google Map Embed Link (iframe src URL)</label>
              <textarea
                placeholder="https://www.google.com/maps/embed?pb=..."
                className="w-full min-h-[80px] px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                value={googleMapIframe}
                onChange={(e) => setGoogleMapIframe(e.target.value)}
              />
            </div>
          </div>

          {/* Section 4: Social media integrations */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Link2 className="w-4 h-4 text-slate-500" />
              <h2 className="text-sm font-bold text-slate-900">Social Media Connections</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <FaFacebook className="w-3.5 h-3.5 text-blue-600" />
                  Facebook Profile Link
                </label>
                <input
                  type="text"
                  placeholder="https://facebook.com/company"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  value={facebook}
                  onChange={(e) => setFacebook(e.target.value)}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <FaTwitter className="w-3.5 h-3.5 text-sky-400" />
                  Twitter / X Profile Link
                </label>
                <input
                  type="text"
                  placeholder="https://twitter.com/company"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  value={twitter}
                  onChange={(e) => setTwitter(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <FaLinkedin className="w-3.5 h-3.5 text-indigo-700" />
                LinkedIn Company Page Link
              </label>
              <input
                type="text"
                placeholder="https://linkedin.com/company/company"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                value={linkedin}
                onChange={(e) => setLinkedin(e.target.value)}
              />
            </div>
          </div>

          {/* Section 5: Global SEO defaults */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Search className="w-4 h-4 text-slate-500" />
              <h2 className="text-sm font-bold text-slate-900">Global SEO Default Metadata</h2>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">SEO Default Title</label>
              <input
                type="text"
                placeholder="Corporate CMS | Leading Multi-industry Corporation"
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                value={seoDefaultTitle}
                onChange={(e) => setSeoDefaultTitle(e.target.value)}
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-700">SEO Default Description</label>
              <textarea
                placeholder="Discover our professional multi-industry software, distribution, and textile services..."
                className="w-full min-h-[80px] px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                value={seoDefaultDescription}
                onChange={(e) => setSeoDefaultDescription(e.target.value)}
              />
            </div>
          </div>

          {/* Submit Action Block */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white rounded-lg text-sm font-semibold transition-all shadow-sm shadow-indigo-150 cursor-pointer disabled:cursor-not-allowed"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating Website Settings...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Save Global Website Configurations</span>
              </>
            )}
          </button>
        </form>
      )}

      {/* Media Pickers Modals */}
      {isLogoPickerOpen && (
        <MediaPicker
          onSelect={(url) => setLogoUrl(url)}
          onClose={() => setIsLogoPickerOpen(false)}
        />
      )}

      {isFaviconPickerOpen && (
        <MediaPicker
          onSelect={(url) => setFaviconUrl(url)}
          onClose={() => setIsFaviconPickerOpen(false)}
        />
      )}
    </div>
  );
}
