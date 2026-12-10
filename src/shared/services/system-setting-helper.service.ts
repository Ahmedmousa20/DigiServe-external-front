import { Injectable } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MODE_OF_ROUTES_ENUM } from '@core/enums/mode-of-routes-enum';
import { SystemSettings } from '@shared/models/features/SystemSettings/SystemSettings';

@Injectable({
  providedIn: 'root',
})
export class SystemSettingHelperService {
  private EVENT_SETTINGS_KEY: Record<string, string> = {
    'seminar': 'seminarSettings',
    "accompanyingCommercial": "accompanyingCommercialSettings",
    "accompanyingConsumptive": "accompanyingConsumptiveSettings",
    'conference': 'conferenceSettings',
    'forum': 'forumSettings',
    'gathering': 'gatheringSettings',
    'workshop': 'workshopSettings',
    'lecture': 'lectureSettings',
    'internship': "internshipSettings",
  };

  getSystemSettingsResolverData(route: ActivatedRoute): SystemSettings[] {
    const data = route.snapshot.data?.['list'];
    const eventType = route.snapshot.data?.['eventType'];

    if (!data || !eventType) return [];

    const key = this.EVENT_SETTINGS_KEY[eventType];

    return data?.[key] ?? [];
  }
getExistingRouteName(route: ActivatedRoute) {
  return route.snapshot.data?.['eventType'];
}

// check if mode is update
checkIfModeIsUpdate(route: ActivatedRoute) : boolean {
  return route.snapshot.data?.['mode'] === MODE_OF_ROUTES_ENUM.UPDATE;
}
}
