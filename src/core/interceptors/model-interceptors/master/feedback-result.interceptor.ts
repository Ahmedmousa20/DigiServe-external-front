import { FeedbackResult } from '@shared/models/master/feedback-result/feedbackResult';
import { HttpInterceptorFn } from '@angular/common/http';
import { ModelInterceptorContract } from 'cast-response';

export class feedbackResultInterceptor implements ModelInterceptorContract<FeedbackResult> {
  send(model: Partial<FeedbackResult>): Partial<FeedbackResult> {
    delete (model as any)['languageService'];
    delete (model as any)['creationDateRange'];
    return model;
  }
  receive(model: FeedbackResult): FeedbackResult {
    return model;
  }
}
