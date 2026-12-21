"use client";

import { t } from "@/lib/labels";

import { createContext, useActionState, useContext } from "react";
import { submitConsultingOnboarding } from "@/app/(client)/onboarding/actions";

const initial: { error?: string } = {};
const AnswersContext = createContext<Record<string, string>>({});

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#EDEBE6] bg-[#FFFFFF] p-6 space-y-5">
      <div>
        <p className="text-[10px] tracking-[0.15em] uppercase text-[#7a7268]">{t(title)}</p>
        {description && <p className="mt-1.5 text-xs text-[#b0a89e] leading-5">{t(description)}</p>}
      </div>
      {children}
    </div>
  );
}

function Field({
  label,
  name,
  placeholder,
  rows = 2,
  required = false,
  hint,
  defaultValue: dv,
}: {
  label: string;
  name: string;
  placeholder?: string;
  rows?: number;
  required?: boolean;
  hint?: string;
  defaultValue?: string;
}) {
  const saved = useContext(AnswersContext);
  const defaultValue = saved[name] ?? dv;
  return (
    <div className="space-y-1.5">
      <label className="text-xs text-[#1A1917] leading-5">
        {t(label)}
        {required && <span className="text-[#9B2335] ml-1">*</span>}
        {hint && <span className="ml-1.5 text-[#b0a89e]">({t(hint)})</span>}
      </label>
      {rows === 1 ? (
        <input
          name={name}
          defaultValue={defaultValue ?? ""}
          placeholder={placeholder ? t(placeholder) : undefined}
          required={required}
          className="w-full bg-[#FFFFFF] border border-[#EDEBE6] rounded-2xl px-4 py-2.5 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/40"
        />
      ) : (
        <textarea
          name={name}
          defaultValue={defaultValue ?? ""}
          placeholder={placeholder ? t(placeholder) : undefined}
          required={required}
          rows={rows}
          className="w-full bg-[#FFFFFF] border border-[#EDEBE6] rounded-2xl px-4 py-3 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/40 resize-y"
        />
      )}
    </div>
  );
}

