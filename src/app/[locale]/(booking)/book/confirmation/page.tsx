import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { Confirmation } from "@/components/booking/flow/confirmation";
import { StepSkeleton } from "@/components/booking/flow/shared";
import { PageTransition } from "@/components/motion/page-transition";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("BookingFlow.meta");
  // Booking steps are never indexed (PROJECT_BRIEF §11.2).
  return { title: t("confirmationTitle"), robots: { index: false, follow: false } };
}

async function Step() {
  return <Confirmation />;
}

export default async function Page() {
  const t = await getTranslations("BookingFlow.common");
  return (
    <PageTransition variant="steps">
      {/* Suspense: the step reads search params / browser storage on the client. */}
      <Suspense fallback={<StepSkeleton label={t("loading")} />}>
        <Step />
      </Suspense>
    </PageTransition>
  );
}
