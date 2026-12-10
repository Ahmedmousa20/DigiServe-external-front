export interface WriteSpeakerEventModel {
  id: number;

  /** القسم */
  fkEconomicSectionId: number;

  /** المجموعة */
  fkClassificationGroupId: number;

  /** الفئة */
  fkCategoryId: number;

  /** اسم الفعالية */
  name?: string | null;

  /** نوع الفعالية */
  fkServiceId: number;

  /** دولة انعقاد الفعالية */
  fkCountryId: number;

  /** موعد اقامة الفعالية */
  issueDate: string; // DateTime -> ISO string

  /** وصف الفعالية */
  description?: string | null;
}
