/**
 * Download / preview URLs for documents (labels, invoices, exports).
 * Safe for client components: it only builds paths. Files are served by
 * `src/app/api/documents/[kind]/[id]/route.ts`, which gets them from `src/lib/api/documents.ts`.
 */

export const DOCUMENT_KINDS = ["label", "invoice", "invoice-xml", "export"] as const;
export type DocumentKind = (typeof DOCUMENT_KINDS)[number];

/** Admin exports the mock can build. */
export const EXPORT_IDS = ["orders", "reports", "invoices-datev", "invoices-lexoffice", "invoices-sevdesk"] as const;
export type ExportId = (typeof EXPORT_IDS)[number];

/**
 * `download: true` asks for an attachment (Save dialog); otherwise the file opens
 * inline, which is how "Preview" works (new tab, the browser's own PDF viewer).
 */
export function documentHref(
  kind: DocumentKind,
  id: string,
  { download = false, params = {} }: { download?: boolean; params?: Record<string, string> } = {},
) {
  const query = new URLSearchParams(params);
  if (download) query.set("download", "1");
  const qs = query.toString();
  return `/api/documents/${kind}/${encodeURIComponent(id)}${qs ? `?${qs}` : ""}`;
}
