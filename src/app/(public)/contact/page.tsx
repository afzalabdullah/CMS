import { Clock3, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { prisma } from '@/lib/prisma';
import ContactForm from '@/components/public/ContactForm';

export default async function ContactPage() {
  const settings = await prisma.websiteSettings.findFirst() || {
    companyName: 'Apex Enterprises',
    email: 'info@apexcorp.com',
    phone: '+1 234 567 890',
    whatsapp: '+1 234 567 890',
    address: '123 Business Rd, Tech Suite 500, Silicon Valley, CA',
    googleMapIframe: '',
  };

  const defaultIframe = `https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3172.332530030438!2d-122.01116148469502!3d37.3346803798425!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x808fb591273517df%3A0x47ed333ee7f9024f!2sApple%20Park!5e0!3m2!1sen!2sus!4v1625000000000!5m2!1sen!2sus`;
  const mapIframe = settings.googleMapIframe || defaultIframe;

  const contactItems = [
    { label: 'Office Address', value: settings.address, icon: MapPin },
    { label: 'Phone Lines', value: settings.phone, icon: Phone },
    { label: 'General Support Email', value: settings.email, icon: Mail },
    { label: 'WhatsApp Business', value: settings.whatsapp, icon: MessageCircle },
  ];

  return (
    <main className="bg-[var(--pub-bg)] text-[var(--pub-text)]">
      <section className="relative overflow-hidden border-b border-[color-mix(in_srgb,var(--pub-primary)_12%,transparent)]">
        <div className="absolute inset-0 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--pub-primary)_16%,transparent),transparent_42%),linear-gradient(90deg,color-mix(in_srgb,var(--pub-secondary)_10%,transparent),transparent_60%)]" />
        <div className="container relative mx-auto px-4 py-20 sm:px-6 lg:px-8 lg:py-28">
          <div className="max-w-3xl">
            <span className="inline-flex rounded-full border border-[color-mix(in_srgb,var(--pub-primary)_22%,transparent)] bg-[color-mix(in_srgb,var(--pub-surface)_88%,white)] px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[var(--pub-primary)]">
              Contact
            </span>
            <h1 className="mt-6 text-4xl font-black tracking-tight text-[var(--pub-text)] sm:text-5xl lg:text-6xl">
              Talk to the {settings.companyName} team.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-[color-mix(in_srgb,var(--pub-text)_68%,transparent)]">
              Send a message, request a quote, or reach the right department for support.
            </p>
          </div>
        </div>
      </section>

      <section className="container mx-auto px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr]">
          <ContactForm />

          <div className="space-y-5">
            <div className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm">
              <h2 className="text-xl font-black text-[var(--pub-text)]">Headquarters Information</h2>
              <div className="mt-6 space-y-5">
                {contactItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="flex gap-4">
                      <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[color-mix(in_srgb,var(--pub-primary)_12%,white)] text-[var(--pub-primary)]">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div>
                        <div className="text-sm font-black text-[var(--pub-text)]">{item.label}</div>
                        <div className="mt-1 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_64%,transparent)]">
                          {item.value}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-lg border border-[color-mix(in_srgb,var(--pub-primary)_14%,transparent)] bg-[var(--pub-surface)] p-6 shadow-sm">
              <h2 className="text-xl font-black text-[var(--pub-text)]">Department Directories</h2>
              <div className="mt-5 space-y-4 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_64%,transparent)]">
                <p><strong className="text-[var(--pub-text)]">Sales and Quotes:</strong> sales@apexcorp.com | ext. 102</p>
                <p><strong className="text-[var(--pub-text)]">HR and Careers:</strong> talent@apexcorp.com | ext. 104</p>
                <p><strong className="text-[var(--pub-text)]">Operations and Partners:</strong> operations@apexcorp.com | ext. 106</p>
              </div>
            </div>

            <div className="rounded-lg border border-[color-mix(in_srgb,var(--pub-secondary)_18%,transparent)] bg-[color-mix(in_srgb,var(--pub-secondary)_8%,var(--pub-surface))] p-6">
              <div className="flex gap-4">
                <Clock3 className="h-5 w-5 shrink-0 text-[var(--pub-secondary)]" aria-hidden="true" />
                <div>
                  <h2 className="text-sm font-black text-[var(--pub-text)]">Office Timings</h2>
                  <p className="mt-2 text-sm leading-6 text-[color-mix(in_srgb,var(--pub-text)_66%,transparent)]">
                    Monday to Friday: 09:00 AM to 06:00 PM. Saturday and Sunday: Closed.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="h-[360px] overflow-hidden border-y border-[color-mix(in_srgb,var(--pub-primary)_12%,transparent)] lg:h-[460px]">
        <iframe
          src={mapIframe}
          className="h-full w-full"
          allowFullScreen={false}
          loading="lazy"
          title="Office Location Map"
        />
      </section>
    </main>
  );
}
