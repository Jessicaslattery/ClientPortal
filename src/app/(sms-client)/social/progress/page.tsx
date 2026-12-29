import { redirect } from "next/navigation";

// My Progress now lives at the top of the Goals page.
export default function ProgressPage() {
  redirect("/social/goals");
}
