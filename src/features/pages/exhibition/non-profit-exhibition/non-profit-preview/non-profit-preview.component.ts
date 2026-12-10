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
import { OwnerAccordionComponent } from '../../shared-exhibtion-component/owner-accordion/owner-accordion.component';
import { TypeAndAddressAccordionComponent } from '../../shared-exhibtion-component/type-and-address-accordion/type-and-address-accordion.component';
import { AttendanceAccordionComponent } from '../../shared-exhibtion-component/attendacne-accordion/attendance-accordion.component';
import { DecisionAndAgreementComponent } from '../../shared-exhibtion-component/decision-and-agreement/decision-and-agreement.component';
import { DecisionLogTabComponent } from '../../shared-exhibtion-component/decision-log-tab/decision-log-tab.component';
import { PillPaymentTabComponent } from '../../shared-exhibtion-component/pill-payment-tab/pill-payment-tab.component';
import { RequestsModificationAndRelatedRequestsTabComponent } from '../../shared-exhibtion-component/requests-modification-and-related-requests-tab/requests-modification-and-related-requests-tab.component';
import { RequestInfoComponent } from '../../shared-exhibtion-component/request-info/request-info.component';
import { SupportAttatchmentAccordionComponent } from '../../shared-exhibtion-component/support-attatchment-accordion/support-attatchment-accordion.component';
@Component({
  selector: 'app-non-profit-preview',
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
    OwnerAccordionComponent,
    TypeAndAddressAccordionComponent,
    AttendanceAccordionComponent
  ],
  templateUrl: './non-profit-preview.component.html',
  styleUrl: './non-profit-preview.component.scss'
})
export class NonProfitPreviewComponent {
dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  tabValue: string = '0';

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
    ]
    this.items = [{ label: 'الرئيسية' }, { label: 'تفاصيل الطلب' }];
    this.attendance = [{}];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
  }
}
