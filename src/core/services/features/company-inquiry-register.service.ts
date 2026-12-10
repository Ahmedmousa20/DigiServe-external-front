import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { City } from '@shared/models/features/lookups/city/city';
import { TermsAndCondition } from '@shared/models/features/lookups/terms-and-condition/terms-and-condition';
import { CompanyInquiry } from '@shared/models/register-entity-verification/company-inquiry-register.model';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: {
    model: () => CompanyInquiry,
  },
  $pagination: {
    model: () => PaginatedList<CompanyInquiry>,
    unwrap: 'data',
    shape: { 'list.*': () => CompanyInquiry },
  },
})
@Injectable({
  providedIn: 'root',
})
export class
CompanyInquiryService extends BaseCrudService<CompanyInquiry> {
  override serviceName: string = 'CompanyInquiryService';

  override getUrlSegment(): string {
    return this.urlService.URLS.COMPANY_INQUIRY;
  }


getCompanyRegisterFromCommircialInstitute( data:any) {
  debugger
  return this.http.get(
    `${this.getUrlSegment()}/checking?UnionNumber=${data.unionNumber}&entityTypeId=${data.entityTypeId}`,
    { withCredentials: true }
  );
}

addCompanyForIndividual(model: any) {
  return this.http.post(`${this.getUrlSegment()}/company`, model, {
    withCredentials: true,
  });
}

}
