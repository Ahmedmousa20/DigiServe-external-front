import { Observable } from 'rxjs';
import { OptionsContract } from '@core/contracts/options-contract';
import { PagedRequest, PagedResult } from '@shared/models/shared/response/getPaged/paged-request';

export interface BaseCrudServiceContract<Model, PrimaryKeyType = number> {
  getUrlSegment(): string;

  load(options?: OptionsContract): Observable<Model[]>;

  create(model: Model): Observable<Model>;

  update(model: Model): Observable<Model>;

   getPaged(req: PagedRequest): Observable<PagedResult<Model>>;

  delete(id: PrimaryKeyType): Observable<Model>;
saveDraft(model: Model): Observable<Model>;
  getById(id: PrimaryKeyType): Observable<Model>;
}
