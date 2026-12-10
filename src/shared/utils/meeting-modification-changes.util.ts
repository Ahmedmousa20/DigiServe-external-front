import { FormGroup } from '@angular/forms';
import { isSameDay, isSameTime } from './modification-change-compare.util';

interface MeetingSchedule {
  issueDateGregorian?: unknown;
  dueDateGregorian?: unknown;
  lectureDate?: unknown;
  issueAppointment?: unknown;
  dueAppointment?: unknown;
}

/** Compare only editable schedule fields; lectures have a single date. */
export function isMeetingScheduleChanged(
  form: FormGroup,
  original: MeetingSchedule | null | undefined
): boolean {
  if (!original) return true;

  const dates = ['issueDateGregorian', 'dueDateGregorian', 'lectureDate'] as const;
  const times = ['issueAppointment', 'dueAppointment'] as const;
  return (
    dates.some((key) => !!form.get(key) && !isSameDay(form.get(key)?.value, original[key])) ||
    times.some((key) => !!form.get(key) && !isSameTime(form.get(key)?.value, original[key]))
  );
}
