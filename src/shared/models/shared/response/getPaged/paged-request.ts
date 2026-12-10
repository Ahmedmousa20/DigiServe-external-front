// ---------------------------------------------
// PagedRequest / PagedResult
// ---------------------------------------------

export type SortDir = 'asc' | 'desc';

export type UnaryOperator =
  | '=' | '==' | '!=' | '<>'
  | '>' | '>=' | '<' | '<='
  | 'contains' | 'startsWith' | 'endsWith'
  | 'in' | 'notIn'
  | 'isNull' | 'isNotNull';

export interface GlobalSearchSpec {
  value?: string | null;
  columns?: string[] | null;
}

export interface FilterRule {
  field?: string | null;
  operator?: UnaryOperator | null;
  value?: string | null;
}

export interface RangeFilterRule {
  field?: string | null;
  from?: string | null;
  to?: string | null;
}

export interface SortSpec {
  field?: string | null;
  dir?: SortDir | null;
}

export interface IncludeSpec {
  table: string;
  selectColumns?: string[] | null;
}

export interface SelectSpec {
  columns?: string[] | null;
}

export interface PagedRequest {
  page?: number;
  pageSize?: number;
  globalSearch?: GlobalSearchSpec | null;
  filters?: FilterRule[] | null;
  rangeFilters?: RangeFilterRule[] | null;
  sort?: SortSpec | null;
  includes?: IncludeSpec[] | null;
  select?: SelectSpec | null;
}

export interface PagedResult<T> {
  items: ReadonlyArray<T>;
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
