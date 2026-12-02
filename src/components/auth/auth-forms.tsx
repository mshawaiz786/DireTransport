"use client";

import { Fingerprint, Mail, MailCheck } from "lucide-react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useActionState, useEffect, useRef, useState, type ReactNode } from "react";
import { Alert } from "@/components/feedback/alert";
import { toast } from "@/components/feedback/toast";
import { CheckboxField, TextField } from "@/components/forms/fields";
import { PasswordField } from "@/components/forms/password-field";
import { Button, buttonVariants } from "@/components/ui/button";
import { IconCircle } from "@/components/ui/icon-circle";
import { Link, useRouter } from "@/i18n/navigation";
import {
  register,
  requestMagicLink,
  requestPasswordReset,
  setNewPassword,
  signIn,
  verifyCode,
  type AuthState,
} from "@/lib/api/auth-actions";

const initial: AuthState = { status: "idle" };

/** Shared behaviour: translated messages, redirect on success, focus the alert on error. */
function useAuthForm(action: (state: AuthState, form: FormData) => Promise<AuthState>) {
  const t = useTranslations("Auth");
  const router = useRouter();
  const [state, formAction, pending] = useActionState(action, initial);
  const alertRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === "success" && state.redirectTo) router.push(state.redirectTo as never);
    if (state.status === "error" && state.message) alertRef.current?.focus();
  }, [state, router]);

  const tr = t as unknown as (key: string, values?: Record<string, string>) => string;
  const fieldError = (name: string) =>
    state.fieldErrors?.[name] ? tr(`errors.${state.fieldErrors[name]}`) : undefined;
  const formAlert =
    state.status === "error" && state.message ? (
      <div ref={alertRef} tabIndex={-1} className="outline-none">
        <Alert tone="error" title={tr(`errors.${state.message}`)} />
      </div>
    ) : null;
  return { t, tr, state, formAction, pending, fieldError, formAlert };
}

function Heading({ title, intro }: { title: string; intro?: ReactNode }) {
  return (
    <div className="mb-8 text-center">
      <h1 className="text-h2">{title}</h1>
      {intro ? <p className="mt-3 text-muted">{intro}</p> : null}
    </div>
  );
}

