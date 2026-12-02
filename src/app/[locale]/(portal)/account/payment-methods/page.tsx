import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { PaymentMethods } from "@/components/portal/payment-methods";
import { getSavedPaymentMethods } from "@/lib/api/account";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Portal.paymentMethods");
  return { title: t("title"), robots: { index: false, follow: false } };
}

export default async function PaymentMethodsPage() {
  const [t, methods] = await Promise.all([getTranslations("Portal.paymentMethods"), getSavedPaymentMethods()]);
  return (
    <PageTransition>
      <PageHeader title={t("title")} description={t("intro")} />
      {/* KPI row lives in the client list: it follows add / remove / set default in place. */}
      <PaymentMethods initial={methods} />
    </PageTransition>
  );
}