function RadioField({
  label,
  name,
  options,
  required = false,
}: {
  label: string;
  name: string;
  options: string[];
  required?: boolean;
}) {
  const saved = useContext(AnswersContext);
  return (
    <div className="space-y-2">
      <p className="text-xs text-[#1A1917] leading-5">
        {t(label)}
        {required && <span className="text-[#9B2335] ml-1">*</span>}
      </p>
      <div className="flex flex-wrap gap-3">
        {options.map((opt) => (
          <label key={opt} className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name={name} value={opt} defaultChecked={saved[name] === opt} className="accent-[#C8B89A]" />
            <span className="text-xs text-[#1A1917]">{opt}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function ConsultingOnboardingForm({ part, answers = {}, isLast = false }: { part: string; answers?: Record<string, string>; isLast?: boolean }) {
  const [state, action, pending] = useActionState(submitConsultingOnboarding, initial);

  return (
    <AnswersContext.Provider value={answers}>
    <form action={action} className="space-y-6">
      <input type="hidden" name="part" value={part} />
      {part === "about" && (
        <>
      <Section title="Contact details" description="Your admin profile. Feeds the client dashboard and call scheduling.">
        <Field label="Full name" name="fullName" rows={1} required placeholder="As on your ID" />
        <Field label="Preferred name" name="preferredName" rows={1} placeholder="What should we call you?" />
        <Field label="Business name (trading name)" name="businessName" rows={1} required />
        <Field label="Legal entity name and ABN" name="legalEntityAbn" rows={1} placeholder="If outside Australia, your company registration number" />
        <Field label="Your role in the business" name="role" rows={1} placeholder="e.g. Owner, Co-founder, Director" required />
        <Field label="Mobile number" name="mobile" rows={1} placeholder="Include country code" required />
        <Field label="Timezone and city" name="timezone" rows={1} placeholder="e.g. AEST · Brisbane" required />
        <Field label="Website URL" name="website" rows={1} placeholder="https://" />
        <Field label="Instagram handle" name="instagram" rows={1} placeholder="@yourhandle" />
        <Field label="Business address" name="address" rows={1} hint="optional" />
        <Field label="Postal address" name="postalAddress" rows={1} hint="optional" />
        <Field label="Birthday" name="birthday" rows={1} placeholder="DD/MM/YYYY" hint="optional" />
        <Field label="Favourite coffee or drink order" name="coffeeOrder" rows={1} hint="optional" />
        <Field label="A few things you love outside of work" name="personalInterests" hint="optional" placeholder="Hobbies, books, places, brands…" />
      </Section>
      <Section title="Team and decision making">
        <Field
          label="Is anyone else involved in decisions about your business or marketing?"
          name="teamDecisionMakers"
          placeholder="Name, role and email for each person"
          hint="optional"
        />
      </Section>
      <Section title="Working style">
        <Field label="What hours and days do you usually work?" name="workingHours" rows={1} placeholder="e.g. Mon–Fri 9am–3pm" />
        <Field label="Are there any dates coming up when you'll be unavailable?" name="unavailableDates" placeholder="Holidays, launches, events…" hint="optional" />
        <RadioField
          label="How do you prefer feedback?"
          name="feedbackPreference"
          options={["Straight to the point", "More context and explanation", "Depends on the topic"]}
        />
        <RadioField
          label="How do you like to receive information?"
          name="infoPreference"
          options={["Written summaries", "Voice notes", "Video walkthroughs", "Mix of all"]}
        />
        <Field
          label="What's worked well, or badly, when you've worked with a coach, consultant or agency before?"
          name="previousWorkExperience"
          placeholder="Be honest, it helps us show up the right way"
          rows={3}
          hint="optional"
        />
        <Field label="Anything else you'd like us to know about how you work best?" name="workStyleNotes" hint="optional" />
      </Section>
        </>
      )}
      {part === "social" && (
        <>
      <Section title="Your business at a glance" description="Feeds market research and content pillars.">
        <Field label="Describe what your business does in one or two sentences" name="businessDescription" rows={3} required placeholder="What do you do, who for, and how?" />
        <Field label="How long have you been in business?" name="yearsInBusiness" rows={1} />
        <Field label="What industry and niche are you in?" name="industryNiche" rows={1} required />
        <RadioField label="Where are your clients located?" name="clientLocation" options={["Local", "National", "International", "Mix"]} />
        <RadioField label="Is your business online, in person, or both?" name="businessMode" options={["Online", "In person", "Both"]} />
        <Field label="What makes you different from others who do what you do?" name="differentiation" rows={3} required />
        <Field label="Why did you start this business? What's the story behind it?" name="founderStory" rows={3} />
      </Section>
      <Section title="Offers and sales" description="Feeds content pillars, post schedule, and story outlines.">
        <Field label="List every offer you sell, with the price and format" name="offers" rows={4} required placeholder="e.g. 12-week coaching, $250/week, online&#10;Day retreat, $450, in person" />
        <Field label="Which offer do you most want social media to sell?" name="primaryOffer" rows={1} required />
        <Field label="What does a client get as a result of working with you? Be as specific as you can." name="clientResult" rows={3} required />
        <RadioField label="How do people currently buy from you?" name="salesProcess" options={["DM", "Booking link", "Sales call", "Website checkout", "Walk-in", "Mix"]} />
        <Field label="Roughly what percentage of your new clients come from social media?" name="socialMediaSalesPercent" rows={1} />
        <Field label="Do you have a free resource, lead magnet or waitlist? Link it." name="leadMagnet" rows={1} hint="optional" />
        <Field label="What's your link in bio right now?" name="linkInBio" rows={1} placeholder="https://" hint="optional" />
        <Field label="Do you have any launches, promotions, events or price changes planned in the next 6 months?" name="upcomingLaunches" rows={3} hint="optional" placeholder="Include dates where you have them" />
      </Section>
      <Section title="Ideal client" description="Feeds market research, content pillars, hooks and captions.">
        <Field label="Describe your ideal client: age range, gender, location, job or life stage" name="idealClientProfile" rows={2} required />
        <Field label="What problem are they trying to solve when they find you?" name="idealClientProblem" rows={2} required />
        <Field label="What have they already tried that didn't work?" name="idealClientTriedBefore" rows={2} />
        <Field label="What do they want their life or business to look like after working with you?" name="idealClientDesiredOutcome" rows={2} required />
        <Field label="What are the top 3 objections or hesitations they have before buying?" name="buyerObjections" rows={3} required />
        <Field label="What questions do people ask you most often? (DMs, sales calls, comments)" name="commonQuestions" rows={3} />
        <Field label="What words or phrases do your clients use to describe their problem?" name="clientLanguage" rows={3} placeholder="Exact words they use, in their voice" />
        <Field label="Where else does your audience spend time online?" name="audienceOnlinePlaces" placeholder="Accounts they follow, podcasts, groups…" />
        <Field label="Who is NOT a good fit for your business?" name="notIdealClient" />
      </Section>
      <Section title="Results and social proof" description="Feeds content pillars, story outlines, and social proof content.">
        <Field label="Share your best 3–5 client results or testimonials" name="clientResults" rows={5} required placeholder="Screenshots, before and afters, reviews, exact words they used…" />
        <RadioField label="Do you have permission to share client results publicly?" name="resultsPermission" options={["Yes, all results", "Some, I'll flag which", "Need to check"]} />
        <Field label="Any clients who must stay anonymous?" name="anonymousClients" hint="optional" />
        <Field label="Where do you keep reviews?" name="reviewLocations" placeholder="Google, Facebook, saved DMs…" />
        <Field label="Any awards, qualifications, media features or milestones worth mentioning?" name="credentialsAndAwards" hint="optional" />
      </Section>
      <Section title="Current social media" description="Feeds the social media audit and analytics reports.">
        <Field label="List every account you have and its handle" name="allSocialAccounts" rows={4} required placeholder="Instagram: @handle&#10;TikTok: @handle&#10;Facebook: Page name" />
        <Field label="Which platform is your main focus, and which would you like to grow?" name="platformFocus" required />
        <Field label="Roughly how often do you post now?" name="currentPostingFrequency" rows={1} required />
        <RadioField label="Who creates and posts your content now?" name="contentCreator" options={["Me", "Team member", "Previous agency", "Mix"]} />
        <Field label="Which posts or videos have performed best for you? Link 3 if you can." name="bestPerformingPosts" />
        <Field label="Which content do you enjoy making most? Which do you dislike?" name="contentPreferences" />
        <Field label="What's your biggest frustration with social media right now?" name="socialFrustration" rows={2} required />
        <Field label="Have you ever run paid ads? If so, on what and with what results?" name="paidAdsHistory" hint="optional" />
        <Field label="Have you worked with a social media manager or agency before? What worked and what didn't?" name="previousSmmExperience" hint="optional" />
      </Section>
      <Section title="Social media goals" description="Feeds strategy and analytics reports.">
        <Field label="What's the number one thing you want social media to do for your business in the next 6 months?" name="primarySocialGoal" rows={2} required />
        <Field label="What would success look like at 3 months and at 6 months?" name="successMilestones" rows={3} required placeholder="Give numbers if you have them" />
        <Field label="How many new clients or sales per month would make this a win?" name="monthlyClientGoal" rows={1} required />
      </Section>
      <Section title="Brand and voice" description="Feeds content pillars, captions, and story outlines.">
        <Field label="Describe your brand personality in 3–5 words" name="brandPersonality" rows={1} required />
        <Field label="How do you want people to feel after watching your content?" name="contentFeeling" rows={1} required />
        <Field label="Words, phrases or slang you always use, and any you never want used" name="brandLanguage" />
        <Field label="Topics you're happy to talk about on camera" name="onCameraTopics" placeholder="Personal life, family, behind the scenes, opinions…" />
        <Field label="Topics that are off limits" name="offLimitsTopics" hint="optional" />
        <Field label="Any industry rules on what you can say?" name="industryCompliance" hint="optional" placeholder="e.g. health claims, AHPRA, financial advice" />
      </Section>
      <Section title="Competitors and inspiration" description="Feeds market research and competitor analysis.">
        <Field label="List 3–5 competitors and their social handles" name="competitors" rows={3} required placeholder="Name: @handle" />
        <Field label="List 3–5 accounts you admire and what you like about each" name="inspiredByAccounts" rows={3} required placeholder="@handle, what you love about them" />
        <Field label="Any content style or trend you never want to do?" name="neverDoContent" hint="optional" />
      </Section>
      <Section title="Content capacity" description="Feeds the post schedule and story outlines.">
        <Field label="How much time per week can you realistically spend filming and posting?" name="weeklyContentTime" rows={1} required />
        <RadioField label="Are you comfortable on camera?" name="cameraComfort" options={["Love it", "Getting there", "Prefer not to"]} required />
        <Field label="What equipment do you have?" name="equipment" placeholder="Phone, tripod, mic, lighting…" />
        <Field label="Where can you film?" name="filmingLocations" placeholder="Home, studio, office, outdoors…" />
        <RadioField label="Do you edit your own videos?" name="selfEdits" options={["Yes, I edit myself", "No, someone else does", "I'd like help with this"]} />
        <Field label="Existing photos or videos bank? Link it." name="existingContentBank" hint="optional" />
        <RadioField label="5 feed posts and 5 Stories a week, how realistic is that right now?" name="postingCapacityRating" options={["Very realistic", "Mostly realistic", "A stretch", "I'll need to adjust"]} required />
        <RadioField label="Captions add-on ($99/week), or will you write your own?" name="captionsAddOn" options={["I'll write my own", "Yes, I'd like the captions add-on"]} />
        <RadioField label="Do you prefer to batch film, or film as you go?" name="filmingStyle" options={["Batch on one day", "Film as I go", "Mix"]} />
      </Section>
        </>
      )}
      {part === "vision" && (
        <>
      <Section title="Vision and goals" description="Feeds the 90-day roadmap.">
        <Field label="Where do you want the business to be in 12 months?" name="vision12Months" rows={3} required placeholder="Revenue, clients, team, hours you work" />
        <Field label="What's your single most important goal for our work together?" name="primaryGoal" rows={3} required />
        <Field label="What's your revenue target for the next 90 days?" name="revenueTarget" rows={1} />
        <Field label="How many clients do you want to have in 90 days?" name="clientTarget" rows={1} />
        <Field label="What does success look like by the end of our first 90 days together?" name="success90Days" rows={2} required hint="the numbers or outcomes that would tell you it worked" />
        <Field label="Are there any changes to your offering or pricing you want to make?" name="offeringChanges" rows={3} />
        <Field label="What obstacles do you anticipate?" name="potentialObstacles" rows={3} hint="what might get in the way" />
        <Field label="What would make this partnership a clear win for you at 6 months?" name="win6Months" rows={2} required />
        <Field label="What's your personal goal behind the business?" name="personalGoal" rows={2} placeholder="Time freedom, income, impact, an exit…" />
        <Field label="How many hours a week do you work now, and how many would you like to work?" name="workingHoursGoal" rows={1} />
        <Field label="What's the one thing that, if fixed, would change everything?" name="biggestLever" rows={2} required />
      </Section>
      <Section title="Where you are now" description="Feeds the business audit.">
        <Field label="What's your biggest bottleneck right now?" name="biggestBottleneck" rows={2} required />
        <Field label="What feels messy, manual or stressful every week?" name="messyProcesses" rows={3} />
        <Field label="What have you already tried to fix this? What happened?" name="whatTried" rows={3} placeholder="Courses, hiring, coaches, software, what worked and what didn't" />
        <Field label="What parts of the business only work because you personally do them?" name="founderDependencies" rows={3} />
        <Field label="If you stepped away for 2 weeks, what would break first?" name="firstToBreak" rows={2} />
      </Section>
      <Section title="Numbers" description="Feeds the business audit and Business Health Check scorecard. Ballpark is completely fine.">
        <Field label="Average monthly revenue over the last 6 months" name="avgMonthlyRevenue" rows={1} placeholder="e.g. $12,000/month" required />
        <Field label="Revenue over the last 12 months" name="revenue12Months" rows={1} placeholder="e.g. $130,000" />
        <Field label="Revenue split by offer (roughly, as percentages)" name="revenueSplit" rows={2} placeholder="e.g. 60% coaching, 30% courses, 10% products" />
        <Field label="Monthly business expenses, roughly (team, software, ads)" name="monthlyExpenses" rows={1} />
        <Field label="Do you know your profit margin? If so, what is it?" name="profitMargin" rows={1} hint="optional" />
        <Field label="How many active clients or customers do you have right now?" name="activeClients" rows={1} required />
        <Field label="What's your capacity? (how many clients you can serve at once without burning out)" name="capacity" rows={1} />
        <Field label="Do you track your numbers anywhere?" name="numberTracking" placeholder="Spreadsheet, Xero, Stripe dashboard, CRM…" />
        <Field label="Which numbers do you check every week, if any?" name="weeklyMetrics" hint="optional" />
      </Section>
        </>
      )}
      {part === "acquire" && (
        <>
      <Section title="Acquire: getting new clients" description="Feeds the business audit and 90-day roadmap.">
        <Field label="Where do new clients come from? Rank your top sources." name="leadSources" rows={2} required placeholder="Referrals, Instagram, Google, ads, networking, partnerships…" />
        <Field label="Roughly how many enquiries or leads do you get per month?" name="monthlyEnquiries" rows={1} />
        <Field label="What happens from first enquiry to paid client? Walk us through every step." name="salesJourney" rows={4} required />
        <Field label="Do you do sales calls or consults? How many per month, and how many convert?" name="salesCallStats" rows={1} />
        <Field label="How quickly do you usually reply to a new enquiry?" name="enquiryReplySpeed" rows={1} />
        <Field label="What's your most common reason people don't buy?" name="commonObjection" rows={2} />
        <Field label="Do you follow up with leads who don't buy? How?" name="leadFollowUp" hint="optional" />
        <Field label="Do you have an email list? How many subscribers, and how often do you email?" name="emailList" hint="optional" />
        <Field label="Do you run paid ads? Monthly spend and results?" name="paidAds" hint="optional" />
        <Field label="Do you have referral partners or a referral program?" name="referralProgram" hint="optional" />
      </Section>
        </>
      )}
      {part === "retain" && (
        <>
      <Section title="Retain: keeping clients" description="Feeds the business audit and 90-day roadmap.">
        <Field label="Walk us through what happens after someone pays, from onboarding to their last day." name="clientJourney" rows={4} required />
        <Field label="How do you deliver your service?" name="deliveryMethod" placeholder="Calls, app, in person, group, done for you…" />
        <Field label="On average, how long does a client stay with you?" name="avgClientLength" rows={1} />
        <Field label="What percentage of clients renew, rebook or buy again?" name="renewalRate" rows={1} />
        <Field label="Why do clients usually leave?" name="churnReasons" rows={2} />
        <Field label="How do you collect feedback and testimonials?" name="feedbackProcess" />
        <Field label="What do clients love most about working with you?" name="clientLove" rows={2} required />
        <Field label="What do clients complain about, or what do you get the same questions about?" name="clientComplaints" rows={2} />
        <Field label="Do you have an offer for clients who finish?" name="exitOffer" hint="optional" placeholder="Next program, maintenance, upsell…" />
      </Section>
        </>
      )}
      {part === "scale" && (
        <>
      <Section title="Scale: team, systems and tools" description="Feeds the business audit and 90-day roadmap.">
        <Field label="Who's on your team? List each person, their role, hours, and whether they're employed or contracted." name="teamList" rows={4} placeholder="e.g. Sarah, VA, 10hrs/week, contractor" />
        <Field label="What roles are you planning to hire in the next 12 months?" name="hiringPlan" hint="optional" />
        <Field label="Which tasks would you hand off first if you could?" name="firstToDelegate" rows={2} />
        <Field label="Do you have SOPs or written processes? Where are they kept?" name="sopsStatus" />
        <Field label="List the software and tools you use, and what for." name="toolsAndSoftware" rows={4} placeholder="CRM, booking, email, payments, project management, accounting, AI tools…" />
        <Field label="Which tools do you pay for but barely use?" name="unusedTools" hint="optional" />
        <Field label="Which tasks are you doing manually that you suspect could be automated?" name="automationOpportunities" rows={2} hint="optional" />
        <Field label="How do you and your team communicate and track work?" name="teamCommunication" />
      </Section>
        </>
      )}
      {part === "founder" && (
        <>
      <Section title="You as the founder" description="Feeds the 90-day roadmap and weekly calls.">
        <Field label="What does a typical week look like for you? Break it down roughly by task." name="typicalWeek" rows={4} />
        <Field label="What parts of the business energise you? What drains you?" name="energyDrains" rows={2} />
        <Field label="What's your biggest strength as a business owner?" name="biggestStrength" rows={2} />
        <Field label="Where do you most need support or accountability?" name="supportNeeded" rows={2} required />
        <Field label="Is there anything coming up personally in the next 6 months that might affect your capacity?" name="personalCapacity" hint="optional" />
      </Section>
      <Section title="How you want me to show up" description="Feeds weekly calls and how Jess coaches and supports you.">
        <RadioField
          label="How do you want me to show up for you?"
          name="coachingStyle"
          options={["Tough love and straight talk", "Encouragement and hand-holding", "A mix, depends on the week"]}
          required
        />
        <Field label="When you're off track or haven't done what you said you would, what actually works for you?" name="accountabilityStyle" rows={2} required placeholder="Call it out, ask questions, remind you of your why, give you space…" />
        <RadioField
          label="How do you make big decisions?"
          name="decisionMaking"
          options={["Gut feel", "Numbers and data", "Talking it through", "Sleeping on it", "Mix"]}
        />
        <RadioField
          label="How much risk are you comfortable taking with money, time and your brand?"
          name="riskTolerance"
          options={["Low, I'm cautious", "Medium, calculated risks", "High, I move fast"]}
        />
        <Field label="When I disagree with you, how do you want me to say it?" name="disagreementStyle" rows={2} required />
        <Field label="What does a stressful week look like for you, and what helps you get back on track?" name="stressResponse" rows={2} />
        <Field label="Who else do you go to for advice?" name="advisors" placeholder="Partner, accountant, mentor, other coaches…" hint="optional" />
        <Field label="Does anyone else have a say in big decisions?" name="otherDecisionMakers" hint="optional" />
        <Field label="What are your non-negotiables?" name="nonNegotiables" rows={2} placeholder="Values, family time, hours you'll work, things you'll never do in your business" required />
        <Field label="How much are you willing to reinvest in the business right now?" name="reinvestmentCapacity" rows={1} placeholder="Tools, hires, ads" />
        <RadioField
          label="How do you like to celebrate wins?"
          name="celebrationStyle"
          options={["Public acknowledgment", "Private, just between us", "Big gestures", "Small consistent recognition"]}
        />
        <Field label="If you go quiet on me, what should I do?" name="goingQuietProtocol" rows={1} placeholder="Chase you, check in gently, give you a week…" />
      </Section>
      <Section title="Working together">
        <Field label="What's the first thing you want to tackle together?" name="firstPriority" rows={2} required />
        <Field label="Is there anything you don't want us to change or touch?" name="doNotTouch" hint="optional" />
        <Field label="Anything else we should know before kickoff?" name="anythingElse" rows={3} hint="optional" />
      </Section>
        </>
      )}
      {part === "access" && (
        <>
      <Section title="Access checklist" description="Tick these off as you complete them. Never share passwords, use partner or team access wherever the platform offers it.">
        <p className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e]">Social media</p>
        {[
          { name: "accessMetaBusiness", label: "Instagram and Facebook: partner access through Meta Business Suite, with permission to view insights" },
          { name: "accessTikTok", label: "TikTok: analytics screenshots from the last 90 days (or Business Center access if you have it)" },
          { name: "accessLinkedIn", label: "LinkedIn: admin access to the company page (if used)" },
          { name: "accessIgInsights", label: "Screenshots of the last 90 days of Instagram insights: accounts reached, engaged, followers, top posts" },
          { name: "accessLogo", label: "Logo files (PNG and SVG if available)" },
          { name: "accessBrandColors", label: "Brand colours (hex codes) and fonts" },
          { name: "accessTestimonials", label: "Client testimonials and results screenshots" },
        ].map((item) => (
          <label key={item.name} className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" name={item.name} value="true" defaultChecked={answers[item.name] === "true"} className="mt-0.5 accent-[#C8B89A]" />
            <span className="text-xs text-[#1A1917] leading-5">{item.label}</span>
          </label>
        ))}
        <p className="text-[10px] tracking-[0.1em] uppercase text-[#b0a89e] pt-2">Business tools</p>
        {[
          { name: "accessCrm", label: "Viewer access to the CRM or client management system" },
          { name: "accessEmail", label: "Viewer access to the email marketing platform" },
          { name: "accessAnalytics", label: "Viewer access to website analytics (Google Analytics or similar)" },
          { name: "accessRevenue", label: "Revenue report for the last 12 months (Stripe, Xero or a spreadsheet export)" },
          { name: "accessPricing", label: "Current price list and offer descriptions" },
          { name: "accessSops", label: "Any existing SOPs, onboarding documents or client journey maps" },
          { name: "accessSalesScripts", label: "Current sales call script or enquiry reply templates" },
          { name: "accessOrgChart", label: "Org chart or team list" },
        ].map((item) => (
          <label key={item.name} className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" name={item.name} value="true" defaultChecked={answers[item.name] === "true"} className="mt-0.5 accent-[#C8B89A]" />
            <span className="text-xs text-[#1A1917] leading-5">{item.label}</span>
          </label>
        ))}
      </Section>
        </>
      )}

      {state?.error && <p className="text-sm text-[#9B2335]">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full py-3.5 text-sm tracking-[0.1em] uppercase text-[#FAFAF8] bg-[#1A1917] rounded-2xl hover:bg-[#2C2520] transition-colors disabled:opacity-40 font-medium"
      >
        {pending ? "Saving…" : isLast ? "Save and finish" : "Save this part"}
      </button>

      <p className="text-xs text-[#b0a89e] text-center">
        Your answers are private and shared only with Jess. You can update them any time.
      </p>
    </form>
    </AnswersContext.Provider>
  );
}
