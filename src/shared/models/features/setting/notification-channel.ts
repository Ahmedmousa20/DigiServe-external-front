import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { notificationChannelInterceptor } from '@core/interceptors/model-interceptors/setting/notification-channel.interceptor';
import { NotificationChannelService } from '@core/services/setting/notification-channel.service';
import { InterceptModel } from 'cast-response';

const { send, receive } = new notificationChannelInterceptor();

@InterceptModel({ send, receive })
export class NotificationChannel extends BaseCrudModel<
  NotificationChannel,
  NotificationChannelService
> {
  override $$__service_name__$$: string = 'NotificationChannelService';

  isSms: boolean = true;
  isMobile: boolean = true;
  isWeb: boolean = true;

  buildForm() {
    const { isSms, isMobile, isWeb } = this;
    const form = {
      isSms: [isSms, []],
      isMobile: [isMobile, []],
      isWeb: [isWeb, []],
    };

    return form;
  }
}
