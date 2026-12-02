"use client";

import { AlertTriangle, CreditCard, Landmark, Star, Wallet, XCircle, type LucideIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import type { SavedPaymentMethod } from "@/lib/api/account";
import { brandName, formatExpiry, type ExpiryStatus } from "@/lib/payments/saved-methods";
import { StatusBadge } from "@/components/ui/status-badge";

export const savedMethodIcons: Record<SavedPaymentMethod["type"], LucideIcon> = {
  card: CreditCard,
  sepa: Landmark,
  paypal: Wallet,
};

/**
 * "Visa •••• 4242". The dots are hidden from screen readers, which hear "Visa ending in 4242".
 * Shared by the portal's payment methods tab and the checkout.
 */
export function SavedMethodName({ method }: { method: SavedPaymentMethod }) {
  const t = useTranslations("Payments");
  if (method.type === "paypal") return <>{t("paypal", { email: method.email ?? "" })}</>;
  const name = method.type === "card" ? brandName(method.brand) : t("sepa");
  return (
    <>
      {name}{" "}
      <span aria-hidden="true" className="tracking-wider">
        ••••
      </span>
      <span className="sr-only">{t("endingIn")}</span> <span className="tabular-nums">{method.last4}</span>
    </>
  );
}

/** "Expires 08/28" / "Expired 09/26". Empty for methods without an expiry (SEPA, PayPal). */
export function SavedMethodExpiry({ method, status }: { method: SavedPaymentMethod; status: ExpiryStatus }) {
  const t = useTranslations("Payments");
  if (status === "none") return null;
  return <>{t(status === "expired" ? "expired" : "expires", { date: formatExpiry(method) })}</>;
}

/** Default / expiring soon / expired pills (icon + text, never colour alone). */
export function SavedMethodBadges({ method, status }: { method: SavedPaymentMethod; status: ExpiryStatus }) {
  const t = useTranslations("Payments");
  return (
    <>
      {method.isDefault ? (
        <StatusBadge tone="info" icon={Star}>
          {t("default")}
        </StatusBadge>
      ) : null}
      {status === "soon" ? (
        <StatusBadge tone="warning" icon={AlertTriangle}>
          {t("expiresSoon")}
        </StatusBadge>
      ) : null}
      {status === "expired" ? (
        <StatusBadge tone="error" icon={XCircle}>
          {t("expiredBadge")}
        </StatusBadge>
      ) : null}
    </>
  );
}
