import { ModelInterceptorContract } from 'cast-response';
import { HomePageSetting } from '@shared/models/features/setting/PageSetting/page-Setting';

export class HomePageSettingInterceptor implements ModelInterceptorContract<HomePageSetting> {
  receive(model: HomePageSetting): HomePageSetting {
    return model;
  }
  send(model: Partial<HomePageSetting>): Partial<HomePageSetting> {
    delete (model as any)['languageService'];
    return model;
  }
}
