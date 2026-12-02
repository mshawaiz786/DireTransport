import { getTranslations } from "next-intl/server";
import { ContainerArt } from "@/components/brand/container-art";
import { CtaBand } from "@/components/home/cta-band";
import { PageHero } from "@/components/marketing/page-hero";
import { ServiceCard } from "@/components/marketing/service-card";
import { PageTransition } from "@/components/motion/page-transition";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { services } from "@/config/navigation";
import { Link } from "@/i18n/navigation";
import { metaFrom } from "@/lib/seo/page-meta";
import { ProcessSection } from "@/components/home/process-section";

export const generateMetadata = () => metaFrom("ServicesPage", "/services");

/** Services overview (PAGES.md §1.2). Service list is provisional (Open Question 19). */
export default async function ServicesPage() {
  const [t, tHero, tCta] = await Promise.all([
    getTranslations("ServicesPage"),
    getTranslations("Home.hero"),
    getTranslations("Home.cta"),
  ]);
  return (
    <PageTransition>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} art="stack" />
      <Section spacing="sm">
        <Container>
          <ul className="grid gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {services.map((service, i) => (
              <li key={service.key}>
                <ServiceCard service={service} index={i} />
              </li>
            ))}
            {/* Price tile: closes the grid (5 services) with the next step instead of an empty slot. */}
            <li>
              <div className="relative isolate flex h-full min-h-80 reveal-scale flex-col justify-end overflow-hidden rounded-card bg-dark p-6 text-on-dark sm:p-8">
                <div aria-hidden="true" className="absolute -top-24 -right-24 -z-10 size-80 opacity-40 glow-brand" />
                <div aria-hidden="true" className="absolute top-6 right-6 -z-10 w-1/2 max-w-56">
                  <ContainerArt name="ground-orange" sizes="(min-width: 1024px) 14rem, 50vw" />
                </div>
                <h2 className="text-h3 text-white">{tHero("chipPrice")}</h2>
                <p className="mt-2 text-white/80">{tCta("text")}</p>
                <Link href="/book" className={buttonVariants({ className: "mt-6 self-start pr-1.5 pl-6" })}>
                  {tCta("button")}
                  <ButtonArrow />
                </Link>
              </div>
            </li>
          </ul>
          <p className="mt-6 text-sm text-muted">{t("comparison")}</p>
        </Container>
      </Section>
      <ProcessSection cta="book" />
      <CtaBand />
    </PageTransition>
  );
}
