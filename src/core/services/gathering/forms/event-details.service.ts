import { BaseCrudService } from '@/abstracts/base-crud-service';
import { PaginatedList } from '@/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { eventDetails } from '@shared/models/features/gathering/forms/event-details';
import { CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: {
    model: () => eventDetails,
  },
  $pagination: {
    model: () => PaginatedList<eventDetails>,
    unwrap: 'data',
    shape: { 'list.*': () => eventDetails },
  },
})
@Injectable({
  providedIn: 'root',
})
export class eventDetailsService extends BaseCrudService<eventDetails> {
  override serviceName: string = 'eventDetailsService';

  override getUrlSegment(): string {
    return this.urlService.URLS.GATHERING;
  }
}
