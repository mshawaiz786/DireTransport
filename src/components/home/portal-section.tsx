import { BarChart3, BookUser, FileDown, Radar } from "lucide-react";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { highlight, SectionHeading } from "@/components/ui/heading";
import { IconCircle } from "@/components/ui/icon-circle";
import { Section } from "@/components/ui/section";
import { SectionIntro } from "@/components/ui/section-intro";
import { Link } from "@/i18n/navigation";

const BENEFITS = [
  { key: "tracking", icon: Radar },
  { key: "invoices", icon: FileDown },
  { key: "addresses", icon: BookUser },
  { key: "spend", icon: BarChart3 },
] as const;

/**
 * Customer account showcase (DESIGN_GUIDELINES §10.21): benefits left, a real screenshot of the
 * portal right (public/images/portal, captured from our own UI with demo data, labelled as such),
 * in a browser frame on a Stone tile, with one real KPI card floating over it.
 * Screenshots are re-captured whenever the portal design changes (docs/IMAGE_REQUESTS.md).
 */
export async function PortalSection() {
  const t = await getTranslations("Home.portal");
  return (
    <Section spacing="sm" aria-labelledby="home-portal-title">
      <Container>
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10 xl:gap-16">
          <div className="min-w-0 reveal lg:col-span-5">
            <SectionIntro
              eyebrow={t("eyebrow")}
              heading={<SectionHeading title={<span id="home-portal-title">{t.rich("title", { highlight })}</span>} />}
              description={t("description")}
            />
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
              {BENEFITS.map(({ key, icon }) => (
                <li key={key} className="flex gap-4">
                  <IconCircle icon={icon} tone="tint" size="sm" />
                  <div className="min-w-0">
                    <h3 className="font-semibold text-ink">{t(`benefits.${key}.title`)}</h3>
                    <p className="mt-1 text-muted">{t(`benefits.${key}.text`)}</p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register" className={buttonVariants({ variant: "dark", className: "pr-1.5 pl-6" })}>
                {t("create")}
                <ButtonArrow />
              </Link>
              <Link href="/login" className={buttonVariants({ variant: "secondary", className: "border-border" })}>
                {t("login")}
              </Link>
            </div>
            <p className="mt-4 text-sm text-muted">{t("optional")}</p>
          </div>

          <figure className="relative min-w-0 lg:col-span-7">
            <div className="relative isolate reveal-scale overflow-hidden rounded-panel bg-tint p-4 sm:p-8 lg:p-10">
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 pattern-arrows [mask-image:radial-gradient(ellipse_80%_70%_at_70%_40%,black,transparent)]"
              />
              {/* Browser frame */}
              <div className="overflow-hidden rounded-card border border-border bg-surface shadow-card">
                <div aria-hidden="true" className="flex items-center gap-1.5 border-b border-border px-4 py-2.5">
                  <span className="size-2.5 rounded-pill bg-border-strong" />
                  <span className="size-2.5 rounded-pill bg-border-strong" />
                  <span className="size-2.5 rounded-pill bg-border-strong" />
                </div>
                <Image
                  src="/images/portal/portal-dashboard.png"
                  width={2880}
                  height={1800}
                  sizes="(min-width: 1280px) 720px, (min-width: 1024px) 55vw, 92vw"
                  alt={t("imageAlt")}
                  className="h-auto w-full"
                />
              </div>
            </div>
            {/* A real KPI card from the invoices tab, floating over the frame (decorative). */}
            <Image
              src="/images/portal/portal-invoice-kpi.png"
              width={520}
              height={374}
              sizes="15rem"
              alt=""
              aria-hidden="true"
              className="absolute -bottom-6 -left-4 hidden h-auto w-56 rounded-card shadow-card md:block xl:-left-10 xl:w-60"
            />
            <figcaption className="mt-3 text-right text-sm text-muted">{t("caption")}</figcaption>
          </figure>
        </div>
      </Container>
    </Section>
  );
}
