import { ArticlePage } from "@/components/marketing/article-page";
import { metaFrom } from "@/lib/seo/page-meta";

export const generateMetadata = () => metaFrom("PackingGuide", "/packing-guide");

export default function Page() {
  return (
    <ArticlePage
      namespace="PackingGuide"
      sections={["box", "padding", "sealing", "labels", "fragile", "measure"] as const}
    />
  );
}
