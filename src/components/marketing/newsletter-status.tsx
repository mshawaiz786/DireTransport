import { CheckCircle2, MailX, TimerOff } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { buttonVariants } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { IconCircle } from "@/components/ui/icon-circle";
import { Link } from "@/i18n/navigation";

/** Newsletter double opt-in confirmation / unsubscribe result (MOCK token check). */
export async function NewsletterStatus({ kind, token }: { kind: "confirm" | "unsubscribe"; token?: string }) {
  const t = await getTranslations("Newsletter");
  const valid = Boolean(token) && token !== "expired";
  const state = !valid ? "expired" : kind === "confirm" ? "confirmed" : "unsubscribed";
  const icon = state === "expired" ? TimerOff : state === "confirmed" ? CheckCircle2 : MailX;
  return (
    <section className="py-16 lg:py-24">
      <Container size="prose" className="text-center">
        <IconCircle icon={icon} tone={state === "expired" ? "tint" : "brand"} size="lg" className="mx-auto" />
        <h1 className="mt-6 text-h1">{t(`${state}.title`)}</h1>
        <p className="mt-3 text-body-lg text-muted">{t(`${state}.text`)}</p>
        <Link href="/" className={buttonVariants({ className: "mt-8" })}>
          {t("home")}
        </Link>
      </Container>
    </section>
  );
}
