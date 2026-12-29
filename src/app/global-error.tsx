"use client";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif", display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center", margin: 0, padding: 24 }}>
        <div style={{ maxWidth: 420, textAlign: "center" }}>
          <h1 style={{ fontWeight: 300, fontSize: 24 }}>Something went wrong</h1>
          <p style={{ color: "#7a7268", fontSize: 14 }}>Please try again in a moment.</p>
          <button onClick={reset} style={{ padding: "10px 20px", borderRadius: 12, background: "#1A1917", color: "#FAFAF8", border: 0 }}>Try again</button>
        </div>
      </body>
    </html>
  );
}
