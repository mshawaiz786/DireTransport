import { getTranslations } from "next-intl/server";
import { ServiceCard } from "@/components/marketing/service-card";
import { ArrowLink } from "@/components/ui/arrow-link";
import { Carousel } from "@/components/ui/carousel";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/heading";
import { Section } from "@/components/ui/section";
import { SectionIntro } from "@/components/ui/section-intro";
import { services } from "@/config/navigation";

/** Service card carousel (DESIGN_GUIDELINES §10.7): split intro, framed cards running off the right edge. */
export async function ServicesSection() {
  const t = await getTranslations("Home.services");

  return (
    <Section aria-labelledby="home-services-title" className="overflow-x-clip">
      <Container>
        <SectionIntro
          align="split"
          eyebrow={t("eyebrow")}
          heading={
            <SectionHeading title={<span id="home-services-title">{t("title")}</span>} subtitle={t("subtitle")} />
          }
          description={t("description")}
          className="reveal"
        />

        <Carousel
          label={t("carouselLabel")}
          previousLabel={t("previous")}
          nextLabel={t("next")}
          bleedRight
          className="mt-10 lg:mt-14"
          slideClassName="basis-[82%] xs:basis-[70%] sm:basis-[46%] lg:basis-[32%] xl:basis-[26%] 2xl:basis-[21%]"
        >
          {services.map((service, i) => (
            <ServiceCard key={service.key} service={service} index={i} />
          ))}
        </Carousel>

        <div className="-mt-11 flex min-h-11 items-center">
          <ArrowLink href="/services">{t("viewAll")}</ArrowLink>
        </div>
      </Container>
    </Section>
  );
}
