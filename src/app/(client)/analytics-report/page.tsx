import { redirect } from "next/navigation";

// The monthly report now sits on the Analytics page.
export default function AnalyticsReportPage() {
  redirect("/ig-analytics");
}
