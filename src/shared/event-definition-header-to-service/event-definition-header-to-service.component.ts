import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { SystemSettingHelperService } from '@shared/services/system-setting-helper.service';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-event-definition-header-to-service',
  imports: [TranslateModule],
  templateUrl: './event-definition-header-to-service.component.html',
  styleUrl: './event-definition-header-to-service.component.scss'
})
export class EventDefinitionHeaderToServiceComponent {
private activatedRoute = inject(ActivatedRoute);
  private systemSettingHelperService = inject(SystemSettingHelperService);
  eventType!: string;
  private EVENT_LABELS_DEFINITION: Record<string, string> = {
    seminar: 'SUMMIT.SEMINAR_DESCRIPTION',
    forum: 'SUMMIT.FORUM_DESCRIPTION',
   accompanyingCommercial: 'SUMMIT.FORUM_EVENT_DESCRIPTION',
   conference: 'SUMMIT.CONFERENCE_DESCRIPTION',
   accompanyingConsumptive: 'SUMMIT.FORUM_EVENT_DESCRIPTION',
  };

  private EVENT_LABELS_DEFINITION_TITLE: Record<string, string> = {
   seminar: 'SUMMIT.SEMINAR_LICENSE_DEFINITION',
   forum: 'SUMMIT.FORUM_LICENSE_DEFINITION',
   accompanyingCommercial: 'SUMMIT.FORUM_EVENT_LICENSE_DEFINITION',
   conference: 'SUMMIT.CONFERENCE_LICENSE_DEFINITION',
   accompanyingConsumptive: 'SUMMIT.FORUM_EVENT_LICENSE_DEFINITION',
  };

  ngOnInit(): void {
    this.eventType =
      this.systemSettingHelperService.getExistingRouteName(this.activatedRoute);
  }

  get definitionKey(): string {
    return this.EVENT_LABELS_DEFINITION[this.eventType] || 'DEFAULT.TITLE';
  }

  get titleKey(): string {
    return this.EVENT_LABELS_DEFINITION_TITLE[this.eventType] || 'DEFAULT.TITLE';
  }

}
