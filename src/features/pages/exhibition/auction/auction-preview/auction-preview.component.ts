import { Component, inject } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { MatDialog } from '@angular/material/dialog';
import { SelectModule } from 'primeng/select';
import { TabsModule } from 'primeng/tabs';
import { DatePickerModule } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { SplitButton } from 'primeng/splitbutton';
import { RequestInfoComponent } from '../../shared-exhibtion-component/request-info/request-info.component';
import { DecisionLogTabComponent } from '../../shared-exhibtion-component/decision-log-tab/decision-log-tab.component';
import { PillPaymentTabComponent } from '../../shared-exhibtion-component/pill-payment-tab/pill-payment-tab.component';
import { RequestsModificationAndRelatedRequestsTabComponent } from '../../shared-exhibtion-component/requests-modification-and-related-requests-tab/requests-modification-and-related-requests-tab.component';
import { DecisionAndAgreementComponent } from '../../shared-exhibtion-component/decision-and-agreement/decision-and-agreement.component';
import { SupportAttatchmentAccordionComponent } from '../../shared-exhibtion-component/support-attatchment-accordion/support-attatchment-accordion.component';
import { DateAccordionComponent } from '../../shared-exhibtion-component/date-accordion/date-accordion.component';
import { HostVenueAccordionComponent } from '../../shared-exhibtion-component/host-venue-accordion/host-venue-accordion.component';

@Component({
  selector: 'app-auction-preview',
  imports: [
    BreadcrumbModule,
    AccordionModule,
    TableModule,
    SelectModule,
    TabsModule,
    DatePickerModule,
    InputTextModule,
    RequestInfoComponent,
    DecisionLogTabComponent,
    PillPaymentTabComponent,
    RequestsModificationAndRelatedRequestsTabComponent,
    DecisionAndAgreementComponent,
    SupportAttatchmentAccordionComponent,
    SplitButton,
    HostVenueAccordionComponent
  ],
  templateUrl: './auction-preview.component.html',
  styleUrl: './auction-preview.component.scss',
})
export class AuctionPreviewComponent {
  tabValue: string = '0';
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  dialog = inject(MatDialog);
  items: MenuItem[] | undefined;

  home: MenuItem | undefined;

  attendance: any[] = [];
  actions: MenuItem[] | undefined;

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
