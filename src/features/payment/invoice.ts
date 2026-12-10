import { Validators } from '@angular/forms';
import { InterceptModel } from 'cast-response';
import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { CustomValidators } from '@shared/validators/custom-validators';
import { InvoiceInterceptor } from '@core/interceptors/payment/payment-interceptor';
import { InvoiceService } from '@core/services/payment/payment.service';


const { send, receive } = new InvoiceInterceptor();

@InterceptModel({ send, receive })
export class Invoice extends BaseCrudModel<Invoice, InvoiceService> {
  override $$__service_name__$$: string = 'InvoiceService';

  declare fkRequestId: string;
  declare serviceType: number;
  declare invoiceNumber: number;
  declare isPaid: boolean;
  declare amount: number;
  declare amountDue: number;
  declare paymentDate?: string | null;
  declare dueDate: string;
  declare expiryDate: string;
  declare fkBankId: number;
  declare note?: string | null;
  declare invoiceAccount: string;

  declare id: number;
  declare creationDate: string;
  declare creationUserId: number;
  declare lastUpdateDate?: string | null;
  declare lastUpdateUserId?: number | null;

  constructor() {
    super();
  }

  buildForm() {
    const {
      fkRequestId,
      serviceType,
      invoiceNumber,
      isPaid,
      amount,
      amountDue,
      paymentDate,
      dueDate,
      expiryDate,
      fkBankId,
      note,
      invoiceAccount,
    } = this;

    return {
      fkRequestId: [fkRequestId, [Validators.required, Validators.maxLength(64)]],
      serviceType: [serviceType, [Validators.required, Validators.min(0)]],
      invoiceNumber: [invoiceNumber, [Validators.required, Validators.min(1)]],
      isPaid: [isPaid ?? false],
      amount: [amount, [Validators.required, Validators.min(0), Validators.max(999999999999.99)]],
      amountDue: [
        amountDue,
        [Validators.required, Validators.min(0), Validators.max(999999999999.99)],
      ],
      paymentDate: [paymentDate],
      dueDate: [dueDate, [Validators.required]],
      expiryDate: [expiryDate, [Validators.required]],
      fkBankId: [fkBankId, [Validators.required, Validators.min(1)]],
      note: [note, [Validators.maxLength(1000)]],
    };
  }
}
