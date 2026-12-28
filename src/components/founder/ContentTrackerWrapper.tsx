"use client";

import { useRouter } from "next/navigation";
import { ContentTrackerBoard } from "./ContentTrackerBoard";

type S = "not_started" | "in_progress" | "done";
export type ClientRow = {
  clientProfileId: string;
  name: string;
  business: string;
  package: string;
  startDate: Date;
  planStatus: S;
  storiesStatus: S;
  analyticsStatus: S;
  strategyCallStatus: S;
  accountAuditStatus: S;
  competitorAuditStatus: S;
  weeklyCallsStatus: S;
  weeklyCall1Status: S;
  weeklyCall2Status: S;
  weeklyCall3Status: S;
  weeklyCall4Status: S;
  roadmap90Status: S;
  healthCheckStatus: S;
  notes: string;
  completedAt: Record<string, string>;
};

export function ContentTrackerWrapper({
  socialRows,
  comboRows,
  consultingRows,
  month,
  prevMonth,
  hasPrevData,
}: {
  socialRows: ClientRow[];
  comboRows: ClientRow[];
  consultingRows: ClientRow[];
  month: string;
  prevMonth: string;
  hasPrevData: boolean;
}) {
  const router = useRouter();

  function handleMonthChange(newMonth: string) {
    router.push(`/content-tracker?month=${newMonth}`);
  }

  return (
    <ContentTrackerBoard
      socialRows={socialRows}
      comboRows={comboRows}
      consultingRows={consultingRows}
      month={month}
      prevMonth={prevMonth}
      hasPrevData={hasPrevData}
      onMonthChange={handleMonthChange}
    />
  );
}
