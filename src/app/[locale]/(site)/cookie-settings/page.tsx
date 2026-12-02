import { getTranslations } from "next-intl/server";
import { LegalPage } from "@/components/marketing/legal-page";
import { metaFrom } from "@/lib/seo/page-meta";

export const generateMetadata = () => metaFrom("CookieSettings", "/cookie-settings");

const STORAGE = [
  { name: "dt-booking-draft", type: "sessionStorage", purpose: "booking" },
  { name: "dt-booking-result", type: "sessionStorage", purpose: "confirmation" },
  { name: "dt-theme", type: "localStorage", purpose: "theme" },
] as const;

/**
 * Cookie & storage information (TDDDG). This is a factual description of what the
 * site stores today: no cookies, no tracking, only strictly necessary browser storage.
 */
export default async function Page() {
  const t = await getTranslations("CookieSettings");
  return (
    <LegalPage
      namespace="CookieSettings"
      sections={["summary", "storage", "consent"] as const}
      before={
        <div
          role="region"
          aria-label={t("tableTitle")}
          tabIndex={0}
          className="relative mb-10 overflow-x-auto rounded-card-sm border border-border"
        >
          <table className="w-full min-w-120 text-left text-sm">
            <caption className="p-4 text-left font-semibold text-ink">{t("tableTitle")}</caption>
            <thead className="bg-surface-muted text-muted">
              <tr>
                <th scope="col" className="px-4 py-3">
                  {t("columns.name")}
                </th>
                <th scope="col" className="px-4 py-3">
                  {t("columns.type")}
                </th>
                <th scope="col" className="px-4 py-3">
                  {t("columns.purpose")}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {STORAGE.map((s) => (
                <tr key={s.name}>
                  <td className="px-4 py-3">
                    <code>{s.name}</code>
                  </td>
                  <td className="px-4 py-3 text-text">{s.type}</td>
                  <td className="px-4 py-3 text-text">{t(`purposes.${s.purpose}`)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
    />
  );
}
