import { getTranslations } from "next-intl/server";
import { LoadingRegion, Skeleton } from "@/components/feedback/skeleton";

/** Portal pages load per-user data, so a route skeleton is appropriate here (DESIGN_GUIDELINES §10.17). */
export default async function Loading() {
  const t = await getTranslations("Feedback");
  return (
    <LoadingRegion label={t("loadingPage")}>
      <Skeleton className="h-10 w-64" />
      <Skeleton className="mt-3 h-5 w-full max-w-md" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-36 rounded-card" />
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <Skeleton className="h-80 rounded-card" />
        <Skeleton className="h-80 rounded-card" />
      </div>
    </LoadingRegion>
  );
}
