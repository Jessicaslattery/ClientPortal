import { redirect } from "next/navigation";

// The calendar now lives inside Social Plan.
export default function ContentCalendarPage() {
  redirect("/social-plan");
}
