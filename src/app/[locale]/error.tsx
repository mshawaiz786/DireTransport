"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section } from "@/components/ui/section";
import { MAIN_CONTENT_ID } from "@/components/ui/skip-link";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const t = useTranslations("Error");

  useEffect(() => {
    // Hook up the EU-hosted error tracker here (PROJECT_BRIEF §16).
    console.error(error);
  }, [error]);

  return (
    <main id={MAIN_CONTENT_ID} tabIndex={-1} className="flex flex-1 items-center outline-none">
      <Section spacing="lg" className="w-full">
        <Container size="prose" className="text-center" role="alert">
          <h1 className="text-h1">{t("title")}</h1>
          <p className="mt-4 text-body-lg">{t("description")}</p>
          <Button onClick={reset} className="mt-8">
            {t("retry")}
          </Button>
        </Container>
      </Section>
    </main>
  );
}
