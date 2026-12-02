"use client";

import { BookUser, MapPin, Pencil, Plus, Star, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type FormEvent } from "react";
import { EmptyState } from "@/components/feedback/empty-state";
import { toast } from "@/components/feedback/toast";
import { CheckboxField, SelectField, TextField } from "@/components/forms/fields";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import type { SavedAddress } from "@/lib/api/account";
import { isValidPostcode, postcodeExample } from "@/lib/booking/postcodes";
import { Flag } from "@/components/ui/flag";

type Draft = Omit<SavedAddress, "id">;
const empty: Draft = {
  label: "",
  name: "",
  company: "",
  street: "",
  postcode: "",
  city: "",
  country: "DE",
  isDefault: false,
};

/** Saved senders and recipients (PAGES.md §4). Mock: changes live in the page until the API exists. */
export function AddressBook({
  initial,
  countries,
}: {
  initial: SavedAddress[];
  countries: { code: string; name: string }[];
}) {
  const t = useTranslations("Portal.addresses");
  const tp = useTranslations("Placeholders");
  const tCommon = useTranslations("BookingFlow");
  const tr = tCommon as unknown as (key: string, values?: Record<string, string>) => string;
  const [addresses, setAddresses] = useState(initial);
  const [editing, setEditing] = useState<string | "new" | null>(null);
  const [draft, setDraft] = useState<Draft>(empty);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deleting, setDeleting] = useState<SavedAddress | null>(null);
  const countryName = (code: string) => countries.find((c) => c.code === code)?.name ?? code;

  const open = (address?: SavedAddress) => {
    setErrors({});
    setDraft(address ? { ...address } : empty);
    setEditing(address?.id ?? "new");
    requestAnimationFrame(() => document.getElementById("address-label")?.focus());
  };

  function save(event: FormEvent) {
    event.preventDefault();
    const next: Record<string, string> = {};
    if (draft.name.trim().length < 2) next.name = tr("errors.nameRequired");
    if (draft.street.trim().length < 3) next.street = tr("errors.streetRequired");
    if (!isValidPostcode(draft.country, draft.postcode)) {
      next.postcode = tr("errors.postcodeInvalid", { example: postcodeExample(draft.country) ?? "12345" });
    }
    if (draft.city.trim().length < 2) next.city = tr("errors.cityRequired");
    setErrors(next);
    if (Object.keys(next).length) {
      document.getElementById(`address-${Object.keys(next)[0]}`)?.focus();
      return;
    }
    setAddresses((list) => {
      const cleared = draft.isDefault ? list.map((a) => ({ ...a, isDefault: false })) : list;
      return editing === "new"
        ? [...cleared, { ...draft, id: crypto.randomUUID() }]
        : cleared.map((a) => (a.id === editing ? { ...draft, id: a.id } : a));
    });
    setEditing(null);
    toast({ tone: "success", title: t("saved") });
  }

  const field = (key: keyof Draft) => ({
    id: `address-${key}`,
    value: String(draft[key] ?? ""),
    error: errors[key],
    onChange: (e: { target: { value: string } }) => setDraft((d) => ({ ...d, [key]: e.target.value })),
  });

  return (
    <>
      <div className="mb-6">
        <Button onClick={() => open()}>
          <Plus aria-hidden="true" />
          {t("add")}
        </Button>
      </div>

      {editing ? (
        <form
          onSubmit={save}
          noValidate
          className="mb-8 rounded-card border border-border bg-surface p-5 sm:p-6"
          aria-labelledby="address-form-title"
        >
          <h2 id="address-form-title" className="text-h3">
            {editing === "new" ? t("add") : t("edit")}
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <TextField
              {...field("label")}
              label={t("fields.label")}
              placeholder={tp("label")}
              optionalLabel={tr("common.optional")}
            />
            <TextField {...field("name")} label={tr("details.name")} placeholder={tp("name")} autoComplete="name" />
            <TextField
              {...field("company")}
              label={tr("details.company")}
              placeholder={tp("company")}
              optionalLabel={tr("common.optional")}
            />
            <TextField
              {...field("street")}
              label={tr("details.street")}
              placeholder={tp("street")}
              autoComplete="street-address"
            />
            <TextField
              {...field("postcode")}
              label={tr("details.postcode")}
              placeholder={tp("postcode")}
              autoComplete="postal-code"
            />
            <TextField
              {...field("city")}
              label={tr("details.city")}
              placeholder={tp("city")}
              autoComplete="address-level2"
            />
            <SelectField {...field("country")} label={tr("details.country")} autoComplete="country">
              {countries.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.name}
                </option>
              ))}
            </SelectField>
            <CheckboxField
              id="address-default"
              className="sm:col-span-2"
              label={t("fields.default")}
              checked={draft.isDefault}
              onChange={(e) => setDraft((d) => ({ ...d, isDefault: e.target.checked }))}
            />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button type="submit">{t("save")}</Button>
            <Button variant="ghost" onClick={() => setEditing(null)}>
              {t("cancel")}
            </Button>
          </div>
        </form>
      ) : null}

      {addresses.length ? (
        <ul className="grid gap-4 sm:grid-cols-2">
          {addresses.map((a) => (
            <li key={a.id} className="flex flex-col rounded-card border border-border bg-surface p-5">
              <div className="flex items-start justify-between gap-3">
                <p className="flex items-center gap-2 font-semibold text-ink">
                  <MapPin aria-hidden="true" className="size-4 text-brand" />
                  {a.label || a.name}
                </p>
                {a.isDefault ? (
                  <span className="inline-flex items-center gap-1 rounded-pill bg-tint px-2.5 py-0.5 text-sm font-semibold text-brand-strong">
                    <Star aria-hidden="true" className="size-3.5" />
                    {t("default")}
                  </span>
                ) : null}
              </div>
              <address className="mt-2 flex-1 text-text not-italic">
                {a.name}
                {a.company ? <>, {a.company}</> : null}
                <br />
                {a.street}
                <br />
                <span className="inline-flex items-center gap-1.5">
                  <Flag code={a.country} />
                  {a.postcode} {a.city}, {countryName(a.country)}
                </span>
              </address>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="secondary" onClick={() => open(a)}>
                  <Pencil aria-hidden="true" />
                  {t("edit")}
                  <span className="sr-only">: {a.label || a.name}</span>
                </Button>
                <Button size="sm" variant="ghost" onClick={() => setDeleting(a)}>
                  <Trash2 aria-hidden="true" />
                  {t("delete")}
                  <span className="sr-only">: {a.label || a.name}</span>
                </Button>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState icon={BookUser} title={t("emptyTitle")} description={t("emptyText")} />
      )}

      <ConfirmDialog
        open={!!deleting}
        title={t("deleteTitle")}
        confirmLabel={t("delete")}
        cancelLabel={t("cancel")}
        onClose={() => setDeleting(null)}
        onConfirm={() => {
          setAddresses((list) => list.filter((a) => a.id !== deleting?.id));
          setDeleting(null);
          toast({ tone: "success", title: t("deleted") });
        }}
      >
        {deleting ? t("deleteText", { name: deleting.label || deleting.name }) : null}
      </ConfirmDialog>
    </>
  );
}
