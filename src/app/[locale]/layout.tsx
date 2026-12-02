import type { Metadata, Viewport } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import { Toaster } from "@/components/feedback/toast";
import { ThemeScript } from "@/components/theme/theme-script";
import { ThemeInit } from "@/components/theme/theme-switcher";
import { SkipLink } from "@/components/ui/skip-link";
import { siteConfig } from "@/config/site";
import { routing } from "@/i18n/routing";
import { fontClassNames } from "@/lib/fonts";
import "../globals.css";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return {
    metadataBase: new URL(siteConfig.url),
    title: { default: t("title"), template: `%s | ${siteConfig.name}` },
    description: t("description"),
    applicationName: siteConfig.name,
    formatDetection: { telephone: false, email: false, address: false },
    // IMG-012 (docs/IMAGE_REQUESTS.md). Pages that set their own openGraph replace this.
    openGraph: { images: [{ url: "/og-default.jpg", width: 1200, height: 630 }] },
    twitter: { card: "summary_large_image", images: ["/og-default.jpg"] },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Never block zooming (WCAG 1.4.4): no maximumScale / userScalable here.
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#121212" },
  ],
};

export default async function LocaleLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await rootLocale();
  if (!hasLocale(routing.locales, locale)) notFound();

  const [t, tFeedback] = await Promise.all([getTranslations("Common"), getTranslations("Feedback")]);

  return (
    // suppressHydrationWarning: ThemeScript sets data-theme on <html> before React hydrates.
    <html lang={locale} className={fontClassNames} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body className="flex min-h-dvh flex-col">
        <SkipLink label={t("skipToContent")} />
        {/* Only the messages client components need should be passed here as the app grows. */}
        <NextIntlClientProvider>{children}</NextIntlClientProvider>
        <ThemeInit />
        <Toaster label={tFeedback("notifications")} closeLabel={tFeedback("close")} />
      </body>
    </html>
  );
}
