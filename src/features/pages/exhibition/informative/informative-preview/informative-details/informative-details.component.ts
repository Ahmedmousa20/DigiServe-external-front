import { Component, inject } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { MatDialog } from '@angular/material/dialog';
import { SelectModule } from 'primeng/select';
import { Textarea } from 'primeng/textarea';
import { TabsModule } from 'primeng/tabs';
import { TakeDecisionComponent } from '@features/pages/meeting/shared-meeting-component/take-decision/take-decision.component';
import { AuditHistoryTabComponent } from '@features/pages/meeting/shared-meeting-component/audit-history-tab/audit-history-tab.component';
import { RequestsModificationAndRelatedRequestsTabComponent } from '@features/pages/meeting/shared-meeting-component/requests-modification-and-related-requests-tab/requests-modification-and-related-requests-tab.component';
import { PillPaymentTabComponent } from '@features/pages/meeting/shared-meeting-component/pill-payment-tab/pill-payment-tab.component';
import { DecisionLogTabComponent } from '@features/pages/forum/shared/decision-log-tab/decision-log-tab.component';
import { RequestInfoComponent } from '@features/pages/meeting/shared-meeting-component/request-info/request-info.component';
import { DecisionAndAgreementComponent } from '@features/pages/meeting/shared-meeting-component/decision-and-agreement/decision-and-agreement.component';
import { EditDateModalComponent } from '@features/pages/meeting/shared-meeting-component/edit-date-modal/edit-date-modal.component';
import { EditNameModalComponent } from '@features/pages/meeting/shared-meeting-component/edit-name-modal/edit-name-modal.component';

@Component({
  selector: 'app-introductory-details',
  imports: [
    BreadcrumbModule,
    AccordionModule,
    TableModule,
    SelectModule,
    RequestsModificationAndRelatedRequestsTabComponent,
    PillPaymentTabComponent,
    DecisionLogTabComponent,
    TabsModule,
    RequestInfoComponent,
    DecisionAndAgreementComponent,
  ],
  templateUrl: './informative-details.component.html',
  styleUrl: './informative-details.component.scss',
})
export class InformativeDetailsComponent {
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  tabValue: string = '0';

  dialog = inject(MatDialog);
  items: MenuItem[] | undefined;

  home: MenuItem | undefined;

  attendance: any[] = [];

  ngOnInit() {
    this.items = [{ label: 'الرئيسية' }, { label: 'تفاصيل الطلب' }];
    this.attendance = [{}];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
  }
  openEditDateModal(): void {
    const dialogRef = this.dialog.open(EditDateModalComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }
  openEditNameModal(): void {
    const dialogRef = this.dialog.open(EditNameModalComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }
}
