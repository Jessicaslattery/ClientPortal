export function LegalText({ text }: { text: string }) {
  const blocks = text.split(/\n\s*\n/).filter((b) => b.trim());
  return (
    <article className="prose-legal">
      {blocks.map((block, i) => {
        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
        if (lines.every((l) => l.startsWith("- "))) {
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>{l.slice(2)}</li>
              ))}
            </ul>
          );
        }
        if (lines[0].startsWith("# ")) return <h1 key={i}>{lines[0].slice(2)}</h1>;
        if (lines[0].startsWith("## ")) return <h2 key={i}>{lines[0].slice(3)}</h2>;
        if (lines[0].startsWith("### ")) return <h3 key={i}>{lines[0].slice(4)}</h3>;
        return <p key={i}>{lines.join(" ")}</p>;
      })}
    </article>
  );
}
