import { Clock3, ListChecks, ScrollText, Users } from "lucide-react";
import type { Metadata } from "next";
import { getFormatter, getTranslations } from "next-intl/server";
import { PageTransition } from "@/components/motion/page-transition";
import { PageHeader } from "@/components/portal/page-header";
import { StatGrid } from "@/components/portal/stat-grid";
import { getAuditLog } from "@/lib/api/admin";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin.audit");
  return { title: t("title") };
}

/** Read-only log of every admin action (PROJECT_BRIEF §7). */
export default async function AuditLogPage() {
  const [t, tStats, format, events] = await Promise.all([
    getTranslations("Admin.audit"),
    getTranslations("TabStats.audit"),
    getFormatter(),
    getAuditLog(),
  ]);
  const newest = Math.max(0, ...events.map((e) => Date.parse(e.at)));
  const recent = events.filter((e) => newest - Date.parse(e.at) < 86_400_000).length;
  const byAction = events.reduce<Record<string, number>>(
    (acc, e) => ({ ...acc, [e.action]: (acc[e.action] ?? 0) + 1 }),
    {},
  );
  const [topAction, topCount] = Object.entries(byAction).sort((a, b) => b[1] - a[1])[0] ?? ["–", 0];
  return (
    <PageTransition>
      <PageHeader title={t("title")} description={t("intro")} />
      <StatGrid
        items={[
          {
            key: "events",
            icon: ScrollText,
            label: tStats("events"),
            value: format.number(events.length),
            sub: tStats("eventsSub"),
          },
          {
            key: "recent",
            icon: Clock3,
            label: tStats("recent"),
            value: format.number(recent),
            sub: tStats("recentSub"),
          },
          {
            key: "actors",
            icon: Users,
            label: tStats("actors"),
            value: format.number(new Set(events.map((e) => e.actor)).size),
            sub: tStats("actorsSub"),
          },
          {
            key: "top",
            icon: ListChecks,
            label: tStats("top"),
            value: format.number(topCount),
            sub: <code className="rounded-md bg-surface-muted px-1.5 py-0.5 text-xs break-all">{topAction}</code>,
          },
        ]}
      />
      <ol className="divide-y divide-border rounded-card-sm border border-border bg-surface">
        {events.map((e) => (
          <li
            key={e.id}
            className="grid gap-1 p-4 text-sm sm:grid-cols-[11rem_minmax(0,1fr)_auto] sm:items-center sm:gap-4"
          >
            <time dateTime={e.at} className="text-muted tabular-nums">
              {format.dateTime(new Date(e.at), { dateStyle: "short", timeStyle: "short" })}
            </time>
            <span className="min-w-0 text-ink">
              <code className="rounded-md bg-surface-muted px-1.5 py-0.5 text-xs">{e.action}</code> · {e.target}
            </span>
            <span className="break-all text-muted">{e.actor}</span>
          </li>
        ))}
      </ol>
    </PageTransition>
  );
}
