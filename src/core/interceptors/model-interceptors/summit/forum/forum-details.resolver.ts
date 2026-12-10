import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { ForumService } from '@core/services/features/summit/forum-service';
import { ForumPreview } from '@shared/models/features/summit/forum/forum-preview';

export const conferenceDetailsResolver: ResolveFn<ForumPreview> = (route) => {
  const forumService = inject(ForumService);
  const requestNumber = route.paramMap.get('requestNumber');
  return forumService.getForumDetailsByRequestNumber(requestNumber?.toString() ?? '');
};
