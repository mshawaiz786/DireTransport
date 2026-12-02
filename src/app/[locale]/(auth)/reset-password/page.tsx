import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { Suspense } from "react";
import { AuthSkeleton } from "@/components/auth/auth-skeleton";
import { ResetPasswordFlow } from "@/components/auth/auth-forms";
import { PageTransition } from "@/components/motion/page-transition";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.meta");
  return { title: t("resetTitle"), robots: { index: false, follow: false } };
}

export default function Page() {
  return (
    <PageTransition>
      <Suspense fallback={<AuthSkeleton />}>
        <ResetPasswordFlow />
      </Suspense>
    </PageTransition>
  );
}
