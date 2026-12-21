import { getContent } from "@/lib/content";
import { LegalText } from "@/components/LegalText";
export const metadata = { title: "Terms & Conditions: Consulting Partnership · Pivot Co." };

export const dynamic = "force-dynamic";

export default async function ConsultingTermsPage() {
  const custom = (await getContent(["legal:terms-consulting"]))["legal:terms-consulting"];
  if (custom) return <LegalText text={custom} />;
  return (
    <article className="prose-legal">
      <p className="text-[10px] tracking-[0.2em] uppercase text-[#b0a89e] mb-3">Legal</p>
      <h1>Terms and Conditions</h1>
      <p className="text-sm text-[#7a7268] mb-8">Consulting Partnership</p>

      <h2>1. Services</h2>
      <p>Consultant will provide the Consulting Partnership ("Package") and any add-ons selected by the Client at sign up.</p>

      <h3>1.1 Consulting Partnership</h3>
      <ul>
        <li>Weekly 30 minute strategy call via video</li>
        <li>90 day roadmap, rebuilt every quarter</li>
        <li>Quarterly business audit</li>
        <li>Weekly Business Health Check scorecard</li>
        <li>Initial social media audit and market research</li>
        <li>Monthly social media post plan (approximately 20 posts, each with a topic, hook and post inspiration)</li>
        <li>Monthly social media story plan (approximately 20 days of story sequences with talking points)</li>
        <li>Monthly analytics report</li>
        <li>Quarterly social media audit and market research refresh</li>
        <li>Monday to Friday message support during business hours</li>
        <li>Session notes and tasks in the client portal</li>
      </ul>

      <h3>1.2 Captions Add-On (optional)</h3>
      <p>Approximately 20 written captions per month, including calls to action and hashtags, written to match the monthly post plan. Includes one round of revisions per monthly batch.</p>
      <ul>
        <li>Client must review and approve all captions before posting</li>
        <li>Client is solely responsible for any content published, including ensuring that health, fitness, results and testimonial claims comply with applicable advertising and consumer laws</li>
      </ul>
      <p>Specific deliverables may evolve at Consultant discretion based on business needs and agreed focus areas.</p>

      <h3>1.3 Scope of Services</h3>
      <p>Services are limited to strategic advisory, consulting and planning. Unless expressly agreed in writing and quoted separately, the Consultant does not provide:</p>
      <ul>
        <li>Implementation or execution of tasks</li>
        <li>Content creation, including filming, photography, graphic design, video editing or posting, except written captions where the Captions Add-On has been purchased</li>
        <li>Social media or community management, including posting to, or replying to comments and messages on, the Client's accounts</li>
        <li>Lead generation, paid ads, or sales team operation</li>
        <li>Legal, accounting, or HR services</li>
        <li>Deliverables outside scheduled sessions and agreed support</li>
      </ul>

      <h3>1.4 Delivery Team</h3>
      <p>Services may be delivered in part by the Consultant's team members or contractors, working under the Consultant's direction and quality standards. Strategy calls are led by the Consultant unless otherwise agreed.</p>

      <h3>1.5 Delivery Timeframes</h3>
      <ul>
        <li>The first 90 day roadmap and first monthly plans will be delivered within 14 days of the Consultant receiving the completed onboarding form and any requested account or analytics access</li>
        <li>Monthly plans are delivered before the start of each month they cover</li>
        <li>Delays in the Client providing information, access or feedback will extend delivery timeframes accordingly</li>
      </ul>

      <h2>2. Service Term</h2>
      <ul>
        <li>Minimum commitment: 6 months from the Commencement Date</li>
        <li>After the minimum term, the Agreement continues on a rolling monthly basis unless cancelled in accordance with Clause 4</li>
        <li>The minimum term is extended by the length of any approved pause (Clause 5)</li>
      </ul>

      <h2>3. Fees &amp; Payments</h2>
      <ul>
        <li>Fees are as set out in the Client's Service Agreement or sign-up page for the Package and any add-ons, and are exclusive of GST unless stated otherwise</li>
        <li>Fees are quoted as a weekly rate and billed monthly in advance (weekly rate × 52 ÷ 12) on an auto-renewing basis via Stripe, unless a different billing arrangement has been agreed in writing</li>
        <li>Upfront discount: Clients who pay 3 months in advance receive 10% off those 3 months. Upfront payments are non-refundable, subject to Clause 20</li>
        <li>Any introductory, loyalty or discounted rate applies only for the period agreed in writing, after which the standard rate applies</li>
        <li>Payment details must be kept valid</li>
        <li>Where payment fails, services may be paused until rectified</li>
        <li>Recovery costs or late fees may apply where payment remains outstanding for more than 7 days</li>
      </ul>

      <h3>3.1 Scheduled Price Increases</h3>
      <ul>
        <li>Fees for the Package and add-ons increase by 2.5% on 30 June and 2.5% on 31 December each year</li>
        <li>Scheduled increases apply from the first increase date after the Client's minimum term ends. Fees are fixed for the minimum term</li>
        <li>Consultant will send a written reminder at least 30 days before each scheduled increase takes effect</li>
        <li>Loyalty or discounted rates also increase on this schedule unless otherwise agreed in writing</li>
        <li>Clients who leave and later return rejoin at the current standard rate</li>
        <li>Any change to fees other than the scheduled increases requires at least 30 days' written notice and applies only after the minimum term</li>
      </ul>

      <h3>3.2 Adding or Changing Services</h3>
      <ul>
        <li>The Captions Add-On may be added at any time and applies from the next billing date</li>
        <li>Client may change to a different service only after the minimum term, with one month's written notice. The change must be agreed in writing and is governed by the terms for that service</li>
      </ul>

      <h2>4. Cancellation &amp; Notice</h2>
      <ul>
        <li>Client may cancel any time after the initial 6 month term</li>
        <li>Requires one month's written notice in accordance with Clause 22</li>
        <li>Payments and services continue during the notice period</li>
        <li>The Captions Add-On may be cancelled with one month's written notice at any time after its first month, without affecting the Package</li>
        <li>No cancellations, pauses, or payment modifications allowed within the initial term unless approved by Consultant</li>
        <li>No refunds for change of mind, non-participation or delayed use of services, subject to Clause 20</li>
      </ul>

      <h3>4.1 End of Agreement</h3>
      <p>When this Agreement ends for any reason:</p>
      <ul>
        <li>Client access to the client portal and support channels ends at the close of the final paid period</li>
        <li>Client keeps its licence (Clause 9) to use deliverables that were delivered and paid for</li>
        <li>Consultant will keep Client information for 12 months after the Agreement ends, then delete it, unless the law requires longer retention (for example, tax and financial records)</li>
        <li>Client may request earlier deletion of its information in writing, subject to any legal retention requirements</li>
      </ul>

      <h2>5. Pause Policy</h2>
      <ul>
        <li>Client may request one pause of up to 30 consecutive days per calendar year</li>
        <li>Pause requests must be provided in writing with 7 days' notice</li>
        <li>Minimum term will be extended by the length of any pause period</li>
        <li>Additional pauses may be approved at Consultant discretion only</li>
      </ul>

      <h3>5.1 Consultant Reduced-Service Break</h3>
      <ul>
        <li>Consultant may take a Reduced-Service Break of up to 30 days per calendar year for holidays, including over the Christmas and New Year period</li>
        <li>Consultant will give Client at least 14 days' written notice of the break dates</li>
        <li>During the break, weekly strategy calls are replaced by Loom video updates, and message support continues with responses within 48 hours on business days</li>
        <li>Monthly plans and reports due during the break will be delivered before it begins or by the Consultant's team as scheduled</li>
        <li>Fees for the period of the break are reduced by 25%</li>
        <li>A Reduced-Service Break does not extend the minimum term</li>
      </ul>

      <h2>6. Client Responsibilities</h2>
      <p>Client agrees to:</p>
      <ul>
        <li>Complete the onboarding form and provide requested account and analytics access promptly</li>
        <li>Submit check-ins and required updates on time</li>
        <li>Attend scheduled calls prepared and prompt</li>
        <li>Complete agreed actions</li>
        <li>Review plans and provide any feedback within 5 business days of delivery</li>
        <li>Create and post their own social media content, unless otherwise agreed in writing</li>
        <li>Maintain respectful and timely communication</li>
        <li>Inform Consultant when challenges arise</li>
        <li>Comply with all applicable laws and business regulations</li>
      </ul>

      <h3>6.1 Calls, Rescheduling &amp; Missed Calls</h3>
      <ul>
        <li>Weekly calls are held in a fixed slot on the Consultant's designated Consulting Partnership call days (Monday or Tuesday)</li>
        <li>Minimum 24 hours' notice required to reschedule a call</li>
        <li>If Client is late, the call ends at its scheduled finish time</li>
        <li>If Client is absent without notice, the call is forfeited</li>
        <li>Missed or forfeited calls do not carry over</li>
      </ul>

      <h2>7. Communication &amp; Availability</h2>
      <ul>
        <li>Channels: email, WhatsApp or the client portal only</li>
        <li>Hours: Monday to Friday, business hours (AEST)</li>
        <li>Response within 24 hours on business days</li>
        <li>Messages outside these channels or hours may be addressed next business day</li>
        <li>No expectation of real-time communication</li>
      </ul>

      <h2>8. Results &amp; Compliance Disclaimer</h2>
      <p>Consultant does not guarantee specific results such as revenue, followers, engagement, or sales. Client is solely responsible for business decisions, content published, compliance, and outcomes. Consultant does not provide legal, financial, mental health, or regulated professional advice.</p>

      <h2>9. Intellectual Property</h2>
      <p>All frameworks, strategies, templates and materials remain exclusive IP of the Consultant. Client is granted a non-transferable licence to use deliverables for their own business only. Client must not copy, share, resell or reproduce Consultant IP without written consent.</p>

      <h2>10. Confidentiality</h2>
      <p>Both Parties agree to protect all confidential and commercially sensitive information. This obligation extends to the Consultant's team members and contractors.</p>

      <h2>11. Non-Solicitation</h2>
      <p>Client must not solicit, employ, or attempt to engage Consultant's contractors, staff, or support personnel during the Agreement and for 12 months after termination.</p>

      <h2>12. Non-Disparagement</h2>
      <p>Client agrees not to make or publish negative, harmful, misleading or defamatory remarks about the Consultant either during or after this Agreement. Feedback must be directed privately via email or WhatsApp.</p>

      <h2>13. Call Recording &amp; Use of Results</h2>
      <p>Consultant may record sessions for internal review, support and team training. Client consents to Consultant displaying client wins, progress and testimonials for marketing where:</p>
      <ul>
        <li>Personal or commercial details can be anonymised if requested</li>
        <li>The Consultant will not disclose confidential financial information without consent</li>
      </ul>

      <h2>14. Payment Disputes</h2>
      <p>If a payment dispute or chargeback is raised, Client access to services will be suspended until resolved. All fees remain payable for the minimum commitment period.</p>

      <h2>15. Data &amp; Privacy</h2>
      <p>Consultant complies with Australian privacy and data security requirements and handles personal information in accordance with the <a href="/privacy">Pivot Co Privacy Policy</a>, which forms part of this Agreement. Client agrees to provide accurate information and maintain secure communication practices. Any account access provided by the Client is used only to deliver the Services.</p>

      <h3>15.1 Use of AI and Software Tools</h3>
      <ul>
        <li>Consultant uses artificial intelligence tools, including Claude by Anthropic, along with call recording, note-taking and business software, to help prepare plans, reports, session notes and other deliverables</li>
        <li>Client information is entered into these tools only as needed to deliver the Services, and the confidentiality obligations in Clause 10 continue to apply</li>
        <li>All AI-assisted deliverables are reviewed by the Consultant or the Consultant's team before they are provided to the Client</li>
      </ul>

      <h2>16. Termination for Cause</h2>
      <p>Consultant may terminate immediately if Client:</p>
      <ul>
        <li>Breaches terms of this Agreement</li>
        <li>Engages in abusive, unethical or illegal behaviour</li>
        <li>Misuses confidential information or IP</li>
      </ul>
      <p>Outstanding fees remain payable.</p>

      <h3>16.1 Termination by Consultant Without Cause</h3>
      <p>Consultant may end this Agreement for any reason by giving the Client at least 30 days' written notice. Fees remain payable for services delivered up to the end date, and any fees paid in advance for services after the end date will be refunded on a pro rata basis.</p>

      <h2>17. Limitation of Liability</h2>
      <p>Consultant's liability is limited to fees paid in the 30 days before a claim. Consultant is not liable for indirect or consequential damages.</p>

      <h2>18. Governing Law</h2>
      <p>This Agreement is governed by the laws of Australia. The Parties submit to exclusive jurisdiction of the Australian courts.</p>

      <h2>19. Dispute Resolution</h2>
      <ul>
        <li>If a dispute arises, the Party raising it must notify the other Party in writing, setting out the issue</li>
        <li>The Parties will attempt to resolve the dispute in good faith within 14 days of that notice</li>
        <li>If the dispute is not resolved within that time, either Party may refer it to mediation before starting court proceedings, except where urgent relief is required</li>
      </ul>

      <h2>20. Australian Consumer Law</h2>
      <p>Nothing in this Agreement excludes, restricts or modifies any right or remedy, or any guarantee, that the Client may have under the Australian Consumer Law or any other law that cannot lawfully be excluded, restricted or modified.</p>

      <h2>21. Force Majeure</h2>
      <p>Neither Party is liable for any delay or failure to perform its obligations (other than payment obligations) caused by events beyond its reasonable control, including illness, natural disasters, internet or platform outages, or government restrictions. The affected Party must notify the other Party as soon as practicable and resume performance as soon as possible.</p>

      <h2>22. Notices</h2>
      <ul>
        <li>Notices from the Client must be sent by email to <a href="mailto:jess@pivotco.com.au">jess@pivotco.com.au</a></li>
        <li>Notices from the Consultant will be sent to the email address the Client provided at sign up, or as later updated in writing</li>
        <li>A notice sent by email is taken to be received on the next business day after it is sent</li>
      </ul>

      <h2>23. Assignment</h2>
      <p>Consultant may assign or transfer this Agreement, including to a related business entity or a purchaser of the business, by giving written notice to the Client. Client may not assign or transfer this Agreement without the Consultant's prior written consent.</p>

      <h2>24. Severability</h2>
      <p>If any part of this Agreement is found to be invalid or unenforceable, that part will be limited or removed to the minimum extent necessary, and the rest of this Agreement will continue in full effect.</p>

      <div className="mt-12 pt-8 border-t border-[#EDEBE6]">
        <p className="text-sm text-[#7a7268]">By accepting these terms, the Parties acknowledge agreement to this document.</p>
      </div>
    </article>
  );
}
