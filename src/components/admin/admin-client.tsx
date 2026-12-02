"use client";

import { Download, Plus, Save } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { toast } from "@/components/feedback/toast";
import { SelectField, TextareaField, TextField } from "@/components/forms/fields";
import { inputClass } from "@/components/forms/styles";
import { Button, buttonVariants } from "@/components/ui/button";
import { documentHref, type ExportId } from "@/lib/documents";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Switch } from "@/components/ui/switch";
import { Tabs } from "@/components/ui/tabs";
import type { Role, Surcharge, WeightBracket } from "@/lib/api/admin";
import { cn } from "@/lib/utils/cn";

/**
 * Admin interactions (MOCK: changes stay in the page until the API exists).
 * Every save shows feedback; destructive actions need confirmation.
 */

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function useSave() {
  const [saving, setSaving] = useState(false);
  const t = useTranslations("Admin.common");
  return {
    saving,
    save: async (message?: string) => {
      setSaving(true);
      await pause(400);
      setSaving(false);
      toast({ tone: "success", title: message ?? t("saved") });
    },
  };
}

export function OrderStatusForm({ states, current }: { states: { value: string; label: string }[]; current: string }) {
  const t = useTranslations("Admin.order");
  const tp = useTranslations("Placeholders");
  const [status, setStatus] = useState(current);
  const [note, setNote] = useState("");
  const { saving, save } = useSave();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(t("statusSaved"));
        setNote("");
      }}
      className="space-y-4"
    >
      <SelectField id="order-status" label={t("status")} value={status} onChange={(e) => setStatus(e.target.value)}>
        {states.map((s) => (
          <option key={s.value} value={s.value}>
            {s.label}
          </option>
        ))}
      </SelectField>
      <TextareaField
        id="order-note"
        placeholder={tp("internalNote")}
        label={t("note")}
        hint={t("noteHint")}
        rows={3}
        value={note}
        onChange={(e) => setNote(e.target.value)}
      />
      <Button type="submit" loading={saving}>
        <Save aria-hidden="true" />
        {t("saveStatus")}
      </Button>
    </form>
  );
}

export function DangerActions({
  actions,
}: {
  actions: { id: string; label: string; title: string; text: string; done: string }[];
}) {
  const t = useTranslations("Admin.common");
  const [open, setOpen] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const current = actions.find((a) => a.id === open);
  return (
    <>
      <div className="flex flex-wrap gap-3">
        {actions.map((a) => (
          <Button key={a.id} variant="secondary" onClick={() => setOpen(a.id)}>
            {a.label}
          </Button>
        ))}
      </div>
      <ConfirmDialog
        open={!!current}
        title={current?.title ?? ""}
        confirmLabel={current?.label ?? ""}
        cancelLabel={t("cancel")}
        loading={busy}
        onClose={() => setOpen(null)}
        onConfirm={async () => {
          setBusy(true);
          await pause(500);
          setBusy(false);
          setOpen(null);
          toast({ tone: "success", title: current?.done ?? "" });
        }}
      >
        {current?.text}
      </ConfirmDialog>
    </>
  );
}

