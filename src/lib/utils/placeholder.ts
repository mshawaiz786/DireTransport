const PLACEHOLDER_PATTERN = /\[(TBD|STAT|CLIENT)\b/;

/**
 * True for values that are still placeholders ("[TBD: …]", "[CLIENT: …]", "[STAT – TBD]").
 * Use it to avoid building broken links (e.g. tel: or mailto:) from placeholder values.
 * The placeholder text itself is still rendered, so it stays visible until replaced.
 */
export function isPlaceholder(value: string | undefined | null): boolean {
  return !value || PLACEHOLDER_PATTERN.test(value);
}

/** "+49 30 123" → "tel:+4930123". Returns undefined for placeholders. */
export function telHref(phone: string): string | undefined {
  return isPlaceholder(phone) ? undefined : `tel:${phone.replace(/[^\d+]/g, "")}`;
}

export function mailtoHref(email: string): string | undefined {
  return isPlaceholder(email) ? undefined : `mailto:${email}`;
}
