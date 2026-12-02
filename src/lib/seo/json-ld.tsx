/**
 * Structured data (PROJECT_BRIEF §11.2). Rendered as a server-side <script type="application/ld+json">.
 * `<` is escaped so content can never close the script tag.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
