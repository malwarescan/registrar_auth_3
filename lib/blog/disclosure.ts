import { FACTS } from "./facts";

const D = FACTS.disclosure;
export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;
export type Weekday = (typeof WEEKDAYS)[number];

/**
 * Calendar days from receipt to the last allowed acknowledgement day under Registration Data Policy 10.5:
 * the second business day after the day of receipt (Monday to Friday; public holidays ignored).
 */
export function ackLatestDay(received: Weekday): number {
  let day = 0;
  let businessDays = 0;
  let index = WEEKDAYS.indexOf(received);
  while (businessDays < D.ackBusinessDays.value) {
    day += 1;
    index = (index + 1) % 7;
    if (index < 5) businessDays += 1;
  }
  return day;
}

/** Calendar days from receipt to the latest answer: acknowledgement on its last allowed day, then 30 calendar days. */
export function answerLatestDay(received: Weekday): number {
  return ackLatestDay(received) + D.responseCalendarDays.value;
}
