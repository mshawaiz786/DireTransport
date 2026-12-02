import { Activity, Crown, ShieldCheck, UserCog } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { InviteForm } from "@/components/admin/admin-client";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { StatGrid } from "@/components/portal/stat-grid";
import { getStaff } from "@/lib/api/admin";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.users");
  return { title: t("title") };
}

export default async function UsersPage() {
  const [t, tStats, format, staff] = await Promise.all([
    getTranslations("Admin.users"),
    getTranslations("TabStats.users"),
    getFormatter(),
    getStaff(),
  ]);
  // "This week" is measured back from the newest sign-in (deterministic; no clock in render).
  const newest = Math.max(0, ...staff.map((u) => Date.parse(u.lastActive)));
  const activeWeek = staff.filter((u) => newest - Date.parse(u.lastActive) <= 7 * 86_400_000).length;
  const ROLE_COUNT = 5; // owner, admin, operations, support, finance (src/lib/api/admin.ts Role)
  return (
    <PageTransition>
      <PageHeader title={t("title")} description={t("intro")} />
      <StatGrid
        items={[
          {
            key: "staff",
            icon: UserCog,
            label: tStats("staff"),
            value: format.number(staff.length),
            sub: tStats("staffSub"),
          },
          {
            key: "roles",
            icon: ShieldCheck,
            label: tStats("roles"),
            value: format.number(new Set(staff.map((u) => u.role)).size),
            sub: tStats("rolesSub", { count: ROLE_COUNT }),
          },
          {
            key: "active",
            icon: Activity,
            label: tStats("active"),
            value: format.number(activeWeek),
            sub: tStats("activeSub"),
          },
          {
            key: "owners",
            icon: Crown,
            label: tStats("owners"),
            value: format.number(staff.filter((u) => u.role === "owner").length),
            sub: tStats("ownersSub"),
          },
        ]}
      />
      <InviteForm />
      <ul className="mt-8 divide-y divide-border rounded-card-sm border border-border bg-surface">
        {staff.map((u) => (
          <li key={u.id} className="flex flex-col gap-1 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-semibold text-ink">{u.name}</p>
              <p className="text-sm break-all text-muted">{u.email}</p>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <span className="rounded-pill bg-surface-muted px-3 py-1 font-semibold text-ink">
                {t(`roles.${u.role}`)}
              </span>
              <span className="text-muted">
                {t("lastActive", { date: format.dateTime(new Date(u.lastActive), { dateStyle: "medium" }) })}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </PageTransition>
  );
}
