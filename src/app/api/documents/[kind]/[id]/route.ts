import type { NextRequest } from "next/server";
import { getDocument } from "@/lib/api/documents";
import { DOCUMENT_KINDS, type DocumentKind } from "@/lib/documents";

/**
 * Serves labels, invoices and exports. `?download=1` = attachment, otherwise inline (preview).
 * Files come from `getDocument` (mock now, backend later), so this route stays as it is.
 */
export async function GET(request: NextRequest, ctx: RouteContext<"/api/documents/[kind]/[id]">) {
  const { kind, id } = await ctx.params;
  if (!(DOCUMENT_KINDS as readonly string[]).includes(kind)) return new Response("Not found", { status: 404 });

  const file = await getDocument(kind as DocumentKind, id, request.nextUrl.searchParams);
  if (!file) return new Response("Not found", { status: 404 });

  const disposition = request.nextUrl.searchParams.get("download") ? "attachment" : "inline";
  const body = typeof file.body === "string" ? file.body : new Blob([file.body as BlobPart]);
  return new Response(body, {
    headers: {
      "Content-Type": file.contentType,
      "Content-Disposition": `${disposition}; filename="${file.filename.replace(/[^\w.-]/g, "_")}"`,
      // Personal documents: never cache in shared caches.
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
