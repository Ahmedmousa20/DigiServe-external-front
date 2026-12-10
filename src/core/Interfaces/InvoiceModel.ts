export interface InvoiceModel {
  id: number;
  fkRequestId: number;
  serviceType?: string | null;
  invoiceNumber?: string | number | null;
  isPaid: boolean;
  amount: number;
  amountDue: number;
  paymentDate?: string | null;   // ISO string
  dueDate?: string | null;       // ISO string
  expiryDate?: string | null;    // ISO string
  fkBankId?: number | null;
  note?: string | null;
  invoiceAccount?: string | null;
}

