export class PaginationParams {
  pageNumber: number = 1;
  pageSize: number = 10;
  sortDir?: string = 'DESC';
  orderBy?: string = 'CreationDate';
}
