import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { PaymentStep } from "@/components/booking/flow/payment-step";
import { StepSkeleton } from "@/components/booking/flow/shared";
import { PageTransition } from "@/components/motion/page-transition";
import { getSavedPaymentMethods } from "@/lib/api/account";
import { getPaymentMethods } from "@/lib/api/booking";
import { getSession } from "@/lib/api/session";
import { getBookingOptions } from "@/lib/booking/server-data";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("BookingFlow.meta");
  // Booking steps are never indexed (PROJECT_BRIEF §11.2).
  return { title: t("paymentTitle"), robots: { index: false, follow: false } };
}

async function Step() {
  const [options, methods, session] = await Promise.all([getBookingOptions(), getPaymentMethods(), getSession()]);
  // Saved methods only for a signed-in customer (PAGES.md §2.3); guests see the provider's methods.
  const savedMethods = session ? await getSavedPaymentMethods() : [];
  return (
    <PaymentStep
      countries={options.countries}
      weightCategories={options.weightCategories}
      methods={methods}
      signedInEmail={session?.email ?? null}
      savedMethods={savedMethods}
    />
  );
}

export default async function Page() {
  const t = await getTranslations("BookingFlow.common");
  return (
    <PageTransition variant="steps">
      {/* Suspense: the step reads the session cookie, and browser storage on the client. */}
      <Suspense fallback={<StepSkeleton label={t("loading")} />}>
        <Step />
      </Suspense>
    </PageTransition>
  );
}
