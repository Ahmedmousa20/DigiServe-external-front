import { Validators } from '@angular/forms';
import { CustomValidators } from '@shared/validators/custom-validators';

/**
 * ملاحظات مقدم الطلب اللي بتتبعت للجهة لما الطلب يترجع لاستكمال المتطلبات.
 * بتتبعت في الـ payload تحت المفتاح `note` (ReplyMessageModel في الباك اند)
 * والباك اند بيقرأ منها `externalMessage` ويبعتها كـ ExternalMessage.
 */
export class RequestExternalNote {
  declare externalMessage: string;

  buildForm() {
    const { externalMessage } = this;

    return {
      externalMessage: [
        externalMessage,
        [
          Validators.minLength(CustomValidators.defaultLengths.MIN_LENGTH),
          Validators.maxLength(CustomValidators.defaultLengths.EXTERNAL_MESSAGE),
        ],
      ],
    };
  }
}
