import { ResponseData } from '@shared/models/shared/response/response-data';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';

export class PaginatedListResponseData<T> extends ResponseData<PaginatedList<T>> {}
