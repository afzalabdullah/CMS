'use client';

import { useState, useEffect } from 'react';
import MediaPicker from '@/components/admin/MediaPicker';

export default function SettingsAdminPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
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
  const [themePrimaryColor, setThemePrimaryColor] = useState('#3b82f6');
  const [themeSecondaryColor, setThemeSecondaryColor] = useState('#14b8a6');
  const [themeBackgroundColor, setThemeBackgroundColor] = useState('#0b0f19');
  const [themeSurfaceColor, setThemeSurfaceColor] = useState('#1f2937');
  const [themeTextColor, setThemeTextColor] = useState('#f9fafb');

  // Social links
  const [facebook, setFacebook] = useState('');
  const [twitter, setTwitter] = useState('');
  const [linkedin, setLinkedin] = useState('');

  // Media Picker Open states
  const [isLogoPickerOpen, setIsLogoPickerOpen] = useState(false);
  const [isFaviconPickerOpen, setIsFaviconPickerOpen] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/settings');
      if (!res.ok) throw new Error('Failed to load website settings');
      const data = await res.json();
      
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

      setThemePrimaryColor(data.themePrimaryColor || '#3b82f6');
      setThemeSecondaryColor(data.themeSecondaryColor || '#14b8a6');
      setThemeBackgroundColor(data.themeBackgroundColor || '#0b0f19');
      setThemeSurfaceColor(data.themeSurfaceColor || '#1f2937');
      setThemeTextColor(data.themeTextColor || '#f9fafb');

      const social = data.socialLinks || {};
      setFacebook(social.facebook || '');
      setTwitter(social.twitter || '');
      setLinkedin(social.linkedin || '');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const applyPreset = (primary: string, secondary: string, bg: string, surface: string, text: string) => {
    setThemePrimaryColor(primary);
    setThemeSecondaryColor(secondary);
    setThemeBackgroundColor(bg);
    setThemeSurfaceColor(surface);
    setThemeTextColor(text);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(false);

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
      setSuccess(true);
      
      // Force reload page to apply CSS changes immediately in Layout
      window.location.reload();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <style jsx>{`
        .header {
          margin-bottom: 32px;
        }

        .title {
          font-size: 1.75rem;
          color: var(--text);
        }

        .card {
          background: var(--surface);
          border: 1px solid var(--surface-border);
          border-radius: var(--radius-md);
          padding: 40px;
          max-width: 900px;
        }

        .form-grid-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 24px;
          margin-bottom: 24px;
        }

        .form-section {
          background: var(--background-alt);
          border: 1px solid var(--border);
          border-radius: var(--radius-md);
          padding: 28px;
          margin-bottom: 32px;
        }

        .section-title {
          font-size: 1.1rem;
          color: var(--text);
          margin-bottom: 20px;
          font-weight: 700;
        }

        .alert-success {
          padding: 12px 16px;
          background: rgba(16, 185, 129, 0.1);
          border: 1px solid rgba(16, 185, 129, 0.2);
          color: var(--success);
          border-radius: var(--radius-sm);
          font-size: 0.9rem;
          margin-bottom: 24px;
        }

        .color-inputs-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
          gap: 16px;
        }

        @media (max-width: 768px) {
          .form-grid-2 {
            grid-template-columns: 1fr;
            gap: 16px;
          }
        }
      `}</style>

      <div className="header">
        <h1 className="title">Global Website Settings</h1>
      </div>

      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--danger)', borderRadius: 'var(--radius-sm)', marginBottom: '24px' }}>
          {error}
        </div>
      )}

      {success && <div className="alert-success">🎉 Global website configurations saved successfully.</div>}

      <div className="card">
        {loading ? (
          <p style={{ color: 'var(--text-dim)' }}>Loading system configurations...</p>
        ) : (
          <form onSubmit={handleSubmit}>
            {/* 1. Dynamic Color Customizer */}
            <div className="form-section">
              <h2 className="section-title">🎨 Global Color Theme Customizer</h2>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '20px' }}>
                Change your corporate palette colors. This will update the entire website layout theme in real-time.
              </p>

              {/* Presets Grid */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '24px' }}>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', alignSelf: 'center', marginRight: '8px', fontWeight: 600 }}>Theme Presets:</span>
                <button type="button" onClick={() => applyPreset('#3b82f6', '#14b8a6', '#0b0f19', '#1f2937', '#f9fafb')} className="btn btn-outline btn-sm" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>⚡ Apex Dark (Default)</button>
                <button type="button" onClick={() => applyPreset('#10b981', '#059669', '#064e3b', '#022c22', '#ecfdf5')} className="btn btn-outline btn-sm" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>🍃 Emerald Mint</button>
                <button type="button" onClick={() => applyPreset('#f59e0b', '#d97706', '#1c1917', '#292524', '#fef3c7')} className="btn btn-outline btn-sm" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>🍂 Royal Amber</button>
                <button type="button" onClick={() => applyPreset('#8b5cf6', '#ec4899', '#0f091c', '#1b122c', '#f3e8ff')} className="btn btn-outline btn-sm" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>🌌 Deep Purple</button>
                <button type="button" onClick={() => applyPreset('#3b82f6', '#14b8a6', '#f8fafc', '#ffffff', '#0f172a')} className="btn btn-outline btn-sm" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>☀️ Clean Light</button>
              </div>
              
              <div className="color-inputs-grid">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Primary Color</label>
                  <input 
                    type="color" 
                    className="form-input" 
                    style={{ height: '48px', padding: '4px', cursor: 'pointer' }}
                    value={themePrimaryColor} 
                    onChange={(e) => setThemePrimaryColor(e.target.value)} 
                  />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textAlign: 'center' }}>{themePrimaryColor}</span>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Secondary Color</label>
                  <input 
                    type="color" 
                    className="form-input" 
                    style={{ height: '48px', padding: '4px', cursor: 'pointer' }}
                    value={themeSecondaryColor} 
                    onChange={(e) => setThemeSecondaryColor(e.target.value)} 
                  />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textAlign: 'center' }}>{themeSecondaryColor}</span>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Background Color</label>
                  <input 
                    type="color" 
                    className="form-input" 
                    style={{ height: '48px', padding: '4px', cursor: 'pointer' }}
                    value={themeBackgroundColor} 
                    onChange={(e) => setThemeBackgroundColor(e.target.value)} 
                  />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textAlign: 'center' }}>{themeBackgroundColor}</span>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Surface Color</label>
                  <input 
                    type="color" 
                    className="form-input" 
                    style={{ height: '48px', padding: '4px', cursor: 'pointer' }}
                    value={themeSurfaceColor} 
                    onChange={(e) => setThemeSurfaceColor(e.target.value)} 
                  />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textAlign: 'center' }}>{themeSurfaceColor}</span>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Text Color</label>
                  <input 
                    type="color" 
                    className="form-input" 
                    style={{ height: '48px', padding: '4px', cursor: 'pointer' }}
                    value={themeTextColor} 
                    onChange={(e) => setThemeTextColor(e.target.value)} 
                  />
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)', textAlign: 'center' }}>{themeTextColor}</span>
                </div>
              </div>
            </div>

            {/* 2. General Profile */}
            <div className="form-section">
              <h2 className="section-title">🏢 Company Profile & Branding</h2>
              <div className="form-grid-2">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Company / Brand Name *</label>
                  <input type="text" required className="form-input" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Logo Image Path / URL</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input type="text" className="form-input" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} placeholder="/uploads/logo.png" />
                    <button type="button" onClick={() => setIsLogoPickerOpen(true)} className="btn btn-outline btn-sm" style={{ whiteSpace: 'nowrap' }}>🖼️ Browse</button>
                  </div>
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Favicon Path / URL</label>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input type="text" className="form-input" value={faviconUrl} onChange={(e) => setFaviconUrl(e.target.value)} placeholder="/favicon.ico" />
                    <button type="button" onClick={() => setIsFaviconPickerOpen(true)} className="btn btn-outline btn-sm" style={{ whiteSpace: 'nowrap' }}>🖼️ Browse</button>
                  </div>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Footer Copyright Text</label>
                  <input type="text" className="form-input" value={footerText} onChange={(e) => setFooterText(e.target.value)} placeholder="© 2026 Apex Enterprises. All rights reserved." />
                </div>
              </div>
            </div>

            {/* 3. Contact details */}
            <div className="form-section">
              <h2 className="section-title">📞 Contact & Address Settings</h2>
              <div className="form-grid-2">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Support Email Address</label>
                  <input type="email" className="form-input" value={email} onChange={(e) => setEmail(e.target.value)} />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Phone Support Number</label>
                  <input type="text" className="form-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
                </div>
              </div>

              <div className="form-grid-2">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">WhatsApp Contact Link / Number</label>
                  <input type="text" className="form-input" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Office Location Address</label>
                  <input type="text" className="form-input" value={address} onChange={(e) => setAddress(e.target.value)} />
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Google Map Embed Link (iframe src value)</label>
                <textarea className="form-textarea" style={{ minHeight: '80px' }} value={googleMapIframe} onChange={(e) => setGoogleMapIframe(e.target.value)} placeholder="https://www.google.com/maps/embed?pb=..." />
              </div>
            </div>

            {/* 4. Social connections */}
            <div className="form-section">
              <h2 className="section-title">🔗 Social Media Integrations</h2>
              <div className="form-grid-2">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Facebook Profile Link</label>
                  <input type="text" className="form-input" value={facebook} onChange={(e) => setFacebook(e.target.value)} placeholder="https://facebook.com/company" />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Twitter / X Profile Link</label>
                  <input type="text" className="form-input" value={twitter} onChange={(e) => setTwitter(e.target.value)} placeholder="https://twitter.com/company" />
                </div>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">LinkedIn Company Page Link</label>
                <input type="text" className="form-input" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} placeholder="https://linkedin.com/company/company" />
              </div>
            </div>

            {/* 5. Global SEO settings */}
            <div className="form-section">
              <h2 className="section-title">🔍 Global SEO Default Metadata</h2>
              <div className="form-group" style={{ margin: 0, marginBottom: '20px' }}>
                <label className="form-label">SEO Default Title</label>
                <input type="text" className="form-input" value={seoDefaultTitle} onChange={(e) => setSeoDefaultTitle(e.target.value)} placeholder="Corporate CMS | Leading Multi-industry Corporation" />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">SEO Default Description</label>
                <textarea className="form-textarea" style={{ minHeight: '80px' }} value={seoDefaultDescription} onChange={(e) => setSeoDefaultDescription(e.target.value)} placeholder="Discover our professional multi-industry software, distribution, and textile services..." />
              </div>
            </div>

            <button type="submit" disabled={submitting} className="btn btn-primary" style={{ width: '100%' }}>
              {submitting ? 'Updating Website Settings...' : 'Save Global Website Configurations'}
            </button>
          </form>
        )}
      </div>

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
    </>
  );
}
