// application-status-enum.ts

export enum APPLICATION_STATUS_ENUM {
  PendingRequestSelection = 9,
  AwaitingResponsibleDecision = 10,
  AwaitingManagerDecision = 11,
  AwaitingGeneralManagerDecision = 12,
  ReturnedAfterCompletingRequirements = 13,
  AwaitingModification = 14,
  ReturnedAfterModification = 15,

  Draft = 20, // مسودة
  PendingCompletionOfRequirements = 3, // بانتظار استكمال المتطلبات
  LicenseIssued = 5, // تم إصدار الترخيص
  UnderProcessing = 2, // قيد الدراسة
  RequestClosedPaymentInvoiceExpired = 6, // طلب مغلق لانتهاء فاتورة السداد
  PendingInvoicePayment = 4, // بانتظار سداد الفاتورة
  RequestRejected = 7, // طلب مرفوض
  RequestCancelled = 19, // طلب ملغي
  PendingCivilDefenseRequirements = 8, // بانتظار ارفاق متطلبات الدفاع المدني
  PendingCivilDefenseCorrection = 28, // بانتظار تصحيح طلب الدفاع المدني
  AwaitingForPreviewCivilDefens= 27, // بانتظار المعاينة لطلب الدفاع المدني 
}
