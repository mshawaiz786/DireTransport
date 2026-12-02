import { getTranslations } from "next-intl/server";
import { FeatureVisual, type FeatureVisualName } from "@/components/marketing/feature-visuals";
import { ArrowLink } from "@/components/ui/arrow-link";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { Section } from "@/components/ui/section";
import { siteConfig } from "@/config/site";
import { Link } from "@/i18n/navigation";
import type { StaticPathname } from "@/i18n/routing";

type Benefit = { key: "guest" | "prices" | "tracking" | "business"; href: StaticPathname; visual: FeatureVisualName };

/**
 * "Why us" (DESIGN_GUIDELINES §10.8), 2026-11-28 redesign (Logistiqo reference):
 * a dark photo panel, headline on the left, benefit cards stacked on the right. Platform features only.
 */
export async function WhyUs() {
  const t = await getTranslations("Home.why");

  const benefits: Benefit[] = [
    { key: "guest", href: "/faq", visual: "guest" },
    { key: "prices", href: "/pricing", visual: "prices" },
    { key: "tracking", href: "/tracking", visual: "tracking" },
    ...(siteConfig.features.business ? [{ key: "business", href: "/business", visual: "invoicing" } as Benefit] : []),
  ];

  return (
    <Section spacing="sm" aria-labelledby="home-why-title">
      <Container>
        <div className="relative isolate overflow-hidden rounded-panel bg-dark dark:border dark:border-dark-border">
          <PlaceholderImage
            id="IMG-008"
            ratio="auto"
            sizes="100vw"
            alt=""
            className="absolute! inset-0 -z-20 h-full parallax rounded-none"
          />
          {/* Strong scrim: text sits on the dark side (≥ 7:1). */}
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-black/75 lg:bg-transparent lg:bg-linear-to-r lg:from-black/90 lg:via-black/65 lg:to-black/5"
          />

          <div className="grid gap-10 p-5 py-10 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-14">
            <div className="flex reveal flex-col lg:col-span-6">
              <Eyebrow tone="onDark" className="self-start">
                {t("eyebrow")}
              </Eyebrow>
              <h2 id="home-why-title" className="mt-5 text-h1 text-white">
                {t("title")} <span className="block text-white/70">{t("subtitle")}</span>
              </h2>
              <p className="mt-5 max-w-md text-body-lg text-white/85">{t("description")}</p>
              <Link
                href="/book"
                className={buttonVariants({ variant: "inverse", className: "mt-8 self-start pr-1.5 pl-6 lg:mt-auto" })}
              >
                {t("cta")}
                <ButtonArrow tone="dark" />
              </Link>
            </div>

            <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1">
              {benefits.map(({ key, href, visual }, i) => (
                <li
                  key={key}
                  className="grid reveal gap-4 rounded-card bg-surface p-2 shadow-floating lg:grid-cols-[11rem_minmax(0,1fr)] lg:items-center"
                  style={{ "--reveal-index": i } as React.CSSProperties}
                >
                  <FeatureVisual name={visual} className="h-36 p-3 lg:h-full lg:min-h-36" />
                  <div className="min-w-0 px-3 pb-3 lg:py-3 lg:pr-4 lg:pl-0">
                    <h3 className="text-body-lg font-semibold text-ink">{t(`items.${key}.title`)}</h3>
                    <p className="mt-1 text-muted">{t(`items.${key}.text`)}</p>
                    <ArrowLink href={href} className="mt-3">
                      {t(`items.${key}.link`)}
                    </ArrowLink>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </Section>
  );
}
