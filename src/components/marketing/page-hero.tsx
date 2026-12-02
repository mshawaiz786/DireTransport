import { BadgeCheck, CreditCard, UserX } from "lucide-react";
import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import { ContainerArt, type ContainerName } from "@/components/brand/container-art";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { cn } from "@/lib/utils/cn";
import { DarkPageHeader } from "./dark-page-header";

/**
 * Hero for marketing/help pages (DESIGN_GUIDELINES §12), 2026-11-29 revision:
 * - With media (`imageId` photo or `art` container): 7/5 split, a shorter media tile, and the
 *   trust points under the text, so the text column is not dwarfed by the picture.
 * - Text only: renders the shared DarkPageHeader panel (same header as legal, blog and FAQ).
 * Both sit on the brand dot matrix fading out from the top.
 */
export async function PageHero({
  eyebrow,
  title,
  intro,
  actions,
  imageId,
  imageAlt = "",
  art,
  breadcrumb,
  trust,
}: {
  eyebrow?: string;
  title: ReactNode;
  intro?: ReactNode;
  actions?: ReactNode;
  imageId?: string;
  imageAlt?: string;
  art?: ContainerName;
  breadcrumb?: ReactNode;
  /** Show the three trust points (no account, VAT included, secure payment). Defaults to on for media heroes. */
  trust?: boolean;
}) {
  const media = Boolean(imageId || art);
  const hanging = art?.startsWith("hanging");
  const showTrust = trust ?? media;
  const t = showTrust ? await getTranslations("Home.hero.trust") : null;
  const trustItems = t
    ? [
        { icon: UserX, label: t("noAccount") },
        { icon: BadgeCheck, label: t("vat") },
        { icon: CreditCard, label: t("payment") },
      ]
    : [];

  if (!media) {
    return <DarkPageHeader eyebrow={eyebrow} breadcrumb={breadcrumb} title={title} intro={intro} actions={actions} />;
  }

  const text = (
    <>
      {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
      <h1 className={cn("text-h1", eyebrow && "mt-4")}>{title}</h1>
      {intro ? <div className="mt-4 max-w-prose text-body-lg text-muted">{intro}</div> : null}
      {actions ? <div className="mt-8 flex flex-wrap gap-3">{actions}</div> : null}
      {trustItems.length ? (
        <ul className="mt-8 grid max-w-xl gap-3 border-t border-border pt-6 sm:grid-cols-3 sm:gap-4">
          {trustItems.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2.5 text-sm font-medium text-ink">
              <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-pill border border-border bg-surface shadow-soft">
                <Icon aria-hidden="true" className="size-4 text-brand" strokeWidth={2} />
              </span>
              {label}
            </li>
          ))}
        </ul>
      ) : null}
    </>
  );

  return (
    <section className="relative isolate overflow-x-clip pt-6 pb-6 sm:pt-8 sm:pb-8 lg:pt-10 lg:pb-10">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[32rem] pattern-dots [mask-image:radial-gradient(ellipse_70%_60%_at_50%_0%,black,transparent_75%)]"
      />
      <Container>
        {breadcrumb}
        <div className="grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
          <div className="min-w-0 reveal lg:col-span-7">{text}</div>
          {imageId ? (
            <div className="overflow-hidden rounded-card shadow-card lg:col-span-5">
              <PlaceholderImage
                id={imageId}
                ratio="4 / 3"
                alt={imageAlt}
                priority
                sizes="(min-width: 1024px) 40vw, 100vw"
                className="parallax rounded-none sm:aspect-16/9! lg:aspect-4/3!"
              />
            </div>
          ) : art ? (
            <div className="relative isolate overflow-hidden rounded-card bg-tint lg:col-span-5">
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 pattern-arrows [mask-image:radial-gradient(ellipse_75%_70%_at_50%_50%,black,transparent)]"
              />
              <div
                className={cn(
                  "mx-auto w-3/5 max-w-sm reveal-scale sm:w-1/2 lg:w-3/4",
                  hanging ? "pb-8" : "py-8 sm:py-10",
                )}
              >
                <ContainerArt
                  name={art}
                  priority
                  sizes="(min-width: 1024px) 30vw, 60vw"
                  className={hanging ? "swing" : undefined}
                />
              </div>
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}

/** Breadcrumb trail (BreadcrumbList JSON-LD is added by the page). */
export function Breadcrumb({ items }: { items: { label: string; href?: ReactNode }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-6 text-sm">
      <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted">
        {items.map((item, i) => (
          <li key={i} className="flex items-center gap-2">
            {i > 0 ? <span aria-hidden="true">/</span> : null}
            {item.href ?? (
              <span aria-current="page" className="text-ink">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
