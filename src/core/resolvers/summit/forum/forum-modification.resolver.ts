import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ForumModificationService } from '@core/services/features/summit/forum-modification-service';

export const ForumModificationResolver: ResolveFn<any> = (route) => {
  const forumModificationService = inject(ForumModificationService);
  const requestNumber = route.paramMap.get('updateForumModificationRequestNumber');
  return forumModificationService.getForumModificationDetailsByRequestNumber(
    requestNumber?.toString() ?? ''
  );
};
