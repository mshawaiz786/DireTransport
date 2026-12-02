import { useTranslations } from "next-intl";
import { LoadingRegion, Skeleton } from "@/components/feedback/skeleton";

/** Placeholder for auth cards that read the URL on the client. */
export function AuthSkeleton() {
  const t = useTranslations("Feedback");
  return (
    <LoadingRegion label={t("loading")} className="space-y-4">
      <Skeleton className="h-9 w-2/3" />
      <Skeleton className="h-5 w-full" />
      <Skeleton className="h-12" />
      <Skeleton className="h-12" />
      <Skeleton className="h-13 rounded-pill" />
    </LoadingRegion>
  );
}
