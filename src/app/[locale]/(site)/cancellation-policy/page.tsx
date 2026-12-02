import { getTranslations } from "next-intl/server";
import { LegalPage } from "@/components/marketing/legal-page";
import { WithdrawalForm } from "@/components/marketing/withdrawal-form";
import { metaFrom } from "@/lib/seo/page-meta";

export const generateMetadata = () => metaFrom("Cancellation", "/cancellation-policy");

/** Widerrufsbelehrung + model withdrawal form + online withdrawal form (PROJECT_BRIEF §9.1). */
export default async function Page() {
  const t = await getTranslations("Legal.withdrawal");
  return (
    <LegalPage namespace="Cancellation" sections={["right", "consequences", "earlyStart", "modelForm"] as const}>
      <section aria-labelledby="withdrawal-online" className="mt-12 rounded-card border border-border p-5 sm:p-6">
        <h2 id="withdrawal-online" className="text-h3">
          {t("title")}
        </h2>
        <p className="mt-2 mb-6 text-muted">{t("intro")}</p>
        <WithdrawalForm />
      </section>
    </LegalPage>
  );
}
