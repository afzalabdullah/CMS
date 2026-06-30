'use client';

interface PartnerLogo {
  id: string;
  name: string;
  logoUrl: string;
}

interface PartnersCarouselProps {
  partners: PartnerLogo[];
}

export default function PartnersCarousel({ partners }: PartnersCarouselProps) {
  if (partners.length === 0) return null;

  const track = partners.length > 1 ? [...partners, ...partners, ...partners] : partners;

  return (
    <div className="relative overflow-hidden py-4">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-[var(--pub-bg)] to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-[var(--pub-bg)] to-transparent" />

      <div className="partners-marquee flex w-max items-center gap-6">
        {track.map((partner, index) => (
          <div
            key={`${partner.id}-${index}`}
            className="group flex min-w-32 flex-col items-center gap-3"
          >
            <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[color-mix(in_srgb,var(--pub-primary)_20%,transparent)] bg-[var(--pub-surface)] p-4 shadow-xl shadow-black/10 transition duration-300 group-hover:-translate-y-1 group-hover:border-[var(--pub-primary)] group-hover:shadow-[0_18px_40px_color-mix(in_srgb,var(--pub-primary)_18%,transparent)]">
              <img
                src={partner.logoUrl}
                alt={partner.name}
                className="max-h-14 max-w-14 object-contain"
              />
            </div>
            <span className="max-w-28 truncate text-center text-[11px] font-bold text-[color-mix(in_srgb,var(--pub-text)_70%,transparent)]">
              {partner.name}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
