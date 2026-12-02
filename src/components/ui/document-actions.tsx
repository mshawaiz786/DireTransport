"use client";

import { Download, Eye, FileCode2, FileText } from "lucide-react";
import { useTranslations } from "next-intl";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { documentHref, type DocumentKind } from "@/lib/documents";

const icons = { download: Download, file: FileText, code: FileCode2 };

type DocumentActionsProps = {
  kind: DocumentKind;
  id: string;
  /** Visible name of the document, e.g. "Download label". */
  label: string;
  /** Short name for screen readers on the preview link, e.g. "Label DT123". */
  name: string;
  /** Extra screen-reader text after a short visible label, e.g. the invoice number after "PDF". */
  srSuffix?: string;
  params?: Record<string, string>;
  /** An icon name, not a component: server pages render this client component too. */
  icon?: keyof typeof icons;
  /** false for files browsers can't show (CSV, XML): download only. */
  preview?: boolean;
  size?: "sm" | "md";
  className?: string;
};

/**
 * Download + Preview for one document (DESIGN_GUIDELINES §11). Plain <a> elements, not
 * the i18n Link: files live under /api, outside the locale routes.
 * Preview opens the file inline in a new tab (the browser's own PDF viewer).
 */
export function DocumentActions({
  kind,
  id,
  label,
  name,
  srSuffix,
  params,
  icon = "download",
  preview = true,
  size = "md",
  className,
}: DocumentActionsProps) {
  const t = useTranslations("Common.documents");
  const Icon = icons[icon];
  return (
    <div className={cn("flex items-center gap-1", className)}>
      <a
        href={documentHref(kind, id, { download: true, params })}
        download
        className={buttonVariants({ variant: "secondary", size, className: "min-w-0 flex-1" })}
      >
        <Icon aria-hidden="true" />
        {label}
        {srSuffix ? <span className="sr-only">: {srSuffix}</span> : null}
      </a>
      {preview ? (
        <a
          href={documentHref(kind, id, { params })}
          target="_blank"
          rel="noopener"
          title={t("preview")}
          className={buttonVariants({
            variant: "ghost",
            size: size === "md" ? "icon" : "sm",
            className: size === "sm" ? "px-2.5" : undefined,
          })}
        >
          <Eye aria-hidden="true" />
          <span className="sr-only">
            {t("previewName", { name })} {t("newTab")}
          </span>
        </a>
      ) : null}
    </div>
  );
}
