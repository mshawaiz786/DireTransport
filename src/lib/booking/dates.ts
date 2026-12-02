import { cacheLife } from "next/cache";

/**
 * Earliest pickup date: next weekday (Europe/Berlin). PROVISIONAL until the admin
 * provides cut-off times and holidays (Open Question 8). Cached hourly so pages stay prerenderable.
 */
export async function getMinPickupDate() {
  "use cache";
  cacheLife("hours");
  const date = new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Berlin" }));
  do {
    date.setDate(date.getDate() + 1);
  } while (date.getDay() === 0 || date.getDay() === 6);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
