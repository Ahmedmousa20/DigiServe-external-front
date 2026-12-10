import { InternshipCancellation } from '@shared/models/features/internship/Cancellation/internshipCancellation';


export class InternshipCancellationInterceptor {
  send(model: InternshipCancellation): any {


  }

  receive(data: any): InternshipCancellation {
    const m = new InternshipCancellation();
    // لو محتاج تقرأ الرد من الـ backend، كمّله هنا
    return m;
  }
}
