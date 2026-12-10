export class Invoice {
  declare fkRequestId: string;
  declare serviceType: number;
  declare invoiceNumber: number;

  declare isPaid: boolean;

  declare amount: number;
  declare amountDue: number;

  declare paymentDate: string | null;
  declare dueDate: string;
  declare expiryDate: string;

  declare fkBankId: number;

  declare note: string | null;
  declare invoiceAccount: string;

  constructor() {
    this.fkRequestId = '';
    this.serviceType = 0;
    this.invoiceNumber = 0;

    this.isPaid = false;

    this.amount = 0;
    this.amountDue = 0;

    this.paymentDate = null;
    this.dueDate = new Date().toISOString();
    this.expiryDate = new Date().toISOString();

    this.fkBankId = 0;

    this.note = null;
    this.invoiceAccount = '';
  }
}
