import { redirect } from "next/navigation";

// Staff accounts are switched off for now. The staff code is kept so it can be turned back on later.
export default function StaffPage() {
  redirect("/dashboard");
}
