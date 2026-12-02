import { ArrowUpRight } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import type { services } from "@/config/navigation";
import { Link } from "@/i18n/navigation";

export const serviceImages: Record<(typeof services)[number]["key"], string> = {
  parcels: "IMG-003",
  documents: "IMG-004",
  express: "IMG-005",
  pallets: "IMG-006",
  businessShipping: "IMG-007",
};

/**
 * Service card (DESIGN_GUIDELINES §10.7, 2026-11-28 redesign, Neoteric / Logistiqo reference):
 * framed white card, rounded photo on top, title + text below and a round ↗ chip.
 * The whole card is one link (stretched link on the title).
 */
export async function ServiceCard({ service, index = 0 }: { service: (typeof services)[number]; index?: number }) {
  const [tItems, tDesc] = await Promise.all([
    getTranslations("Services.items"),
    getTranslations("ServiceDescriptions"),
  ]);
  return (
    <article
      className="group relative flex h-full reveal-scale flex-col rounded-card border border-border bg-surface p-2 shadow-soft transition-shadow duration-(--motion-base) ease-out-soft hover:shadow-card"
      style={{ "--reveal-index": Math.min(index, 3) } as React.CSSProperties}
    >
      <div className="overflow-hidden rounded-card-sm">
        <PlaceholderImage
          id={serviceImages[service.key]}
          ratio="4 / 3"
          sizes="(min-width: 1024px) 25vw, (min-width: 640px) 45vw, 85vw"
          alt=""
          className="rounded-none transition-transform duration-(--motion-slow) ease-out-soft group-focus-within:scale-103 group-hover:scale-103"
        />
      </div>
      <div className="flex flex-1 items-start gap-4 px-3 pt-4 pb-3 sm:px-4">
        <div className="min-w-0 flex-1">
          <h3 className="text-h3">
            <Link
              href={{ pathname: "/services/[slug]", params: { slug: service.slug } }}
              className="after:absolute after:inset-0 after:rounded-card after:content-[''] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-focus"
            >
              {tItems(`${service.key}.title`)}
            </Link>
          </h3>
          <p className="mt-1.5 text-body text-muted">{tDesc(service.key)}</p>
        </div>
        <span
          aria-hidden="true"
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-pill bg-ink text-surface transition-[background-color,rotate] duration-(--motion-base) ease-out-soft group-hover:rotate-45 group-hover:bg-brand-strong group-hover:text-on-brand"
        >
          <ArrowUpRight className="size-5" />
        </span>
      </div>
    </article>
  );
}
