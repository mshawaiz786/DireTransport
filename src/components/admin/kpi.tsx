import type { ComponentProps } from "react";
import { StatCard } from "@/components/portal/stat-card";

/** Internal metric card (admin only; never shown on the public site). Same look as the portal StatCard. */
export function Kpi({ hint, ...props }: Omit<ComponentProps<typeof StatCard>, "sub"> & { hint?: string }) {
  return <StatCard {...props} sub={hint} />;
}
