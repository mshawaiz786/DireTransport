"use client";

/**
 * Last-resort error page, used only if the root layout itself fails.
 * It replaces the whole document, so it can't use translations, fonts or components:
 * short bilingual text (German default + English) and inline styles only.
 */
export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="de">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          padding: "1rem",
          fontFamily: "system-ui, sans-serif",
          color: "#111111",
          background: "#ffffff",
        }}
      >
        <main style={{ maxWidth: "32rem", textAlign: "center" }}>
          <h1 style={{ fontSize: "1.75rem", margin: 0 }}>Etwas ist schiefgelaufen</h1>
          <p lang="en" style={{ color: "#5f6673", margin: "0.5rem 0 0" }}>
            Something went wrong
          </p>
          <button
            type="button"
            onClick={reset}
            style={{
              marginTop: "1.5rem",
              minHeight: "2.75rem",
              padding: "0 1.5rem",
              border: 0,
              borderRadius: "9999px",
              background: "#c2410c",
              color: "#ffffff",
              fontWeight: 600,
              fontSize: "1rem",
              cursor: "pointer",
            }}
          >
            Erneut versuchen / Try again
          </button>
        </main>
      </body>
    </html>
  );
}
