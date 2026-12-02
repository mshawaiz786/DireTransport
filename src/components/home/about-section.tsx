import { Calculator, CreditCard, MapPinned, Radar, type LucideIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { highlight } from "@/components/ui/heading";
import { IconCircle } from "@/components/ui/icon-circle";
import { ContainerArt } from "@/components/brand/container-art";
import { FoldMark } from "@/components/brand/fold-mark";
import { Section } from "@/components/ui/section";

type Feature = { key: "europe" | "price" | "tracking" | "payment"; icon: LucideIcon };

const features: Feature[] = [
  { key: "europe", icon: MapPinned },
  { key: "price", icon: Calculator },
  { key: "tracking", icon: Radar },
  { key: "payment", icon: CreditCard },
];

const muted = (chunks: React.ReactNode) => <span className="text-muted">{chunks}</span>;

/**
 * About (DESIGN_GUIDELINES §10.9), 2026-11-28 redesign (Neoteric reference):
 * a large two-tone statement, then a bento row: dark feature card + photo with feature pills.
 * All items are TRUE STATEMENTS about the platform, no numbers. Real stats can replace the
 * dark card later behind the stats switch.
 */
export async function AboutSection() {
  const t = await getTranslations("Home.about");

  return (
    <Section aria-labelledby="home-about-title">
      <Container>
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          <div className="reveal lg:col-span-9">
            <Eyebrow>{t("eyebrow")}</Eyebrow>
            <h2 id="home-about-title" className="mt-5 text-h2 font-medium">
              {t.rich("statement", { highlight, muted })}
            </h2>
          </div>
          {/* Client copy goes here (Open Question: company description). */}
          <p className="max-w-prose self-end text-muted lg:col-span-3">{t("description")}</p>
        </div>

        <div className="mt-10 grid gap-4 sm:gap-6 lg:mt-14 lg:grid-cols-12">
          <div className="relative isolate flex min-h-80 reveal flex-col justify-between gap-10 overflow-hidden rounded-card bg-dark p-6 sm:p-8 lg:col-span-4 dark:border dark:border-dark-border">
            {/* Brand patterns (Brand Book p.16–17): 51° route lines fading out towards the text, the
                fold row top right (quiet arrows re-toned for dark), a soft orange glow. Decorative. */}
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 pattern-route [mask-image:linear-gradient(160deg,black_10%,transparent_75%)] opacity-60"
            />
            <div aria-hidden="true" className="absolute -right-24 -bottom-24 -z-10 size-72 opacity-30 glow-brand" />
            <FoldMark className="absolute top-7 right-6 h-6 [--color-fold-quiet-deep:#262626] [--color-fold-quiet:#333333] sm:top-9 sm:right-8" />
            <IconCircle icon={MapPinned} tone="brand" size="lg" />
            <div>
              <p className="text-h3 text-on-dark">{t("cardTitle")}</p>
              <p className="mt-2 text-on-dark-muted">{t("cardText")}</p>
            </div>
          </div>

          {/* Branded object (reference 1's hanging container): the client's container hangs from the
              top edge like a crane load and swings as it scrolls past. Dot matrix = "across Europe". */}
          <div className="relative isolate flex flex-col overflow-hidden rounded-card bg-tint lg:col-span-8">
            <div
              aria-hidden="true"
              className="absolute inset-0 -z-10 pattern-dots [mask-image:radial-gradient(ellipse_80%_75%_at_50%_45%,black,transparent)]"
            />
            <FoldMark className="absolute top-5 right-5 h-5 sm:top-6 sm:right-6 sm:h-6" />
            <div className="mx-auto w-3/5 max-w-md reveal-scale sm:w-1/2 lg:w-[46%]">
              <ContainerArt
                name="hanging-orange"
                sizes="(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 60vw"
                className="swing"
              />
            </div>
            <ul className="mt-auto flex flex-wrap gap-2 p-4 pt-2 sm:p-6 sm:pt-2">
              {features.map(({ key, icon: Icon }) => (
                <li
                  key={key}
                  className="inline-flex items-center gap-2 rounded-pill bg-surface/95 px-3.5 py-2 text-sm font-semibold text-ink shadow-soft backdrop-blur-sm"
                >
                  <Icon aria-hidden="true" className="size-4 text-brand" />
                  {t(`features.${key}`)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </Section>
  );
}
