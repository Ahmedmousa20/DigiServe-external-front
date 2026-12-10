import { MessageType } from '@shared/models/features/lookups/MessgaeType/message-type';
import { PaginationParams } from '@shared/models/shared/pagination-params';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { MessageTypeService } from '@core/services/lookups/message-type.service';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';

export const MessageTypeResolver: ResolveFn<PaginatedList<MessageType>> = () => {
  const privacyService = inject(MessageTypeService);
  return privacyService.loadPaginatedSP(new PaginationParams());
};
