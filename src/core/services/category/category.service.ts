import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { Category } from '@shared/models/features/category/category';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { Observable, of, switchMap } from 'rxjs';

@CastResponseContainer({
  $default: {
    model: () => Category,
  },
  $list: {
    model: () => Category,
    unwrap: 'data',
    shape: { 'data.*': () => Category },
  },
  $pagination: {
    model: () => PaginatedList<Category>,
    unwrap: 'data',
    shape: { 'list.*': () => Category },
  },
})
@Injectable({
  providedIn: 'root',
})
export class CategoryService extends BaseCrudService<any> {
  override serviceName: string = 'CategoryService';

  override getUrlSegment(): string {
    return this.urlService.URLS.CATEGORIES;
  }

  @CastResponse(undefined, { fallback: '$list' })
  getAll(): Observable<Category[]> {
    return this.http
      .get<ListResponseData<Category>>(this.getUrlSegment(), {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<Category>) => {
          return of(response.data);
        })
      );
  }

  /**
   * Retrieves categories filtered by group ID
   * @param groupId - The ID of the group to filter categories by
   * @returns Observable array of categories belonging to the specified group
   */
  @CastResponse(undefined, { fallback: '$list' })
  getCategoryByGroupId(groupId: number): Observable<Category[]> {
    const url = `${this.getUrlSegment()}/GetCategoryByGroupId`;
    const params = { groupId: groupId.toString() };
    
    return this.http
      .get<ListResponseData<Category>>(url, {
        params,
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<Category>) => {
          // Extract the data array from the wrapped response
          return of(response.data || []);
        })
      );
  }
}
