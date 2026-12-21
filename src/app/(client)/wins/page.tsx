import { redirect } from "next/navigation";

// Wins now live inside Goals.
export default function WinsPage() {
  redirect("/goals");
}
