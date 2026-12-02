import type { Metadata } from "next";
import { Suspense } from "react";
import { NewsletterStatus } from "@/components/marketing/newsletter-status";
import { PageTransition } from "@/components/motion/page-transition";

export const metadata: Metadata = { robots: { index: false, follow: false } };

async function Status({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return <NewsletterStatus kind="unsubscribe" token={token} />;
}

export default function Page({ searchParams }: PageProps<"/[locale]/newsletter/unsubscribe">) {
  return (
    <PageTransition>
      <Suspense fallback={<div className="min-h-96" />}>
        <Status searchParams={searchParams as Promise<{ token?: string }>} />
      </Suspense>
    </PageTransition>
  );
}