export function PricingEditor({
  brackets: initialBrackets,
  surcharges: initialSurcharges,
  vatRatePercent,
}: {
  brackets: WeightBracket[];
  surcharges: Surcharge[];
  vatRatePercent: number;
}) {
  const t = useTranslations("Admin.pricing");
  const [brackets, setBrackets] = useState(initialBrackets);
  const [surcharges, setSurcharges] = useState(initialSurcharges);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { saving, save } = useSave();

  function saveBrackets(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    brackets.forEach((b, i) => {
      if (!(b.maxKg > 0)) next[`kg-${i}`] = t("errors.positive");
      if (!(b.basePriceMinor > 0)) next[`price-${i}`] = t("errors.positive");
      if (i > 0 && b.maxKg <= brackets[i - 1].maxKg) next[`kg-${i}`] = t("errors.ascending");
    });
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(Object.keys(next)[0])?.focus();
      return;
    }
    save(t("bracketsSaved"));
  }

  const cell = (id: string, value: number, onChange: (v: number) => void, label: string, step = "0.01") => (
    <div>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        step={step}
        min={0}
        value={Number.isFinite(value) ? value : ""}
        onChange={(e) => onChange(e.target.value === "" ? NaN : Number(e.target.value))}
        aria-invalid={errors[id] ? true : undefined}
        aria-describedby={errors[id] ? `${id}-error` : undefined}
        className={cn(inputClass, "min-h-11 tabular-nums")}
      />
      {errors[id] ? (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-error">
          {errors[id]}
        </p>
      ) : null}
    </div>
  );

  return (
    <Tabs
      label={t("tabsLabel")}
      tabs={[
        {
          id: "weights",
          label: t("tabs.weights"),
          content: (
            <form onSubmit={saveBrackets} noValidate>
              <p className="mb-4 max-w-prose text-muted">{t("weightsIntro")}</p>
              <div className="space-y-3">
                {/* Visual column headers (inputs also have their own screen-reader labels). */}
                <div
                  aria-hidden="true"
                  className="grid grid-cols-2 gap-3 text-sm font-semibold text-muted sm:grid-cols-[1fr_1fr_auto]"
                >
                  <span>{t("maxKg")}</span>
                  <span>{t("basePrice")}</span>
                  <span className="hidden w-11 sm:block" />
                </div>
                {brackets.map((b, i) => (
                  <div key={b.id} className="grid grid-cols-2 gap-3 sm:grid-cols-[1fr_1fr_auto]">
                    {cell(
                      `kg-${i}`,
                      b.maxKg,
                      (v) => setBrackets((list) => list.map((x, j) => (j === i ? { ...x, maxKg: v } : x))),
                      `${t("maxKg")} ${i + 1}`,
                      "0.1",
                    )}
                    {cell(
                      `price-${i}`,
                      b.basePriceMinor / 100,
                      (v) =>
                        setBrackets((list) =>
                          list.map((x, j) => (j === i ? { ...x, basePriceMinor: Math.round(v * 100) } : x)),
                        ),
                      `${t("basePrice")} ${i + 1}`,
                    )}
                    <span className="hidden w-11 sm:block" />
                  </div>
                ))}
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  onClick={() =>
                    setBrackets((list) => [
                      ...list,
                      {
                        id: `new-${list.length}`,
                        maxKg: (list.at(-1)?.maxKg ?? 0) + 10,
                        basePriceMinor: list.at(-1)?.basePriceMinor ?? 1000,
                      },
                    ])
                  }
                >
                  <Plus aria-hidden="true" />
                  {t("addBracket")}
                </Button>
                <Button type="submit" loading={saving}>
                  <Save aria-hidden="true" />
                  {t("save")}
                </Button>
              </div>
            </form>
          ),
        },
        {
          id: "surcharges",
          label: t("tabs.surcharges"),
          content: (
            <div className="space-y-4">
              {surcharges.map((s, i) => (
                <div
                  key={s.id}
                  className="grid gap-3 rounded-card-sm border border-border bg-surface p-4 sm:grid-cols-[minmax(0,1fr)_10rem] sm:items-center"
                >
                  <Switch
                    checked={s.active}
                    onChange={(active) => setSurcharges((list) => list.map((x, j) => (j === i ? { ...x, active } : x)))}
                    label={t(`surcharges.${s.id}`)}
                    description={s.type === "percent" ? t("percentOfBase") : t("fixedAmount")}
                  />
                  {cell(
                    `surcharge-${s.id}`,
                    s.type === "percent" ? s.value : s.value / 100,
                    (v) =>
                      setSurcharges((list) =>
                        list.map((x, j) =>
                          j === i ? { ...x, value: s.type === "percent" ? v : Math.round(v * 100) } : x,
                        ),
                      ),
                    `${t(`surcharges.${s.id}`)} (${s.type === "percent" ? "%" : "€"})`,
                  )}
                </div>
              ))}
              <Button onClick={() => save(t("surchargesSaved"))} loading={saving}>
                <Save aria-hidden="true" />
                {t("save")}
              </Button>
            </div>
          ),
        },
        {
          id: "vat",
          label: t("tabs.vat"),
          content: (
            <div className="max-w-prose space-y-3">
              <p className="text-text">{t("vatCurrent", { rate: vatRatePercent })}</p>
              <p className="text-muted">{t("vatNote")}</p>
            </div>
          ),
        },
        {
          id: "promo",
          label: t("tabs.promo"),
          content: <EmptyState icon={Plus} title={t("promoEmpty")} description={t("promoText")} />,
        },
      ]}
    />
  );
}

