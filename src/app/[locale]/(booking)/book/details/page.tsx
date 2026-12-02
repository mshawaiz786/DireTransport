import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { DetailsStep } from "@/components/booking/flow/details-step";
import { StepSkeleton } from "@/components/booking/flow/shared";
import { PageTransition } from "@/components/motion/page-transition";
import { getPickupSlots } from "@/lib/api/booking";
import { getMinPickupDate } from "@/lib/booking/dates";
import { getBookingOptions } from "@/lib/booking/server-data";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("BookingFlow.meta");
  // Booking steps are never indexed (PROJECT_BRIEF §11.2).
  return { title: t("detailsTitle"), robots: { index: false, follow: false } };
}

async function Step() {
  const [options, slots] = await Promise.all([getBookingOptions(), getPickupSlots()]);
  return (
    <DetailsStep
      countries={options.countries}
      weightCategories={options.weightCategories}
      slots={slots}
      minPickupDate={await getMinPickupDate()}
    />
  );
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
