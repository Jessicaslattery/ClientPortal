// Plain-English labels for every answer on the weekly check-ins, in the order clients see them.
const CONSULTING: [string, string][] = [
  ["revenue", "Total revenue last week ($)"],
  ["leads", "New enquiries or leads"],
  ["callsBooked", "Sales calls booked"],
  ["callsConverted", "Sales calls that converted"],
  ["currentClients", "Current active clients"],
  ["newClientsDetail", "New clients signed, and the value of each"],
  ["cancellationsDetail", "Cancellations or pauses, and the reason"],
  ["contentPieces", "Feed posts published this week"],
  ["storyDays", "Days posted Stories (0-7)"],
  ["dmsFromSocial", "DMs or enquiries from social"],
  ["followerChange", "Follower change this week"],
  ["bestPost", "Best performing post"],
  ["deliveryHours", "Hours on client delivery"],
  ["adminHours", "Hours on admin, content and sales"],
  ["energyScore", "Energy score (1-10)"],
  ["biggestWin", "Biggest win last week"],
  ["biggestBlock", "Biggest block or friction point"],
  ["tasksCompleted", "Tasks from last week's call finished"],
  ["tasksNotDoneReason", "What got in the way"],
  ["mainCallTopic", "Main thing to cover on the call"],
  ["upcomingHighlights", "Anything coming up this week"],
];

const SOCIAL: [string, string][] = [
  ["postsFromPlan", "Feed posts from the plan posted"],
  ["storyDays", "Days posted Stories (0-7)"],
  ["skippedOrChanged", "Skipped or changed from the plan, and why"],
  ["bestPost", "Post or Story that did best"],
  ["hardPost", "Post or Story that flopped or felt hard"],
  ["followerChange", "Follower change"],
  ["dmsFromSocial", "DMs or enquiries from social"],
  ["salesCallsFromSocial", "Sales calls or bookings from social"],
  ["clientsFromSocial", "New clients or sales from social"],
  ["nextWeekHighlights", "Happening next week"],
  ["contentWins", "Wins and behind-the-scenes moments for content"],
  ["monthlyCallQuestions", "Questions saved for the monthly call"],
  ["confidenceScore", "Confidence score (1-10)"],
];

export function labelCheckInAnswers(type: string, json: string): { label: string; value: string }[] {
  let data: Record<string, unknown> = {};
  try {
    data = JSON.parse(json);
  } catch {
    return [];
  }
  const map = type === "social_check_in" ? SOCIAL : CONSULTING;
  const out: { label: string; value: string }[] = [];
  for (const [key, label] of map) {
    const v = data[key];
    if (v === undefined || v === null || v === "") continue;
    out.push({ label, value: key === "revenue" ? `$${Number(v).toLocaleString()}` : String(v) });
  }
  return out;
}
