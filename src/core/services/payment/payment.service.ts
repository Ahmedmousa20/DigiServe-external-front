import { BaseCrudService } from "@/abstracts/base-crud-service";
import { Invoice } from "@/features/payment/invoice";
import { PaginatedList } from "@/models/shared/response/paginated-list";
import { Injectable } from "@angular/core";
import { ListResponseData } from "@shared/models/shared/response/list-response-data";
import { CastResponseContainer } from "cast-response";
import { Observable, of, switchMap } from "rxjs";



@CastResponseContainer({
  $default: {
    model: () => Invoice,
  },
  $pagination: {
    model: () => PaginatedList<Invoice>,
    unwrap: 'data',
    shape: { 'list.*': () => Invoice },
  },
})
@Injectable({
  providedIn: 'root',
})
export class InvoiceService extends BaseCrudService<Invoice> {
  override serviceName: string = 'InvoiceService';

  override getUrlSegment(): string {
    return this.urlService.URLS.INVOICE;
  }

}
