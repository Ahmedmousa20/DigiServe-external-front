import { OrderSummary } from '@shared/models/features/internship/forms/order-summary';
import { ModelInterceptorContract } from 'cast-response';

export class orderSummaryInterceptor implements ModelInterceptorContract<OrderSummary> {
  send(model: any): any {
    return model;
  }

  receive(model: any): OrderSummary {
    const orderSummary = new OrderSummary();
    Object.assign(orderSummary, model);
    return orderSummary;
  }
}
