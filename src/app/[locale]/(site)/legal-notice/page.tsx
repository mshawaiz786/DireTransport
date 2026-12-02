import { LegalPage } from "@/components/marketing/legal-page";
import { metaFrom } from "@/lib/seo/page-meta";

export const generateMetadata = () => metaFrom("LegalNotice", "/legal-notice");

export default function Page() {
  return (
    <LegalPage
      namespace="LegalNotice"
      sections={["provider", "contact", "register", "vat", "responsible", "disputes", "images"] as const}
    />
  );
}
