"use server";

import { requireAuth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { importClients } from "@/lib/seeds/importClients";
import { importEmilyJanuary } from "@/lib/seeds/importEmilyJan";

export async function runMondayImportAction(): Promise<{ message: string }> {
  await requireAuth(["founder"]);
  try {
    const r = await importClients();
    const emily = await importEmilyJanuary();
    revalidatePath("/clients");
    const lines = [
      r.created.length ? `Added: ${r.created.join(", ")}.` : "No new clients to add.",
      r.skipped.length ? `Already in the portal: ${r.skipped.join(", ")}.` : "",
      emily,
    ];
    return { message: lines.filter(Boolean).join(" ") };
  } catch (e) {
    return { message: `Import failed: ${e instanceof Error ? e.message : String(e)}` };
  }
}
