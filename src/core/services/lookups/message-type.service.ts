import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { MessageType } from '@shared/models/features/lookups/MessgaeType/message-type';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { Injectable } from '@angular/core';
import { CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: {
    model: () => MessageType,
  },
  $pagination: {
    model: () => PaginatedList<MessageType>,
    unwrap: 'data',
    shape: { 'list.*': () => MessageType },
  },
})
@Injectable({
  providedIn: 'root',
})
@Injectable({
  providedIn: 'root',
})
export class MessageTypeService extends BaseCrudService<MessageType> {
  override serviceName: string = 'MessageTypeService';
  override getUrlSegment(): string {
    return this.urlService.URLS.MESSAGETYPE;
  }
}
