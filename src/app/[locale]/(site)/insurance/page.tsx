import { ArticlePage } from "@/components/marketing/article-page";
import { metaFrom } from "@/lib/seo/page-meta";

export const generateMetadata = () => metaFrom("InsurancePage", "/insurance");

export default function Page() {
  return <ArticlePage namespace="InsurancePage" sections={["covered", "extra", "excluded", "claims"] as const} />;
}
