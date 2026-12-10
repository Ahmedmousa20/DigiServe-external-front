import { WorkShopCancellation } from '@shared/models/features/workshop/Cancellation/workshopCancellation';


export class workshopCancellationInterceptor {
  send(model: WorkShopCancellation): any {
    return model;
  }

  receive(data: any): WorkShopCancellation {
    const m = new WorkShopCancellation();
    // لو محتاج تقرأ الرد من الـ backend، كمّله هنا
    return m;
  }
}
