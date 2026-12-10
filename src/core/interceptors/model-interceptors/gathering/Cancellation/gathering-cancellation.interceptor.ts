import { GatheringCancellation } from '@shared/models/features/gathering/Cancellation/gatheringCancellation';


export class gatheringCancellationInterceptor {
  send(model: GatheringCancellation): any {
    return model;

  }

  receive(data: any): GatheringCancellation {
    const m = new GatheringCancellation();
    // لو محتاج تقرأ الرد من الـ backend، كمّله هنا
    return m;
  }
}