function Divider({ label }: { label: string }) {
  return (
    <div className="my-6 flex items-center gap-3 text-sm text-muted" role="separator">
      <span className="h-px flex-1 bg-border" />
      {label}
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}

export function LoginForm() {
  const tp = useTranslations("Placeholders");
  const { t, state, formAction, pending, fieldError, formAlert } = useAuthForm(signIn);
  const magic = useAuthForm(requestMagicLink);
  return (
    <>
      <Heading title={t("login.title")} intro={t("login.intro")} />
      <form action={formAction} noValidate className="space-y-4">
        {formAlert}
        <TextField
          id="login-email"
          placeholder={tp("email")}
          name="email"
          type="email"
          autoComplete="username webauthn"
          inputMode="email"
          label={t("fields.email")}
          defaultValue={state.values?.email}
          error={fieldError("email")}
        />
        <PasswordField
          id="login-password"
          placeholder={tp("password")}
          name="password"
          autoComplete="current-password"
          label={t("fields.password")}
          error={fieldError("password")}
        />
        <div className="flex justify-end">
          <Link
            href="/reset-password"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-strong underline-offset-4 hover:underline"
          >
            {t("login.forgot")}
          </Link>
        </div>
        <Button type="submit" size="lg" fullWidth loading={pending}>
          {t("login.submit")}
        </Button>
      </form>

      <Divider label={t("login.or")} />

      <form action={magic.formAction} noValidate className="space-y-3">
        {magic.formAlert}
        <p className="text-sm text-muted">{t("login.magicIntro")}</p>
        <TextField
          id="magic-email"
          placeholder={tp("email")}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          label={t("fields.email")}
          defaultValue={magic.state.values?.email}
          error={magic.fieldError("email")}
        />
        <Button type="submit" variant="secondary" fullWidth loading={magic.pending}>
          <Mail aria-hidden="true" />
          {t("login.magicSubmit")}
        </Button>
      </form>

      <Button
        variant="ghost"
        fullWidth
        className="mt-3"
        onClick={() => toast({ tone: "info", title: t("login.passkeyNotice") })}
      >
        <Fingerprint aria-hidden="true" />
        {t("login.passkey")}
      </Button>

      <p className="mt-6 text-center text-sm text-muted">
        {t("login.noAccount")}{" "}
        <Link href="/register" className="font-semibold text-brand-strong underline underline-offset-4">
          {t("login.register")}
        </Link>
      </p>
    </>
  );
}

const RESEND_SECONDS = 30;

export function CheckEmailPanel() {
  const t = useTranslations("Auth");
  const params = useSearchParams();
  const email = params.get("email") ?? "";
  const verify = params.get("reason") === "verify";
  const [cooldown, setCooldown] = useState(RESEND_SECONDS);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  async function resend() {
    setSending(true);
    const form = new FormData();
    form.set("email", email);
    await requestMagicLink(initial, form);
    setSending(false);
    setCooldown(RESEND_SECONDS);
    toast({ tone: "success", title: t("checkEmail.resent") });
  }

  return (
    <div className="text-center">
      <IconCircle icon={MailCheck} tone="tint" size="lg" className="mx-auto" />
      <h1 className="mt-5 text-h2">{t("checkEmail.title")}</h1>
      <p className="mt-3 text-muted">
        {t(verify ? "checkEmail.verifyText" : "checkEmail.text", { email: email || t("checkEmail.yourEmail") })}
      </p>
      <p className="mt-2 text-sm text-muted">{t("checkEmail.spam")}</p>
      <div className="mt-6 flex flex-col gap-3">
        <Button variant="secondary" fullWidth onClick={resend} loading={sending} disabled={cooldown > 0 || !email}>
          {cooldown > 0 ? t("checkEmail.resendIn", { seconds: cooldown }) : t("checkEmail.resend")}
        </Button>
        <Link href="/login" className={buttonVariants({ variant: "ghost", fullWidth: true })}>
          {t("checkEmail.otherEmail")}
        </Link>
      </div>
    </div>
  );
}

export function VerifyCodeForm() {
  const tp = useTranslations("Placeholders");
  const { t, formAction, pending, fieldError } = useAuthForm(verifyCode);
  return (
    <>
      <Heading title={t("verify.title")} intro={t("verify.intro")} />
      <form action={formAction} noValidate className="space-y-4">
        <TextField
          id="verify-code"
          placeholder={tp("code")}
          name="code"
          label={t("verify.code")}
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={7}
          className="[&_input]:text-center [&_input]:text-h3 [&_input]:tracking-[0.4em] [&_input]:tabular-nums"
          error={fieldError("code")}
        />
        <Button type="submit" size="lg" fullWidth loading={pending}>
          {t("verify.submit")}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">{t("verify.lostDevice")}</p>
    </>
  );
}

export function RegisterForm() {
  const tp = useTranslations("Placeholders");
  const { t, state, formAction, pending, fieldError, formAlert } = useAuthForm(register);
  return (
    <>
      <Heading title={t("register.title")} intro={t("register.intro")} />
      <form action={formAction} noValidate className="space-y-4">
        {formAlert}
        <TextField
          id="register-name"
          placeholder={tp("name")}
          name="name"
          autoComplete="name"
          label={t("fields.name")}
          defaultValue={state.values?.name}
          error={fieldError("name")}
        />
        <TextField
          id="register-email"
          placeholder={tp("email")}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          label={t("fields.email")}
          defaultValue={state.values?.email}
          error={fieldError("email")}
        />
        <PasswordField
          id="register-password"
          placeholder={tp("newPassword")}
          name="password"
          autoComplete="new-password"
          label={t("fields.password")}
          hint={t("fields.passwordHint")}
          error={fieldError("password")}
        />
        <CheckboxField id="register-newsletter" name="newsletter" label={t("register.newsletter")} />
        <p className="text-sm text-muted">
          {t.rich("register.terms", {
            terms: (c) => (
              <Link href="/terms" className="font-semibold text-brand-strong underline underline-offset-4">
                {c}
              </Link>
            ),
            privacy: (c) => (
              <Link href="/privacy" className="font-semibold text-brand-strong underline underline-offset-4">
                {c}
              </Link>
            ),
          })}
        </p>
        <Button type="submit" size="lg" fullWidth loading={pending}>
          {t("register.submit")}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted">
        {t("register.haveAccount")}{" "}
        <Link href="/login" className="font-semibold text-brand-strong underline underline-offset-4">
          {t("register.login")}
        </Link>
      </p>
    </>
  );
}

/** /reset-password: request a link, or (with ?token=) choose a new password. */
export function ResetPasswordFlow() {
  const params = useSearchParams();
  const token = params.get("token");
  return token ? <SetPasswordForm token={token} mode="reset" /> : <ResetRequestForm />;
}

function ResetRequestForm() {
  const tp = useTranslations("Placeholders");
  const { t, state, formAction, pending, fieldError } = useAuthForm(requestPasswordReset);
  if (state.status === "success") {
    return (
      <div className="text-center">
        <IconCircle icon={MailCheck} tone="tint" size="lg" className="mx-auto" />
        <h1 className="mt-5 text-h2">{t("checkEmail.title")}</h1>
        {/* Same message whether or not the email has an account (no account enumeration). */}
        <p className="mt-3 text-muted">{t("reset.sent", { email: state.values?.email ?? "" })}</p>
        <Link href="/login" className={buttonVariants({ variant: "secondary", fullWidth: true, className: "mt-6" })}>
          {t("reset.backToLogin")}
        </Link>
      </div>
    );
  }
  return (
    <>
      <Heading title={t("reset.title")} intro={t("reset.intro")} />
      <form action={formAction} noValidate className="space-y-4">
        <TextField
          id="reset-email"
          placeholder={tp("email")}
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          label={t("fields.email")}
          defaultValue={state.values?.email}
          error={fieldError("email")}
        />
        <Button type="submit" size="lg" fullWidth loading={pending}>
          {t("reset.submit")}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm">
        <Link href="/login" className="font-semibold text-brand-strong underline underline-offset-4">
          {t("reset.backToLogin")}
        </Link>
      </p>
    </>
  );
}

/** /set-password (guest account from a booking) and the reset flow share this form. */
export function SetPasswordFlow() {
  const params = useSearchParams();
  return <SetPasswordForm token={params.get("token") ?? ""} mode="set" />;
}

function SetPasswordForm({ token, mode }: { token: string; mode: "set" | "reset" }) {
  const tp = useTranslations("Placeholders");
  const { t, state, formAction, pending, fieldError, formAlert } = useAuthForm(setNewPassword);
  if (state.status === "success") {
    return (
      <div className="space-y-6">
        <Alert tone="success" title={t("setPassword.done")}>
          {t("setPassword.doneText")}
        </Alert>
        <Link href="/login" className={buttonVariants({ size: "lg", fullWidth: true })}>
          {t("setPassword.toLogin")}
        </Link>
      </div>
    );
  }
  const expired = state.message === "tokenExpired" || state.message === "tokenInvalid" || !token;
  return (
    <>
      <Heading
        title={t(mode === "set" ? "setPassword.title" : "setPassword.resetTitle")}
        intro={t(mode === "set" ? "setPassword.intro" : "setPassword.resetIntro")}
      />
      {expired ? (
        <Alert
          tone="warning"
          title={t("errors.tokenExpired")}
          action={
            <Link href="/reset-password" className={buttonVariants({ size: "sm" })}>
              {t("setPassword.newLink")}
            </Link>
          }
        />
      ) : null}
      <form action={formAction} noValidate className="mt-4 space-y-4">
        {!expired ? formAlert : null}
        <input type="hidden" name="token" value={token} />
        <PasswordField
          id="new-password"
          placeholder={tp("newPassword")}
          name="password"
          autoComplete="new-password"
          label={t("fields.newPassword")}
          hint={t("fields.passwordHint")}
          error={fieldError("password")}
        />
        <PasswordField
          id="confirm-password"
          placeholder={tp("confirmPassword")}
          name="confirm"
          autoComplete="new-password"
          label={t("fields.confirmPassword")}
          error={fieldError("confirm")}
        />
        <Button type="submit" size="lg" fullWidth loading={pending} disabled={!token}>
          {t("setPassword.submit")}
        </Button>
      </form>
    </>
  );
}
