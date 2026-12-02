import { LegalPage } from "@/components/marketing/legal-page";
import { metaFrom } from "@/lib/seo/page-meta";

export const generateMetadata = () => metaFrom("Privacy", "/privacy");

export default function Page() {
  return (
    <LegalPage
      namespace="Privacy"
      sections={
        [
          "controller",
          "data",
          "booking",
          "account",
          "contact",
          "storage",
          "processors",
          "retention",
          "rights",
          "complaints",
        ] as const
      }
    />
  );
}
