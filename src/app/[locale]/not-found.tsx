import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { PlaceholderImage } from "@/components/ui/placeholder-image";
import { Section } from "@/components/ui/section";
import { MAIN_CONTENT_ID } from "@/components/ui/skip-link";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const [t, tNav, tFooter, tHome] = await Promise.all([
    getTranslations("NotFound"),
    getTranslations("Navigation"),
    getTranslations("Footer"),
    getTranslations("Home.cta"),
  ]);
  return (
    <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex flex-1 items-center outline-none">
      <Section spacing="lg" className="w-full">
        <Container size="prose" className="text-center">
          <PlaceholderImage
            id="IMG-013"
            ratio="3 / 2"
            alt=""
            sizes="(min-width: 640px) 384px, 90vw"
            className="mx-auto mb-10 max-w-sm"
          />
          <h1 className="text-h1">{t("title")}</h1>
          <p className="mt-4 text-body-lg">{t("description")}</p>
          <Link href="/" className={buttonVariants({ className: "mt-8" })}>
            {t("backHome")}
          </Link>
          <nav aria-label={t("popular")} className="mt-10">
            <p className="text-sm font-semibold text-muted">{t("popular")}</p>
            <ul className="mt-3 flex flex-wrap justify-center gap-2">
              {(
                [
                  ["/tracking", tNav("tracking")],
                  ["/book", tHome("button")],
                  ["/faq", tFooter("faq")],
                  ["/contact", tNav("support")],
                ] as const
              ).map(([href, label]) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="inline-flex min-h-11 items-center rounded-pill border border-border px-4 text-sm font-semibold text-ink hover:bg-surface-muted"
                  >
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </Section>
    </main>
  );
}
