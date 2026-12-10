import { Component, inject } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { MatDialog } from '@angular/material/dialog';
import { SelectModule } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { TabsModule } from 'primeng/tabs';
import { SplitButton } from 'primeng/splitbutton';
import { OwnerAccordionComponent } from '../../shared-preview/owner-accordion/owner-accordion.component';
import { DateAccordionComponent } from '../../shared-preview/date-accordion/date-accordion.component';
import { ParticipantsSpeakerDataComponent } from '../../shared-preview/participants-speaker-data/participants-speaker-data.component';
import { AttendanceAccordionComponent } from '../../shared-preview/attendance-accordion/attendance-accordion.component';
import { HostVenueAccordionComponent } from '../../shared-preview/host-venue-accordion/host-venue-accordion.component';
import { RequestInfoComponent } from '../../shared/request-info/request-info.component';
import { SupportAttatchmentAccordionComponent } from '../../shared/support-attatchment-accordion/support-attatchment-accordion.component';
import { DecisionAndAgreementComponent } from '../../shared/decision-and-agreement/decision-and-agreement.component';
import { DecisionLogTabComponent } from '../../shared/decision-log-tab/decision-log-tab.component';
import { PillPaymentTabComponent } from '../../shared/pill-payment-tab/pill-payment-tab.component';
import { RequestsModificationAndRelatedRequestsTabComponent } from '../../shared/requests-modification-and-related-requests-tab/requests-modification-and-related-requests-tab.component';
import { ParticipantsDataComponent } from '../../shared-preview/participants-data/participants-data.component';
import { AddressAndTypeAccordionComponent } from '../../shared-preview/address-and-type-accordion/address-and-type-accordion.component';
@Component({
  selector: 'app-conference-forum-preview',
  imports: [
    BreadcrumbModule,
    AccordionModule,
    TableModule,
    SelectModule,
    Textarea,
    TabsModule,
    DecisionAndAgreementComponent,
    DecisionLogTabComponent,
    PillPaymentTabComponent,
    RequestsModificationAndRelatedRequestsTabComponent,
    RequestInfoComponent,
    SupportAttatchmentAccordionComponent,
    SplitButton,
    DateAccordionComponent,
    OwnerAccordionComponent,
    ParticipantsSpeakerDataComponent,
    AttendanceAccordionComponent,
    HostVenueAccordionComponent,
    ParticipantsDataComponent,
    AddressAndTypeAccordionComponent
    
],  templateUrl: './conference-forum-preview.component.html',
  styleUrl: './conference-forum-preview.component.scss'
})
export class ConferenceForumPreviewComponent {
dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  tabValue: string = '0';

  dialog = inject(MatDialog);
  items: MenuItem[] | undefined;

  home: MenuItem | undefined;

  attendance: any[] = [];
  actions: MenuItem[] = [];

  ngOnInit() {
        this.actions = [
      {
        label: 'تحميل ',
        styleClass: 'menu-right pdf-option',
      },
      {
        label: 'تعديل الطلب',
        styleClass: 'menu-right',
      },
      {
        label: 'طلب تصديق تأشيرة',
        styleClass: 'menu-right',
      },
      {
        label: 'ارسال تقييم ذاتي',
        styleClass: 'menu-left',
      },
      {
        label: 'الغاء الطلب',
        styleClass: 'menu-left',
        // command: () => this.openDialog(),
      },
      {
        label: 'نسخ الطلب',
        styleClass: 'menu-left',
      },
    ];
    this.items = [{ label: 'الرئيسية' }, { label: 'تفاصيل الطلب' }];
    this.attendance = [{}];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
  }
}
