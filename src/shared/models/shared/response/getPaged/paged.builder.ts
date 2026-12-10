import {
  PagedRequest,
  FilterRule,
  RangeFilterRule,
  SortDir,
  IncludeSpec,
} from './paged-request';

/**
 * TModel: الموديل اللي عايز تبني عليه type-safe (مثلاً WorkShopModificationDetails)
 * TField: نوع الحقول المسموح بيها = keyof TModel (strings فقط)
 */
export class PagedQueryBuilder<
  TModel = any,
  TField extends string = Extract<keyof TModel, string> // الأفضل تشيل "| string"
> {
  private req: PagedRequest = {
    page: 1,
    pageSize: 20,
    filters: [],
    rangeFilters: [],
    includes: [],
  };

  /** ───── Paging ───── */
  page(p: number) {
    this.req.page = p;
    return this;
  }

  size(s: number) {
    this.req.pageSize = s;
    return this;
  }

  /** ───── Global Search ───── */
  search(value: string, columns: TField[]) {
    this.req.globalSearch = { value, columns };
    return this;
  }

  /** ───── Filters ───── */
  filter(field: TField, operator: FilterRule['operator'], value?: string | null) {
    this.req.filters!.push({ field, operator, value: value ?? null });
    return this;
  }

  filters(filterList: { field: TField; operator: FilterRule['operator']; value?: string | null }[]) {
    filterList.forEach((f) =>
      this.req.filters!.push({ field: f.field, operator: f.operator, value: f.value ?? null })
    );
    return this;
  }

  /** ───── Range Filters ───── */
  range(field: TField, from?: string | null, to?: string | null) {
    this.req.rangeFilters!.push({ field, from: from ?? null, to: to ?? null });
    return this;
  }

  /** ───── Sorting ───── */
  sort(field: TField, dir: SortDir = 'asc') {
    this.req.sort = { field, dir };
    return this;
  }

  /** ───── Select / Projection ───── */
  select(columns: TField[]) {
    this.req.select = { columns };
    return this;
  }

  /** ✅ Select كل الأعمدة (اعتمد على الـ projection الافتراضي في السيرفر) */
selectAll(model?: Partial<Record<TField, any>>) {
  if (!this.req.select) this.req.select = { columns: [] };

  // ✅ نستخدم Object.keys للخصائص الموجودة فقط
  const keys = Object.keys(model ?? {}) as TField[];

  for (const k of keys) {
    this.req.select.columns!.push(k);
  }

  return this;
}



  /** ───── Includes ───── */
  include(table: string, selectColumns?: string[]) {
    this.req.includes!.push({
      table,
      selectColumns: selectColumns ?? [],
    });
    return this;
  }

  includes(includeList: IncludeSpec[]) {
    this.req.includes!.push(...includeList);
    return this;
  }

  /** ───── Build Final Request ───── */
  build(): PagedRequest {
    return this.req;
  }
}

/** Builder type-safe */
export const paged = <TModel>() =>
  new PagedQueryBuilder<TModel, Extract<keyof TModel, string>>();

export const pagedForModel = <TModel>() =>
  new PagedQueryBuilder<TModel, Extract<keyof TModel, string>>();
