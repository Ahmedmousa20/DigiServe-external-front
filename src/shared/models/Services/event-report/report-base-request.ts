export class ReportBaseRequest {
  applicationNumber?: string; // رقم الطلب
  requestNumber?: string; // رقم الطلب

  nameAr?: string; // الاسم باللغة العربية
  nameEn?: string; // الاسم باللغة الإنجليزية

  organizerNameAr?: string; // اسم الجهة المنظمة
  organizerNameEn?: string; // اسم الجهة المنظمة
  managerNameAr?: string; // اسم المدير
  managerNameEn?: string; // اسم المدير
  mobileNumber?: string; // رقم الجوال

  cityAr?: string; // المدينة باللغة العربية
  cityEn?: string; // المدينة باللغة الإنجليزية

  regionAr?: string; // المنطقة باللغة العربية
  regionEn?: string; // المنطقة باللغة الإنجليزية

  eventTypeNameAr?: string; // نوع الفعالية باللغة العربية
  eventTypeNameEn?: string; // نوع الفعالية باللغة الإنجليزية

  sectionAr?: string; // القسم
  sectionEn?: string; // القسم
  groupAr?: string; // المجموعة
  groupEn?: string; // المجموعة
  categoryAr?: string; // الفئة
  categoryEn?: string; // الفئة

  issueDateGregorian?: string; // تاريخ البداية
  dueDateGregorian?: string; // تاريخ النهاية

  eventLocationAr?: string; // موقع الفعالية
  eventLocationEn?: string; // موقع الفعالية

  eventLocationAreaInSquareMeters?: number; // مساحة موقع الفعالية بالمتر المربع
  rentedAreaInSquareMeters?: number; // مقدار المساحة المستأجرة بالمتر المربع
}
