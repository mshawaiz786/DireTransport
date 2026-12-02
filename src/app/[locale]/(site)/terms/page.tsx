import { LegalPage } from "@/components/marketing/legal-page";
import { metaFrom } from "@/lib/seo/page-meta";

export const generateMetadata = () => metaFrom("Terms", "/terms");

export default function Page() {
  return (
    <LegalPage namespace="Terms" sections={["scope", "contract", "prices", "pickup", "liability", "law"] as const} />
  );
}