type SettingKey = "appPromotion" | "reviews" | "stats" | "business";

export function SettingsForm({ initial }: { initial: Record<SettingKey, boolean> }) {
  const t = useTranslations("Admin.settings");
  const tp = useTranslations("Placeholders");
  const [flags, setFlags] = useState(initial);
  const [appStoreUrl, setAppStoreUrl] = useState("");
  const [playUrl, setPlayUrl] = useState("");
  const [error, setError] = useState("");
  const { saving, save } = useSave();

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (flags.appPromotion && !appStoreUrl && !playUrl) {
          setError(t("errors.storeUrlRequired"));
          document.getElementById("settings-appstore")?.focus();
          return;
        }
        setError("");
        save();
      }}
      className="space-y-6"
    >
      <section
        aria-labelledby="settings-switches"
        className="space-y-5 rounded-card border border-border bg-surface p-5 sm:p-6"
      >
        <h2 id="settings-switches" className="text-h3">
          {t("switches")}
        </h2>
        {(Object.keys(flags) as SettingKey[]).map((key) => (
          <Switch
            key={key}
            checked={flags[key]}
            onChange={(v) => setFlags((f) => ({ ...f, [key]: v }))}
            label={t(`flags.${key}.label`)}
            description={t(`flags.${key}.description`)}
          />
        ))}
      </section>
      <section
        aria-labelledby="settings-apps"
        className="grid gap-4 rounded-card border border-border bg-surface p-5 sm:grid-cols-2 sm:p-6"
      >
        <h2 id="settings-apps" className="text-h3 sm:col-span-2">
          {t("apps")}
        </h2>
        <TextField
          id="settings-appstore"
          placeholder={tp("appStoreUrl")}
          type="url"
          label={t("appStoreUrl")}
          value={appStoreUrl}
          onChange={(e) => setAppStoreUrl(e.target.value)}
          error={error || undefined}
        />
        <TextField
          id="settings-play"
          placeholder={tp("playUrl")}
          type="url"
          label={t("playUrl")}
          value={playUrl}
          onChange={(e) => setPlayUrl(e.target.value)}
        />
        <p className="text-sm text-muted sm:col-span-2">{t("appsNote")}</p>
      </section>
      <Button type="submit" loading={saving}>
        <Save aria-hidden="true" />
        {t("save")}
      </Button>
    </form>
  );
}

const ROLES: Role[] = ["admin", "operations", "support", "finance"];

export function InviteForm() {
  const t = useTranslations("Admin.users");
  const tp = useTranslations("Placeholders");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("support");
  const [error, setError] = useState("");
  const { saving, save } = useSave();
  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (!/^\S+@\S+\.\S+$/.test(email)) {
          setError(t("errors.email"));
          document.getElementById("invite-email")?.focus();
          return;
        }
        setError("");
        save(t("invited", { email }));
        setEmail("");
      }}
      className="grid gap-4 rounded-card border border-border bg-surface p-5 sm:grid-cols-[minmax(0,1fr)_12rem_auto] sm:items-end sm:p-6"
    >
      <TextField
        id="invite-email"
        placeholder={tp("colleagueEmail")}
        type="email"
        label={t("email")}
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        error={error || undefined}
      />
      <SelectField id="invite-role" label={t("role")} value={role} onChange={(e) => setRole(e.target.value as Role)}>
        {ROLES.map((r) => (
          <option key={r} value={r}>
            {t(`roles.${r}`)}
          </option>
        ))}
      </SelectField>
      <Button type="submit" loading={saving}>
        {t("invite")}
      </Button>
    </form>
  );
}

/** CSV exports (demo files until the backend builds the real DATEV / lexoffice / sevDesk formats). */
export function ExportButtons({ exports }: { exports: { id: ExportId; label: string }[] }) {
  const t = useTranslations("Admin.common");
  return (
    <div className="flex flex-wrap gap-2">
      {exports.map(({ id, label }) => (
        <a
          key={id}
          href={documentHref("export", id, { download: true })}
          download
          className={buttonVariants({ variant: "secondary", size: "sm" })}
        >
          <Download aria-hidden="true" />
          {label}
          <span className="sr-only">: {t("exportLabel")}</span>
        </a>
      ))}
    </div>
  );
}
