
import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { LookupBaseService } from '@core/abstracts/lookup-base.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { InformativeInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-Interceptor';
import { City } from '@shared/models/features/lookups/city/city';
import { TermsAndCondition } from '@shared/models/features/lookups/terms-and-condition/terms-and-condition';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { InformativePreview } from '@shared/models/features/exhibition/informative/informative-preview';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { ResponseData } from '@shared/models/shared/response/response-data';
import { CastResponse, CastResponseContainer, HasInterception, InterceptParam } from 'cast-response';
import { catchError, map, Observable, of, switchMap } from 'rxjs';
import { HostingVenue } from '@shared/models/auth/hosting-venue/hosting-venue';
import { ProfessionalScientificHealthAssociation } from '@shared/models/auth/professional-scientific-health-association/professional-scientific-health-association';
import { CharitableOrganization } from '@shared/models/auth/charitable-organization/charitable-organization';

@CastResponseContainer({
  $default: {
    model: () => CharitableOrganization,
  },
  $pagination: {
    model: () => PaginatedList<CharitableOrganization>,
    unwrap: 'data',
    shape: { 'list.*': () => CharitableOrganization },
  },
})
@Injectable({
  providedIn: 'root',
})
export class CharitableOrgnizationService extends BaseCrudService<CharitableOrganization> {
  override serviceName: string = 'CharitableOrgnizationService';
  override getUrlSegment(): string {
    return this.urlService.URLS.CHARITABLE_ORGANIZATION;
  }
  getUrlSegmentLookup(): string {
    return this.urlService.URLS.LOOKUP_TYPE;
  }

  // #region Edit (GetByRequestId / Update by linkedAccountId)
  /**
   * Fetch a single charitable organization account by its LinkedAccount.RequestNumber
   * (the human-facing request number string).
   * Response body is identical to the existing GetByLinkedAccountId / preview endpoint.
   */
  @CastResponse()
  getByRequestNumber(requestNumber: string): Observable<CharitableOrganization> {
    return this.http
      .get<ResponseData<CharitableOrganization>>(
        this.getUrlSegment() + '/GetByRequestNumber/' + requestNumber,
        { withCredentials: true }
      )
      .pipe(
        // This endpoint double-wraps the payload: { data: { data: <model>, error } }.
        map((response: any) => response?.data?.data ?? response?.data),
        catchError((err) => {
          throw err;
        })
      );
  }

  /**
   * Update an existing charitable organization account, keyed by linkedAccountId in the route.
   * Request body is the same model used by the Create/Register endpoint.
   */
  @CastResponse()
  @HasInterception
  updateByLinkedAccount(
    linkedAccountId: number,
    @InterceptParam() model: CharitableOrganization
  ): Observable<CharitableOrganization> {
    return this.http.put<CharitableOrganization>(
      this.getUrlSegment() + '/' + linkedAccountId,
      model,
      { withCredentials: true }
    );
  }
  // #endregion

  @HasInterception
  updateInformativeInternal(dto: Informative): Observable<Informative> {
    return this.http
      .put<Informative>(this.getUrlSegment() + '/InformativeInternal', dto, {
        withCredentials: true,
      })
      .pipe(
        map((response) => response),
        catchError((err) => {
          throw err;
        })
      );
  }

  @HasInterception
  updateInformativePreviewInternal(dto: InformativePreview): Observable<InformativePreview> {
    return this.http
      .put<InformativePreview>(this.getUrlSegment() + '/InformativeInternal', dto, {
        withCredentials: true,
      })
      .pipe(
        map((response) => response),
        catchError((err) => {
          throw err;
        })
      );
  }

  getUrlSegmentTourismLicense() {
    return this.urlService.URLS.TOURISM_LICENSE;
  }
  getUrlSegmentCapabilitiesHeadquarters() {
    return this.urlService.URLS.CAPABILITIES_HEAD_QUARTERS;
  }
  getUrlSegmentCapabilitiesHeadquartersOnly() {
    return this.urlService.URLS.CAPABILITIES_HEAD_QUARTERS_;
  }
  getUrlSegmentHalls(): string {
    return this.urlService.URLS.HALLS;
  }
  getUrlSegmentManger(): string {
    return this.urlService.URLS.MANAGER;
  }
  getLookupTypeId(lookupTypeId: number): Observable<LookupTypeModel[]> {
    const params = new HttpParams().set('lookupTypeId', lookupTypeId);
    return this.http
      .get<ListResponseData<LookupTypeModel>>(this.getUrlSegmentLookup(), {
        params,
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<LookupTypeModel>) => {
          return of(response.data);
        })
      );
  }
  getCapabilitiesHeadquarters(fkCityId: number): Observable<any[]> {
    const params = new HttpParams().set('FkCityId', fkCityId);
    return this.http
      .get<ListResponseData<any>>(this.getUrlSegmentCapabilitiesHeadquarters(), {
        params,
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<any>) => {
          return of(response.data);
        })
      );
  }
  getCapailityById(id: any): Observable<any> {
    return this.http
      .get<ListResponseData<any>>(this.getUrlSegmentCapabilitiesHeadquartersOnly() + '/' + id, {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<any>) => {
          return of(response.data);
        })
      );
  }

  getHalls(LocationId: number): Observable<any[]> {
    const params = new HttpParams().set('LocationId', LocationId);
    return this.http
      .get<ListResponseData<any>>(this.getUrlSegmentHalls(), {
        params,
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<any>) => {
          return of(response.data);
        })
      );
  }
  // add manager in manager owner details step
  addManager(manager: any) {
    return this.http.post(this.getUrlSegmentManger(), manager, {
      withCredentials: true,
    });
  }
  getManager() {
    return this.http.get(this.getUrlSegmentManger() + '/list', {
      withCredentials: true,
    });
  }
  getInfoById(id: number): Observable<Informative[]> {
    return this.http
      .get<ListResponseData<Informative>>(this.getUrlSegment() + '/' + id, {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<Informative>) => {
          return of(response.data);
        })
      );
  }
  getInfoByRequestNumber(requestNumber: string): Observable<Informative> {
    return this.http
      .get<ResponseData<Informative>>(this.getUrlSegment() + '/' + requestNumber, {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ResponseData<Informative>) => {
          return of(response.data);
        })
      );
  }

  getDetailsByRequestNumber(requestNumber: string): Observable<Informative> {
    return this.http
      .get<
        ResponseData<Informative>
      >(this.getUrlSegment() + '/details/' + requestNumber, { withCredentials: true })
      .pipe(
        map((response) => response.data),
        catchError((err) => {
          throw err;
        })
      );
  }

   getTourismLicense(fkCityId: number): Observable<any[]> {
    const params = new HttpParams().set('FkCityId', fkCityId);
    return this.http
      .get<ListResponseData<any>>(this.getUrlSegmentTourismLicense(), {
        params,
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<any>) => {
          return of(response.data);
        })
      );
  }
}
