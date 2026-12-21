import { Resend } from "resend";
import { getContent, escapeHtml } from "@/lib/content";

export async function sendReminderEmail({
  to,
  firstName,
  subject,
  message,
}: {
  to: string;
  firstName: string;
  subject: string;
  message: string;
}): Promise<void> {
  if (!resend) {
    console.log("\n──────────────────────────────────────────");
    console.log("📧  REMINDER EMAIL (Resend not configured)");
    console.log(`    To:      ${to}`);
    console.log(`    Subject: ${subject}`);
    console.log(`    Message: ${message.slice(0, 80)}...`);
    console.log("──────────────────────────────────────────\n");
    return;
  }
  await resend.emails.send({
    from: "Jess at Pivot Co. <jess@pivotco.com.au>",
    to,
    subject,
    html: `<!DOCTYPE html><html><head><meta charset="UTF-8"/></head><body style="background:#F2EDE4;font-family:'Inter',sans-serif;padding:40px 16px;">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table style="max-width:560px;width:100%">
<tr><td style="text-align:center;padding-bottom:32px;font-family:Georgia,serif;font-size:22px;letter-spacing:0.2em;color:#1A1714;">PIVOT CO.</td></tr>
<tr><td style="background:#fff;border-radius:16px;border:1px solid #DDD5C8;padding:36px 40px;">
<p style="font-size:14px;color:#5C5550;margin-bottom:16px;">Hi ${firstName},</p>
<div style="font-size:15px;line-height:1.75;color:#1A1714;white-space:pre-wrap;">${message}</div>
<hr style="border:none;border-top:1px solid #E8E2D9;margin:28px 0;"/>
<p style="font-size:12px;color:#8C8277;">Jess · Pivot Co.</p>
</td></tr></table></td></tr></table></body></html>`,
  });
}

const resend = process.env.RESEND_API_KEY
  ? new Resend(process.env.RESEND_API_KEY)
  : null;

export async function sendInviteEmail({
  to,
  firstName,
  inviteUrl,
}: {
  to: string;
  firstName: string;
  inviteUrl: string;
}): Promise<boolean> {
  if (!resend) {
    // Dev fallback — log to console so the flow still works without an API key
    console.log("\n──────────────────────────────────────────");
    console.log("📧  INVITE EMAIL (Resend not configured)");
    console.log(`    To:  ${to}`);
    console.log(`    URL: ${inviteUrl}`);
    console.log("──────────────────────────────────────────\n");
    return false;
  }

  const c = await getContent(["email:invite:subject", "email:invite:body", "email:invite:after", "email:invite:signoff"]);
  const sub = (t: string) => t.replace(/\{firstName\}/g, firstName);
  await resend.emails.send({
    from: "Jess at Pivot Co. <jess@pivotco.com.au>",
    to,
    subject: sub(c["email:invite:subject"]),
    html: buildInviteHtml({
      firstName,
      inviteUrl,
      body: sub(c["email:invite:body"]),
      after: sub(c["email:invite:after"]),
      signoff: sub(c["email:invite:signoff"]),
    }),
  });
  return true;
}

const P = (t: string, mb: number) =>
  t
    .split(/\n\s*\n/)
    .filter((x) => x.trim())
    .map((x) => `<p style="font-size:15px; line-height:1.7; color:#1A1714; margin-bottom:${mb}px;">${escapeHtml(x.trim())}</p>`)
    .join("\n");

function buildInviteHtml({
  firstName,
  inviteUrl,
  body,
  after,
  signoff,
}: {
  firstName: string;
  inviteUrl: string;
  body: string;
  after: string;
  signoff: string;
}): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Welcome to Pivot Co.</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400&family=Inter:wght@300;400;500&display=swap');
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      background-color: #F2EDE4;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      color: #1A1714;
      -webkit-font-smoothing: antialiased;
    }
  </style>
