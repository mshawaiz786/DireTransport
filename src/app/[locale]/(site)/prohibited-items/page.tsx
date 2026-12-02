import { ArticlePage } from "@/components/marketing/article-page";
import { metaFrom } from "@/lib/seo/page-meta";

export const generateMetadata = () => metaFrom("ProhibitedPage", "/prohibited-items");

export default function Page() {
  return (
    <ArticlePage
      namespace="ProhibitedPage"
      sections={["prohibited", "restricted", "countries", "questions"] as const}
    />
  );
}
