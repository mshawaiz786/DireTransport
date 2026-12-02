import { Radar } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { Section } from "@/components/ui/section";
import { Link } from "@/i18n/navigation";

/**
 * Closing call to action (DESIGN_GUIDELINES §10.20): dark photo panel (IMG-011, doorstep handover)
 * behind a strong left-to-right scrim, headline left, actions right.
 * A contained panel, so it never sits flush against the dark footer.
 */
export async function CtaBand() {
  const t = await getTranslations("Home.cta");
  return (
    <Section spacing="sm" className="pb-14 lg:pb-24">
      <Container>
        <div className="relative isolate reveal-scale overflow-hidden rounded-panel bg-dark dark:border dark:border-dark-border">
          <PlaceholderImage
            id="IMG-011"
            ratio="auto"
            sizes="100vw"
            alt=""
            className="absolute! inset-0 -z-20 h-full rounded-none"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-linear-to-r from-black/90 via-black/60 to-black/10"
          />
          <div aria-hidden="true" className="absolute -top-24 -right-24 -z-10 size-96 opacity-50 glow-brand" />
          <div className="flex flex-col justify-end gap-8 px-6 py-16 sm:min-h-96 sm:px-12 sm:py-20 lg:min-h-[30rem] lg:flex-row lg:items-end lg:justify-between lg:py-24">
            <div className="max-w-2xl">
              <h2 className="text-h1 text-white">{t("title")}</h2>
              <p className="mt-4 max-w-prose text-body-lg text-white/85">{t("text")}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/book" className={buttonVariants({ size: "lg", className: "pr-2 pl-7" })}>
                {t("button")}
                <ButtonArrow />
              </Link>
              <Link
                href="/tracking"
                className={buttonVariants({
                  size: "lg",
                  variant: "ghost",
                  className: "border border-white/30 text-white hover:bg-white/10",
                })}
              >
                <Radar aria-hidden="true" />
                {t("track")}
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
