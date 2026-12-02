import { getTranslations } from "next-intl/server";
import { LoadingRegion, Skeleton } from "@/components/feedback/skeleton";

export default async function Loading() {
  const t = await getTranslations("Feedback");
  return (
    <LoadingRegion label={t("loadingPage")}>
      <Skeleton className="h-10 w-56" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-36 rounded-card" />
        ))}
      </div>
      <Skeleton className="mt-8 h-72 rounded-card" />
    </LoadingRegion>
  );
}
