import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { VerifyCodeForm } from "@/components/auth/auth-forms";
import { PageTransition } from "@/components/motion/page-transition";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.meta");
  return { title: t("verifyTitle"), robots: { index: false, follow: false } };
}

export default function Page() {
  return (
    <PageTransition>
      <VerifyCodeForm />
    </PageTransition>
  );
}