</head>
<body>
  <table width="100%" cellpadding="0" cellspacing="0" role="presentation"
    style="background-color:#F2EDE4; padding: 48px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" role="presentation"
          style="max-width:560px;">

          <!-- Logo / wordmark -->
          <tr>
            <td style="padding-bottom:40px; text-align:center;">
              <span style="font-family:'Cormorant Garamond',Georgia,serif;
                font-size:26px; font-weight:300; letter-spacing:0.2em;
                color:#1A1714; text-transform:uppercase;">
                Pivot Co.
              </span>
            </td>
          </tr>

          <!-- Card -->
          <tr>
            <td style="background:#FFFFFF; border-radius:20px;
              border:1px solid #DDD5C8;
              box-shadow:0 1px 3px rgba(92,71,48,0.08);
              padding:40px 48px;">

              <p style="font-size:14px; color:#5C5550; margin-bottom:24px;">
                Hi ${firstName},
              </p>

              ${P(body, 16)}

              <p style="font-size:15px; line-height:1.7; color:#1A1714; margin-bottom:32px;">
                To get started, set your password here:
              </p>

              <!-- CTA button -->
              <table cellpadding="0" cellspacing="0" role="presentation"
                style="margin-bottom:32px;">
                <tr>
                  <td style="border-radius:12px; background:#1A1714;">
                    <a href="${inviteUrl}"
                      style="display:inline-block; padding:14px 32px;
                        font-family:'Inter',sans-serif; font-size:11px;
                        font-weight:500; letter-spacing:0.12em;
                        text-transform:uppercase; color:#FAFAF8;
                        text-decoration:none;">
                      Set your password →
                    </a>
                  </td>
                </tr>
              </table>

              ${P(after, 16)}

              ${P(signoff, 0)}
              <p style="font-size:15px; font-weight:500; color:#1A1714; margin-top:8px;">
                Jess
              </p>

              <!-- Divider -->
              <hr style="border:none; border-top:1px solid #E8E2D9; margin:32px 0;" />

              <p style="font-size:12px; color:#8C8277; line-height:1.6;">
                This link expires in 48 hours. If you didn't expect this email,
                you can safely ignore it.
              </p>

              <p style="font-size:11px; color:#8C8277; margin-top:8px; word-break:break-all;">
                ${inviteUrl}
              </p>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding-top:32px; text-align:center;">
              <p style="font-size:11px; color:#8C8277; letter-spacing:0.06em;">
                Pivot Co. · Strategic business refinement for founder-led brands
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}


// Generic branded notification email. Returns false (and logs) when Resend is not configured.
export async function sendNotificationEmail({
  to,
  subject,
  heading,
  body,
  ctaLabel,
  ctaUrl,
}: {
  to: string;
  subject: string;
  heading: string;
  body: string;
  ctaLabel?: string;
  ctaUrl?: string;
}): Promise<boolean> {
  if (!resend) {
    console.log(`[email not configured] to=${to} subject=${subject}`);
    return false;
  }
  const cta =
    ctaLabel && ctaUrl
      ? `<p style="margin:24px 0 0;"><a href="${ctaUrl}" style="display:inline-block;padding:12px 28px;background:#1A1714;color:#FAFAF8;text-decoration:none;border-radius:12px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;">${escapeHtml(ctaLabel)}</a></p>`
      : "";
  await resend.emails.send({
    from: "Jess at Pivot Co. <jess@pivotco.com.au>",
    to,
    subject,
    html: `<!DOCTYPE html><html><head><meta charset="UTF-8"/></head><body style="background:#F2EDE4;font-family:'Inter',sans-serif;padding:40px 16px;">
<table width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
<table style="max-width:560px;width:100%">
<tr><td style="text-align:center;padding-bottom:32px;font-family:Georgia,serif;font-size:22px;letter-spacing:0.2em;color:#1A1714;">PIVOT CO.</td></tr>
<tr><td style="background:#fff;border-radius:16px;border:1px solid #DDD5C8;padding:36px 40px;">
<p style="font-size:17px;color:#1A1714;margin:0 0 12px;">${escapeHtml(heading)}</p>
<div style="font-size:15px;line-height:1.7;color:#1A1714;white-space:pre-wrap;">${escapeHtml(body)}</div>${cta}
</td></tr></table></td></tr></table></body></html>`,
  });
  return true;
}
