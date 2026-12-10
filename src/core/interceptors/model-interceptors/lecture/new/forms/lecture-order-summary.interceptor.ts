import { LectureOrderSummary } from '@shared/models/features/Lecture/forms';
import { OrderSummary } from '@shared/models/features/workshop/forms/order-summary';
import { ModelInterceptorContract } from 'cast-response';

export class LectureOrderSummaryInterceptor implements ModelInterceptorContract<LectureOrderSummary> {
  send(model: any): any {
    return model;
  }

  receive(model: any): LectureOrderSummary {
    const orderSummary = new LectureOrderSummary();
    Object.assign(orderSummary, model);
    return orderSummary;
  }
}
