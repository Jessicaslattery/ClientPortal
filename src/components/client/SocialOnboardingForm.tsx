"use client";

import { FormDraft } from "@/components/client/FormDraft";

import { t } from "@/lib/labels";

import { useActionState } from "react";
import { submitSocialOnboarding } from "@/app/(client)/onboarding/actions";

const initial: { error?: string } = {};

function Section({ title, description, children }: { title: string; description?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-[#EDEBE6] bg-[#FFFFFF] p-6 sm:p-8 space-y-8">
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
  defaultValue,
}: {
  label: string;
  name: string;
  placeholder?: string;
  rows?: number;
  required?: boolean;
  hint?: string;
  defaultValue?: string;
}) {
  return (
    <div className="space-y-3">
      <label className="block text-sm text-[#1A1917] leading-6">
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
          className="w-full bg-[#FFFFFF] border border-[#EDEBE6] rounded-2xl px-5 py-4 text-sm text-[#1A1917] placeholder:text-[#b0a89e] focus:outline-none focus:border-[#C8B89A]/40 resize-y"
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
  return (
    <div className="space-y-2">
      <p className="text-xs text-[#1A1917] leading-5">
        {t(label)}
        {required && <span className="text-[#9B2335] ml-1">*</span>}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => (
          <label key={opt} className="flex items-center gap-2 cursor-pointer">
            <input type="radio" name={name} value={opt} className="accent-[#C8B89A]" />
            <span className="text-xs text-[#1A1917]">{opt}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export function SocialOnboardingForm() {
  const [state, action, pending] = useActionState(submitSocialOnboarding, initial);

  return (
    <form action={action} className="space-y-6">
      <FormDraft name="social-onboarding" />

      {/* Q1: Contact Details */}
      <Section title="Contact details" description="This is your admin profile. It feeds the client dashboard and call scheduling.">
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

      {/* Q1: Team */}
      <Section title="Team and decision making">
        <Field
          label="Is anyone else involved in decisions about your business or marketing?"
          name="teamDecisionMakers"
          placeholder="Name, role and email for each person"
          hint="optional"
        />
      </Section>

      {/* Q1: Working style */}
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

      {/* Q2: Business at a glance */}
      <Section title="Your business at a glance" description="Feeds market research and content pillars.">
        <Field
          label="Describe what your business does in one or two sentences, as you'd say it to a stranger"
          name="businessDescription"
          placeholder="What do you do, who for, and how?"
          rows={3}
          required
        />
        <Field label="How long have you been in business?" name="yearsInBusiness" rows={1} placeholder="e.g. 3 years" />
        <Field label="What industry and niche are you in?" name="industryNiche" rows={1} required />
        <RadioField
          label="Where are your clients located?"
          name="clientLocation"
          options={["Local", "National", "International", "Mix"]}
        />
        <RadioField
          label="Is your business online, in person, or both?"
          name="businessMode"
          options={["Online", "In person", "Both"]}
        />
        <Field label="What makes you different from others who do what you do?" name="differentiation" rows={3} required placeholder="Your real point of difference" />
        <Field label="Why did you start this business? What's the story behind it?" name="founderStory" rows={3} />
      </Section>

      {/* Q2: Offers and sales */}
      <Section title="Offers and sales" description="Feeds content pillars, post schedule, and story outlines.">
        <Field
          label="List every offer you sell, with the price and format"
          name="offers"
          rows={4}
          required
          placeholder="e.g. 12-week coaching, $250/week, online&#10;Day retreat, $450, in person&#10;Monthly membership, $97/month"
        />
        <Field label="Which offer do you most want social media to sell?" name="primaryOffer" rows={1} required />
        <Field label="What does a client get as a result of working with you? Be as specific as you can." name="clientResult" rows={3} required />
        <RadioField
          label="How do people currently buy from you?"
          name="salesProcess"
          options={["DM", "Booking link", "Sales call", "Website checkout", "Walk-in", "Mix"]}
        />
        <Field label="Roughly what percentage of your new clients come from social media?" name="socialMediaSalesPercent" rows={1} placeholder="e.g. About 60%" />
        <Field label="Do you have a free resource, lead magnet or waitlist? Link it." name="leadMagnet" rows={1} hint="optional" />
        <Field label="What's your link in bio right now?" name="linkInBio" rows={1} placeholder="https://" hint="optional" />
        <Field
          label="Do you have any launches, promotions, events or price changes planned in the next 6 months?"
          name="upcomingLaunches"
          rows={3}
          placeholder="Include dates where you have them"
          hint="optional"
        />
      </Section>

      {/* Q2: Ideal client */}
      <Section title="Your ideal client" description="Feeds market research, content pillars, hooks and captions.">
        <Field label="Describe your ideal client: age range, gender, location, job or life stage" name="idealClientProfile" rows={2} required />
        <Field label="What problem are they trying to solve when they find you?" name="idealClientProblem" rows={2} required />
        <Field label="What have they already tried that didn't work?" name="idealClientTriedBefore" rows={2} />
        <Field label="What do they want their life or business to look like after working with you?" name="idealClientDesiredOutcome" rows={2} required />
        <Field label="What are the top 3 objections or hesitations they have before buying?" name="buyerObjections" rows={3} required />
        <Field label="What questions do people ask you most often? (DMs, sales calls, comments)" name="commonQuestions" rows={3} />
        <Field
          label="What words or phrases do your clients use to describe their problem? Quote them if you can."
          name="clientLanguage"
          rows={3}
          placeholder="Exact words they use, in their voice"
        />
        <Field label="Where else do they spend time online?" name="audienceOnlinePlaces" placeholder="Accounts they follow, podcasts, groups…" />
        <Field label="Who is NOT a good fit for your business?" name="notIdealClient" />
      </Section>

      {/* Q2: Results and social proof */}
      <Section title="Results and social proof" description="Feeds content pillars, story outlines, and social proof content.">
        <Field
          label="Share your best 3–5 client results or testimonials"
          name="clientResults"
          rows={5}
          required
          placeholder="Screenshots, before and afters, reviews, exact words they used…"
        />
        <RadioField
          label="Do you have permission to share client results publicly?"
          name="resultsPermission"
          options={["Yes, all results", "Some, I'll flag which", "Need to check"]}
        />
        <Field label="Any clients who must stay anonymous?" name="anonymousClients" hint="optional" />
        <Field label="Where do you keep reviews?" name="reviewLocations" placeholder="Google, Facebook, saved DMs…" />
        <Field label="Any awards, qualifications, media features or milestones worth mentioning?" name="credentialsAndAwards" hint="optional" />
      </Section>

      {/* Q2: Current social media */}
      <Section title="Current social media" description="Feeds the social media audit and analytics reports.">
        <Field
          label="List every account you have and its handle"
          name="allSocialAccounts"
          rows={4}
          required
          placeholder="Instagram: @handle&#10;TikTok: @handle&#10;Facebook: Page name&#10;LinkedIn: URL"
        />
        <Field label="Which platform is your main focus, and which would you like to grow?" name="platformFocus" required />
        <Field label="Roughly how often do you post now?" name="currentPostingFrequency" rows={1} placeholder="e.g. 3 feed posts/week, rarely stories" required />
        <RadioField
          label="Who creates and posts your content now?"
          name="contentCreator"
          options={["Me", "Team member", "Previous agency", "Mix"]}
        />
        <Field label="Which posts or videos have performed best for you? Link 3 if you can." name="bestPerformingPosts" placeholder="Links or descriptions of your best content" />
        <Field label="Which content do you enjoy making most? Which do you dislike?" name="contentPreferences" />
        <Field label="What's your biggest frustration with social media right now?" name="socialFrustration" rows={2} required />
        <Field label="Have you ever run paid ads? If so, on what platform and with what results?" name="paidAdsHistory" hint="optional" />
        <Field label="Have you worked with a social media manager or agency before? What worked and what didn't?" name="previousSmmExperience" hint="optional" />
        <RadioField
          label="Have you ever bought followers or likes, or used engagement pods?"
          name="boughtEngagement"
          options={["No", "Yes, I'll explain", "Not sure"]}
        />
        <Field label="If yes, please explain" name="boughtEngagementDetail" hint="optional" />
      </Section>

      {/* Q2: Goals */}
      <Section title="Goals" description="Feeds strategy and analytics reports.">
        <Field
          label="What's the number one thing you want social media to do for your business in the next 6 months?"
          name="primarySocialGoal"
          rows={2}
          required
          placeholder="e.g. more enquiries, sales, brand awareness, community, authority"
        />
        <Field
          label="What would success look like at 3 months and at 6 months? Give numbers if you have them."
          name="successMilestones"
          rows={3}
          required
          placeholder="e.g. 500 new followers, 5 enquiries/week, 2 new clients/month…"
        />
        <Field
          label="How many new clients or sales per month would make this a win for you?"
          name="monthlyClientGoal"
          rows={1}
          required
        />
      </Section>

      {/* Q2: Brand and voice */}
      <Section title="Brand and voice" description="Feeds content pillars, captions, and story outlines.">
        <Field label="Describe your brand personality in 3–5 words" name="brandPersonality" rows={1} required placeholder="e.g. Warm, direct, real, premium, fun" />
        <Field label="How do you want people to feel after watching your content?" name="contentFeeling" rows={1} required />
        <Field label="Are there words, phrases or slang you always use? Any you never want used?" name="brandLanguage" />
        <Field label="Topics you're happy to talk about on camera" name="onCameraTopics" placeholder="Personal life, family, behind the scenes, opinions…" />
        <Field label="Topics that are off limits" name="offLimitsTopics" hint="optional" />
        <Field label="Do you have brand colours, fonts and a logo?" name="brandAssets" placeholder="If yes, we'll ask for files in the asset checklist" />
        <Field label="Are there any industry rules on what you can say?" name="industryCompliance" hint="optional" placeholder="e.g. health claims, financial advice, AHPRA advertising rules" />
      </Section>

      {/* Q2: Competitors and inspiration */}
      <Section title="Competitors and inspiration" description="Feeds market research and competitor analysis.">
        <Field
          label="List 3–5 competitors and their social handles"
          name="competitors"
          rows={3}
          required
          placeholder="Name: @handle"
        />
        <Field
          label="List 3–5 accounts you admire (in or outside your industry) and what you like about each"
          name="inspiredByAccounts"
          rows={3}
          required
          placeholder="@handle, what you love about them"
        />
        <Field label="Is there any content style or trend you never want to do?" name="neverDoContent" hint="optional" />
      </Section>

      {/* Q2: Content capacity */}
      <Section title="Content capacity" description="Feeds the post schedule and story outlines.">
        <Field label="How much time per week can you realistically spend filming and posting?" name="weeklyContentTime" rows={1} required placeholder="e.g. About 3 hours, mostly Sunday afternoons" />
        <RadioField
          label="Are you comfortable on camera?"
          name="cameraComfort"
          options={["Love it", "Getting there", "Prefer not to"]}
          required
        />
        <Field label="What equipment do you have?" name="equipment" placeholder="Phone, tripod, mic, lighting, ring light…" />
        <Field label="Where can you film?" name="filmingLocations" placeholder="Home, studio, office, clinic, outdoors…" />
        <RadioField
          label="Do you edit your own videos?"
          name="selfEdits"
          options={["Yes, I edit myself", "No, someone else does", "I'd like help with this"]}
        />
        <Field label="Which editing app do you use?" name="editingApp" rows={1} placeholder="CapCut, Edits, Instagram, other…" hint="optional" />
        <Field label="Do you have a bank of existing photos or videos we can plan around? Link it." name="existingContentBank" hint="optional" />
        <RadioField
          label="Your plan will have around 5 feed posts and 5 Stories a week. How realistic does that feel right now?"
          name="postingCapacityRating"
          options={["Very realistic", "Mostly realistic", "A stretch", "I'll need to adjust"]}
          required
        />
        <RadioField
          label="Would you like the captions add-on ($99/week), or will you write your own?"
          name="captionsAddOn"
          options={["I'll write my own captions", "Yes, I'd like the captions add-on"]}
        />
        <RadioField
          label="Do you prefer to batch film on one day, or film as you go during the week?"
          name="filmingStyle"
          options={["Batch on one day", "Film as I go", "Mix of both"]}
        />
        <Field
          label="Which formats are you happy to make?"
          name="happyFormats"
          placeholder="Talking to camera, voiceover with b-roll, text on screen over a clip, carousels, photos…"
        />
      </Section>

      {/* Q2: Stories */}
      <Section title="Your stories" description="Feeds story outlines.">
        <Field label="What does a normal day or week in your business look like? What could you show on Stories?" name="typicalWeekForStories" rows={3} />
        <RadioField
          label="How do you like showing up on Stories?"
          name="storiesStyle"
          options={["Talking to camera", "Voiceover over photos/clips", "Text only", "A mix"]}
        />
        <RadioField
          label="Are you happy to use polls, question boxes and quizzes?"
          name="interactiveStories"
          options={["Yes, love all of them", "Some of them", "Not really"]}
        />
        <Field label="When someone is ready to buy, what do you want them to do?" name="storiesCta" rows={1} placeholder="DM you a keyword, book a call, click a link…" />
        <Field label="Anything else we should know before we start?" name="anythingElse" hint="optional" rows={3} />
      </Section>

      {/* Access checklist */}
      <Section title="Access checklist" description="Tick these off as you complete them. Never share passwords, use partner or team access wherever the platform offers it.">
        {[
          { name: "accessMetaBusiness", label: "Instagram and Facebook: partner access through Meta Business Suite, with permission to view insights" },
          { name: "accessTikTok", label: "TikTok: analytics screenshots from the last 90 days (or Business Center access if you have it)" },
          { name: "accessLinkedIn", label: "LinkedIn: admin access to the company page (if used)" },
          { name: "accessYouTube", label: "YouTube: viewer access in YouTube Studio (if used)" },
          { name: "accessIgInsights", label: "Screenshots of the last 90 days of Instagram insights: accounts reached, engaged, followers, top posts" },
          { name: "accessLogo", label: "Logo files (PNG and SVG if available)" },
          { name: "accessBrandColors", label: "Brand colours (hex codes) and fonts" },
          { name: "accessBrandGuide", label: "Brand guidelines document (if you have one)" },
          { name: "accessPhotoFolder", label: "Folder link of existing photos and videos" },
          { name: "accessTestimonials", label: "Client testimonials and results screenshots" },
        ].map((item) => (
          <label key={item.name} className="flex items-start gap-3 cursor-pointer">
            <input type="checkbox" name={item.name} value="true" className="mt-0.5 accent-[#C8B89A]" />
            <span className="text-xs text-[#1A1917] leading-5">{item.label}</span>
          </label>
        ))}
      </Section>

      {state?.error && <p className="text-sm text-[#9B2335]">{state.error}</p>}

      <button
        type="submit"
        disabled={pending}
        className="w-full py-3.5 text-sm tracking-[0.1em] uppercase text-[#FAFAF8] bg-[#1A1917] rounded-2xl hover:bg-[#2C2520] transition-colors disabled:opacity-40 font-medium"
      >
        {pending ? "Submitting…" : "Submit questionnaire"}
      </button>

      <p className="text-xs text-[#b0a89e] text-center">
        Your answers are private and shared only with Jess. You can update them any time.
      </p>
    </form>
  );
}
