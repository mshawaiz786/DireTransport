import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { LoginForm } from "@/components/auth/auth-forms";
import { PageTransition } from "@/components/motion/page-transition";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Auth.meta");
  return { title: t("loginTitle"), robots: { index: false, follow: false } };
}

export default function Page() {
  return (
    <PageTransition>
      <LoginForm />
    </PageTransition>
  );
}
