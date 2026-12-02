import { cacheLife } from "next/cache";

/** Current year for copyright lines. Cached (refreshed daily) so pages stay prerenderable. */
export async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}
