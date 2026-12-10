import { ModificationDateInterceptor } from '@core/interceptors/model-interceptors/Internship/Modification/forms/ModificationDate.interceptor';
import { InterceptModel } from 'cast-response';

const { send, receive } = new ModificationDateInterceptor();

@InterceptModel({ send, receive })
export class ModificationDate {
  // --- Date props (Gregorian/Hijri + times) ---
  declare issueDateGregorian: Date | null;
  declare dueDateGregorian: Date | null;
  declare issueDateHijri?: string | null;  // للعرض فقط
  declare dueDateHijri?: string | null;    // للعرض فقط
  declare issueAppointment?: string | Date | null; // HH:mm أو Date
  declare dueAppointment?: string | Date | null;
  declare internshipId?: string | null;    // للعرض فقط
  declare isDatePached?: boolean | null;


  // Helpers محلية لتحويل سلاسل إلى Date عند البناء (لو محتاج):
  private toDate = (v?: string | Date | null) => (typeof v === 'string' ? new Date(v) : v ?? null);
  private toTimeDate = (t?: string | Date | null) => {
    if (!t) return null;
    if (t instanceof Date) return t;
    // يقبل "08:30" أو "08:30:00"
    const normalized = t.length <= 5 ? `${t}:00` : t;
    return new Date(`1970-01-01T${normalized}`);
  };

  // ✅ ترجع تكوين فورم مُقسّم لاستخدامه مباشرة في fb.group(...)
  buildForm() {
    const {
      // dates
      issueDateGregorian,
      dueDateGregorian,
      issueDateHijri,
      dueDateHijri,
      issueAppointment,
      dueAppointment,
      isDatePached


    } = this;

    return {


        issueDateGregorian: [this.toDate(issueDateGregorian), []],
        dueDateGregorian:   [this.toDate(dueDateGregorian), []],
        issueAppointment:   [this.toTimeDate(issueAppointment), []],
        dueAppointment:     [this.toTimeDate(dueAppointment), []],
        issueDateHijri:     [issueDateHijri ?? null, []],
        dueDateHijri:       [dueDateHijri ?? null, []],
        isDatePached:       [isDatePached ?? null, []],



    };
  }
}
