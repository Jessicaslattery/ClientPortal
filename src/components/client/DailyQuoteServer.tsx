import { DailyQuote } from "@/components/client/DailyQuote";
import { quoteForDate } from "@/lib/dailyQuotes";

// Brisbane is UTC+10 all year, so the quote changes at local midnight.
export function DailyQuoteServer() {
  const local = new Date(Date.now() + 10 * 3600_000);
  return <DailyQuote quote={quoteForDate(local)} dateKey={local.toISOString().slice(0, 10)} />;
}
