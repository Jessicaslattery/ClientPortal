export const metadata = { title: "Support · Pivot Co." };

export default function SupportPage() {
  return (
    <article className="prose-legal">
      <p className="text-[10px] tracking-[0.2em] uppercase text-[#b0a89e] mb-3">Help</p>
      <h1>Support</h1>
      <p>The Pivot Co. client portal is for Pivot Co. coaching and consulting clients. If you need help, we are here.</p>
      <h2>Contact</h2>
      <p>Email <a href="mailto:jess@pivotco.com.au">jess@pivotco.com.au</a>, or send a message inside the portal. We aim to reply within one business day.</p>
      <h2>Common questions</h2>
      <h3>I cannot sign in</h3>
      <p>Use the Forgot password link on the sign in page. If your invite link expired, ask us to send a new one.</p>
      <h3>How do I delete my account?</h3>
      <p>Open the menu in the portal, choose Account and privacy, then Delete my account. You can also email us and we will do it for you.</p>
      <h3>How is my information used?</h3>
      <p>Please read our <a href="/privacy">Privacy Policy</a>.</p>
    </article>
  );
}
