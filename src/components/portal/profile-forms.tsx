"use client";

import { Fingerprint, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useEffect, useState } from "react";
import { toast } from "@/components/feedback/toast";
import { CheckboxField, TextField } from "@/components/forms/fields";
import { PasswordField } from "@/components/forms/password-field";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { changePassword, deleteAccount, requestDataExport, saveProfile } from "@/lib/api/account-actions";
import type { AuthState } from "@/lib/api/auth-actions";

const initial: AuthState = { status: "idle" };

function Card({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="rounded-card border border-border bg-surface p-5 sm:p-6">
      <h2 id={id} className="text-h3">
        {title}
      </h2>
      {description ? <p className="mt-1 max-w-prose text-muted">{description}</p> : null}
      <div className="mt-5">{children}</div>
    </section>
  );
}

/** Toast on success; returns a translated field-error getter. */
function useResult(state: AuthState) {
  const t = useTranslations("Portal.profile");
  const tAuth = useTranslations("Auth");
  const tr = tAuth as unknown as (key: string) => string;
  const tp = t as unknown as (key: string) => string;
  useEffect(() => {
    if (state.status === "success" && state.message) toast({ tone: "success", title: tp(`messages.${state.message}`) });
  }, [state, tp]);
  return (name: string) => {
    const code = state.fieldErrors?.[name];
    if (!code) return undefined;
    return code === "currentWrong" ? tp("messages.currentWrong") : tr(`errors.${code}`);
  };
}

export function ProfileForms({ name, email, phone }: { name: string; email: string; phone: string }) {
  const t = useTranslations("Portal.profile");
  const tp = useTranslations("Placeholders");
  const [profile, profileAction, profilePending] = useActionState(saveProfile, initial);
  const [password, passwordAction, passwordPending] = useActionState(changePassword, initial);
  const profileError = useResult(profile);
  const passwordError = useResult(password);

  return (
    <div className="space-y-6">
      <Card id="profile-contact" title={t("contact")}>
        <form action={profileAction} noValidate className="grid gap-4 sm:grid-cols-2">
          <TextField
            id="profile-name"
            placeholder={tp("name")}
            name="name"
            label={t("name")}
            autoComplete="name"
            defaultValue={profile.values?.name ?? name}
            error={profileError("name")}
          />
          <TextField
            id="profile-phone"
            placeholder={tp("phone")}
            name="phone"
            type="tel"
            label={t("phone")}
            autoComplete="tel"
            defaultValue={profile.values?.phone ?? phone}
            error={profileError("phone")}
          />
          <div className="sm:col-span-2">
            <p className="text-sm font-semibold text-ink">{t("email")}</p>
            <p className="mt-1 break-all text-text">{email}</p>
            <p className="mt-1 text-sm text-muted">{t("emailNote")}</p>
          </div>
          <div className="sm:col-span-2">
            <Button type="submit" loading={profilePending}>
              {t("save")}
            </Button>
          </div>
        </form>
      </Card>

      <Card id="profile-communication" title={t("communication")} description={t("communicationIntro")}>
        <CheckboxField id="pref-updates" label={t("updates")} hint={t("updatesHint")} checked disabled />
        <CheckboxField
          id="pref-marketing"
          label={t("marketing")}
          onChange={(e) =>
            toast({ tone: "success", title: e.target.checked ? t("messages.subscribed") : t("messages.unsubscribed") })
          }
        />
      </Card>

      <Card id="profile-password" title={t("password")}>
        <form action={passwordAction} noValidate className="grid gap-4 sm:max-w-md">
          <PasswordField
            id="current-password"
            placeholder={tp("currentPassword")}
            name="current"
            autoComplete="current-password"
            label={t("currentPassword")}
            error={passwordError("current")}
          />
          <PasswordField
            id="next-password"
            placeholder={tp("newPassword")}
            name="next"
            autoComplete="new-password"
            label={t("newPassword")}
            error={passwordError("next")}
          />
          <div>
            <Button type="submit" loading={passwordPending}>
              {t("changePassword")}
            </Button>
          </div>
        </form>
      </Card>

      <Card id="profile-security" title={t("security")} description={t("securityNote")}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button variant="secondary" onClick={() => toast({ tone: "info", title: t("messages.backend") })}>
            <Fingerprint aria-hidden="true" />
            {t("addPasskey")}
          </Button>
          <Button variant="secondary" onClick={() => toast({ tone: "info", title: t("messages.backend") })}>
            <ShieldCheck aria-hidden="true" />
            {t("enable2fa")}
          </Button>
        </div>
      </Card>
    </div>
  );
}

export function PrivacyActions() {
  const t = useTranslations("Portal.privacy");
  const [exporting, setExporting] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  return (
    <div className="space-y-6">
      <section aria-labelledby="privacy-export" className="rounded-card border border-border bg-surface p-5 sm:p-6">
        <h2 id="privacy-export" className="text-h3">
          {t("exportTitle")}
        </h2>
        <p className="mt-1 max-w-prose text-muted">{t("exportText")}</p>
        <Button
          className="mt-5"
          variant="secondary"
          loading={exporting}
          onClick={async () => {
            setExporting(true);
            await requestDataExport();
            setExporting(false);
            toast({ tone: "success", title: t("exportRequested") });
          }}
        >
          {t("exportButton")}
        </Button>
      </section>

      <section
        aria-labelledby="privacy-delete"
        className="rounded-card border border-error/30 bg-error-soft/50 p-5 sm:p-6"
      >
        <h2 id="privacy-delete" className="text-h3">
          {t("deleteTitle")}
        </h2>
        <p className="mt-1 max-w-prose text-text">{t("deleteText")}</p>
        <Button
          className="mt-5 bg-error text-white hover:bg-error/90 dark:text-surface"
          onClick={() => setConfirm(true)}
        >
          {t("deleteButton")}
        </Button>
      </section>

      <ConfirmDialog
        open={confirm}
        title={t("confirmTitle")}
        confirmLabel={t("confirmButton")}
        cancelLabel={t("cancel")}
        loading={deleting}
        onClose={() => setConfirm(false)}
        onConfirm={async () => {
          setDeleting(true);
          await deleteAccount();
          setDeleting(false);
          setConfirm(false);
          toast({ tone: "success", title: t("deleteRequested") });
        }}
      >
        {t("confirmText")}
      </ConfirmDialog>
    </div>
  );
}
