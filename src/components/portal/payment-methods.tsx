"use client";

import { AlertTriangle, CreditCard, Lock, Plus, ShieldCheck, Star, Trash2, Wallet } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { Alert } from "@/components/feedback/alert";
import { EmptyState } from "@/components/feedback/empty-state";
import { toast } from "@/components/feedback/toast";
import { CheckboxField, ChoiceCards } from "@/components/forms/fields";
import {
  SavedMethodBadges,
  SavedMethodExpiry,
  SavedMethodName,
  savedMethodIcons,
} from "@/components/payments/saved-method";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { addPaymentMethod, removePaymentMethod, setDefaultPaymentMethod } from "@/lib/api/account-actions";
import type { SavedPaymentMethod } from "@/lib/api/account";
import { brandName, expiryStatus } from "@/lib/payments/saved-methods";
import { StatGrid } from "./stat-grid";

type NewType = "card" | "sepa";

/**
 * Saved payment methods (PAGES.md §4): list, add, set default, remove.
 * Mock: changes are kept in the page until the API exists. Card data never touches our code:
 * the add form is the payment provider's embedded form (Open Question 6), shown as a demo box here.
 */
export function PaymentMethods({ initial }: { initial: SavedPaymentMethod[] }) {
  const t = useTranslations("Portal.paymentMethods");
  const tStats = useTranslations("TabStats.paymentMethods");
  const [methods, setMethods] = useState(initial);
  const [now] = useState(() => new Date());
  const [busy, setBusy] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [newType, setNewType] = useState<NewType>("card");
  const [makeDefault, setMakeDefault] = useState(false);
  const [saving, setSaving] = useState(false);
  const [addError, setAddError] = useState(false);
  const [removing, setRemoving] = useState<SavedPaymentMethod | null>(null);
  const [removeBusy, setRemoveBusy] = useState(false);

  const statusOf = (m: SavedPaymentMethod) => expiryStatus(m, now);
  const plainName = (m: SavedPaymentMethod) =>
    m.type === "card"
      ? t("plainCard", { brand: brandName(m.brand), last4: m.last4 ?? "" })
      : m.type === "sepa"
        ? t("plainSepa", { last4: m.last4 ?? "" })
        : t("plainPaypal");

  /** After a change, make sure exactly one usable method is the default (if any is usable). */
  const withDefault = (list: SavedPaymentMethod[]) => {
    if (list.some((m) => m.isDefault) || !list.length) return list;
    const next = list.find((m) => statusOf(m) !== "expired");
    return next ? list.map((m) => ({ ...m, isDefault: m.id === next.id })) : list;
  };

  async function makeMethodDefault(method: SavedPaymentMethod) {
    const before = methods;
    setBusy(method.id);
    setMethods((list) => list.map((m) => ({ ...m, isDefault: m.id === method.id })));
    const result = await setDefaultPaymentMethod(method.id);
    setBusy(null);
    if (!result.ok) {
      setMethods(before);
      toast({ tone: "error", title: t("errorTitle"), description: t("errorText") });
      return;
    }
    toast({ tone: "success", title: t("defaultSet", { name: plainName(method) }) });
  }

  async function confirmRemove() {
    if (!removing) return;
    setRemoveBusy(true);
    const result = await removePaymentMethod(removing.id);
    setRemoveBusy(false);
    if (!result.ok) {
      setRemoving(null);
      toast({ tone: "error", title: t("errorTitle"), description: t("errorText") });
      return;
    }
    const rest = withDefault(methods.filter((m) => m.id !== removing.id));
    const promoted = removing.isDefault ? rest.find((m) => m.isDefault) : undefined;
    setMethods(rest);
    setRemoving(null);
    toast({
      tone: "success",
      title: t("removed"),
      description: promoted ? t("promoted", { name: plainName(promoted) }) : undefined,
    });
  }

  function openAdd() {
    setAdding(true);
    setAddError(false);
    setNewType("card");
    setMakeDefault(!methods.some((m) => m.isDefault && statusOf(m) !== "expired"));
    requestAnimationFrame(() => document.getElementById("payment-add-title")?.focus());
  }

  async function save(event: FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setAddError(false);
    const result = await addPaymentMethod({ type: newType, makeDefault });
    setSaving(false);
    if (!result.ok) {
      setAddError(true);
      return;
    }
    const added = result.method;
    setMethods((list) =>
      withDefault([...(added.isDefault ? list.map((m) => ({ ...m, isDefault: false })) : list), added]),
    );
    setAdding(false);
    toast({ tone: "success", title: t("added", { name: plainName(added) }) });
  }

  const usable = methods.filter((m) => statusOf(m) !== "expired");
  const attention = methods.filter((m) => statusOf(m) === "soon" || statusOf(m) === "expired");
  const defaultMethod = methods.find((m) => m.isDefault);

  return (
    <>
      <StatGrid
        items={[
          {
            key: "saved",
            icon: Wallet,
            label: tStats("saved"),
            value: methods.length,
            sub: tStats("savedSub", { count: usable.length }),
          },
          {
            key: "default",
            icon: Star,
            label: tStats("default"),
            value: defaultMethod ? (
              // A method name is longer than a number: smaller than the metric size so it fits on one or two lines.
              <span className="block text-2xl leading-tight font-semibold">
                <SavedMethodName method={defaultMethod} />
              </span>
            ) : (
              tStats("none")
            ),
            sub: tStats("defaultSub"),
          },
          {
            key: "attention",
            icon: AlertTriangle,
            label: tStats("attention"),
            value: attention.length,
            sub: tStats("attentionSub"),
          },
          {
            key: "stored",
            icon: ShieldCheck,
            label: tStats("stored"),
            value: tStats("storedValue"),
            sub: tStats("storedSub"),
          },
        ]}
      />

      <div className="mb-6">
        <Button onClick={openAdd} aria-expanded={adding} aria-controls="payment-add">
          <Plus aria-hidden="true" />
          {t("add")}
        </Button>
      </div>

      {adding ? (
        <form
          id="payment-add"
          onSubmit={save}
          noValidate
          className="mb-8 rounded-card border border-border bg-surface p-5 sm:p-6"
          aria-labelledby="payment-add-title"
        >
          <h2 id="payment-add-title" tabIndex={-1} className="text-h3 outline-none">
            {t("add")}
          </h2>
          <div className="mt-4 space-y-5">
            {addError ? (
              <Alert tone="error" title={t("addErrorTitle")}>
                {t("addErrorText")}
              </Alert>
            ) : null}
            <ChoiceCards
              id="payment-add-type"
              name="newPaymentType"
              legend={t("typeLegend")}
              value={newType}
              onChange={(v) => setNewType(v as NewType)}
              choices={(["card", "sepa"] as const).map((type) => {
                const Icon = savedMethodIcons[type];
                return {
                  value: type,
                  label: t(`types.${type}`),
                  description: t(`types.${type}Hint`),
                  icon: <Icon aria-hidden="true" className="size-5 shrink-0 text-ink" />,
                };
              })}
            />
            {/* The payment provider's embedded form goes here (Open Question 6): we never render card fields ourselves. */}
            <div className="rounded-card-sm border border-dashed border-border-strong bg-surface-muted p-5">
              <p className="flex items-center gap-2 font-semibold text-ink">
                <Lock aria-hidden="true" className="size-4 text-success" />
                {t("providerFormTitle")}
              </p>
              <p className="mt-1.5 text-sm text-muted">{t("providerFormText")}</p>
            </div>
            <CheckboxField
              id="payment-add-default"
              label={t("makeDefault")}
              checked={makeDefault}
              onChange={(e) => setMakeDefault(e.target.checked)}
            />
            <p className="text-sm text-muted">{t("consentNote")}</p>
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button type="submit" loading={saving}>
              {saving ? t("saving") : t("save")}
            </Button>
            <Button variant="ghost" onClick={() => setAdding(false)}>
              {t("cancel")}
            </Button>
          </div>
        </form>
      ) : null}

      {methods.length ? (
        <ul className="grid gap-4 lg:grid-cols-2">
          {methods.map((m) => {
            const status = statusOf(m);
            const Icon = savedMethodIcons[m.type];
            const name = plainName(m);
            return (
              <li key={m.id} className="flex flex-col rounded-card border border-border bg-surface p-5">
                <div className="flex flex-wrap items-start gap-3">
                  <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-card-sm border border-border bg-surface-muted text-ink">
                    <Icon aria-hidden="true" className="size-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold break-words text-ink">
                      <SavedMethodName method={m} />
                    </p>
                    <p className="text-sm text-muted">
                      {m.holderName}
                      {status !== "none" ? (
                        <>
                          {" · "}
                          <span className={status === "expired" ? "font-semibold text-error" : undefined}>
                            <SavedMethodExpiry method={m} status={status} />
                          </span>
                        </>
                      ) : null}
                    </p>
                  </div>
                  {/* Own row on phones so the method name keeps its width; beside it from sm. */}
                  {m.isDefault || status === "soon" || status === "expired" ? (
                    <div className="flex basis-full flex-wrap gap-2 pl-14 sm:basis-auto sm:pl-0">
                      <SavedMethodBadges method={m} status={status} />
                    </div>
                  ) : null}
                </div>
                {status === "expired" || status === "soon" ? (
                  <p className="mt-3 text-sm text-text">{t(status === "expired" ? "expiredHint" : "soonHint")}</p>
                ) : null}
                <div className="mt-4 flex flex-1 flex-wrap items-end gap-2">
                  {!m.isDefault && status !== "expired" ? (
                    <Button size="sm" variant="secondary" loading={busy === m.id} onClick={() => makeMethodDefault(m)}>
                      <Star aria-hidden="true" />
                      {t("setDefault")}
                      <span className="sr-only">: {name}</span>
                    </Button>
                  ) : null}
                  <Button size="sm" variant="ghost" onClick={() => setRemoving(m)}>
                    <Trash2 aria-hidden="true" />
                    {t("remove")}
                    <span className="sr-only">: {name}</span>
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState
          icon={CreditCard}
          title={t("emptyTitle")}
          description={t("emptyText")}
          action={
            <Button onClick={openAdd}>
              <Plus aria-hidden="true" />
              {t("add")}
            </Button>
          }
        />
      )}

      <Alert tone="info" title={t("securityTitle")} live={false} className="mt-8">
        {t("securityText")}
      </Alert>

      <ConfirmDialog
        open={!!removing}
        title={t("removeTitle")}
        confirmLabel={t("remove")}
        cancelLabel={t("cancel")}
        loading={removeBusy}
        onClose={() => setRemoving(null)}
        onConfirm={confirmRemove}
      >
        {removing ? t(removing.isDefault ? "removeTextDefault" : "removeText", { name: plainName(removing) }) : null}
      </ConfirmDialog>
    </>
  );
}
