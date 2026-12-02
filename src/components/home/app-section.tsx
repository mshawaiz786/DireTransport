import { getTranslations } from "next-intl/server";
import { AppStoreBadges, isAppPromotionEnabled } from "@/components/app/app-store-badges";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/heading";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { Section } from "@/components/ui/section";
import { SectionIntro } from "@/components/ui/section-intro";

/**
 * App promotion (PROJECT_BRIEF §6.5). Renders NOTHING until the app switch is on
 * and store URLs exist. Never "coming soon".
 */
export async function AppSection() {
  if (!isAppPromotionEnabled()) return null;
  const t = await getTranslations("Home.app");
  return (
    <Section tone="tint" aria-labelledby="home-app-title">
      <Container className="grid items-center gap-10 lg:grid-cols-2">
        <div>
          <SectionIntro
            eyebrow={t("eyebrow")}
            eyebrowTone="onTint"
            heading={<SectionHeading title={<span id="home-app-title">{t("title")}</span>} />}
            description={t("text")}
          />
          <AppStoreBadges className="mt-8" />
        </div>
        <PlaceholderImage id="IMG-009" ratio="4 / 5" alt={t("imageAlt")} className="mx-auto max-w-md reveal-scale" />
      </Container>
    </Section>
  );
}
