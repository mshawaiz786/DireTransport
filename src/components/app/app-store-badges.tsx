import { getLocale, getTranslations } from "next-intl/server";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils/cn";

/** True only when the admin app switch is on AND at least one store URL exists (PROJECT_BRIEF §6.5). */
export function isAppPromotionEnabled() {
  const { appPromotion } = siteConfig.features;
  const { appStoreUrl, googlePlayUrl } = siteConfig.appStores;
  return appPromotion && Boolean(appStoreUrl || googlePlayUrl);
}

/**
 * Official App Store / Google Play badges. Renders NOTHING unless app promotion
 * is enabled and the store URL exists. Never shows "coming soon".
 *
 * Badge files: official, localized artwork from Apple and Google, placed in
 * /public/badges/ (see docs/IMAGE_REQUESTS.md, IMG-900).
 */
export async function AppStoreBadges({ className }: { className?: string }) {
  if (!isAppPromotionEnabled()) return null;

  const [t, locale] = await Promise.all([getTranslations("AppBadges"), getLocale()]);
  const { appStoreUrl, googlePlayUrl } = siteConfig.appStores;

  return (
    <ul className={cn("flex flex-wrap items-center gap-3", className)}>
      {appStoreUrl ? (
        <li>
          <a href={appStoreUrl} className="inline-block rounded-card-sm">
            {/* eslint-disable-next-line @next/next/no-img-element -- official SVG badge, fixed size */}
            <img
              src={`/badges/app-store-${locale}.svg`}
              alt={t("appStore")}
              width={120}
              height={40}
              className="h-10 w-auto"
            />
          </a>
        </li>
      ) : null}
      {googlePlayUrl ? (
        <li>
          <a href={googlePlayUrl} className="inline-block rounded-card-sm">
            {/* eslint-disable-next-line @next/next/no-img-element -- official SVG badge, fixed size */}
            <img
              src={`/badges/google-play-${locale}.svg`}
              alt={t("googlePlay")}
              width={135}
              height={40}
              className="h-10 w-auto"
            />
          </a>
        </li>
      ) : null}
    </ul>
  );
}
