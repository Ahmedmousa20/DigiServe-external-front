
import { Invoice } from '@features/payment/invoice';
import { ModelInterceptorContract } from 'cast-response';

export class InvoiceInterceptor implements ModelInterceptorContract<Invoice> {
  send(model: Partial<Invoice>): Partial<Invoice> {
    delete (model as any)['languageService'];
    return model;
  }

  receive(model: Invoice): Invoice {
    return model;
  }
}
