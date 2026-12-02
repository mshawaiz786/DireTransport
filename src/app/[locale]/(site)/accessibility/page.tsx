import { LegalPage } from "@/components/marketing/legal-page";
import { metaFrom } from "@/lib/seo/page-meta";

export const generateMetadata = () => metaFrom("AccessibilityStatement", "/accessibility");

export default function Page() {
  return (
    <LegalPage
      namespace="AccessibilityStatement"
      sections={["status", "limitations", "feedback", "enforcement"] as const}
    />
  );
}
