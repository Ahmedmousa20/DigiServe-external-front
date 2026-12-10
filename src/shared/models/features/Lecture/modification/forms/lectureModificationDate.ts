import { LectureModificationDateInterceptor } from '@core/interceptors/model-interceptors/lecture/modification/forms/lectureModificationDate.interceptor';
import { InterceptModel } from 'cast-response';

const { send, receive } = new LectureModificationDateInterceptor();

@InterceptModel({ send, receive })
export class

LectureModificationDate {
  // --- Date props (Gregorian/Hijri + times) ---
  declare lectureDateHijri?: Date | null;
  declare lectureDate?: string | null;  // للعرض فقط
  declare issueAppointment?: string | Date | null; // HH:mm أو Date
  declare dueAppointment?: string | Date | null;
  declare lectureId?: string | null;    // للعرض فقط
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
      lectureDate,
      lectureDateHijri,
      issueAppointment,
      dueAppointment,
      isDatePached


    } = this;

    return {


        lectureDate: [this.toDate(lectureDate), []],
        issueAppointment:   [this.toTimeDate(issueAppointment), []],
        dueAppointment:     [this.toTimeDate(dueAppointment), []],
        lectureDateHijri:     [lectureDateHijri ?? null, []],
        isDatePached:       [isDatePached ?? null, []],



    };
  }
}
