import { Component, inject } from '@angular/core';
import { MyOrdersComponent } from '../my-orders/my-orders.component';
import { VisaApplicationValidationOrderComponent } from '../visa-application-validation-order/visa-application-validation-order.component';
import { TabsModule } from 'primeng/tabs';
import { Breadcrumb } from 'primeng/breadcrumb';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MenuItem } from 'primeng/api';
import { ReportRequestInboxComponent } from '../report-request-inbox/report-request-inbox.component';
import { takeUntil, Subject } from 'rxjs';

@Component({
  selector: 'app-my-orders-container',
  imports: [
    MyOrdersComponent,
    VisaApplicationValidationOrderComponent,
    TabsModule,
    Breadcrumb,
    TranslateModule,
    ReportRequestInboxComponent,
  ],
  templateUrl: './my-orders-container.component.html',
  styleUrl: './my-orders-container.component.scss',
})
export class MyOrdersContainerComponent {
  items: MenuItem[] | undefined;
  home: MenuItem | undefined;
  activeTab: string = '0';
  translate = inject(TranslateService);
  private destroy$ = new Subject<void>();




  ngOnInit() {
    this.initBreadcrumb();
    this.translate.onLangChange.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.initBreadcrumb();
    });
  }

  private initBreadcrumb() {
    this.items = [{ label: this.translate.instant('MY_ORDERS.PAGE_TITLE') }];
    this.home = {
      icon: 'pi pi-home',
      routerLink: '/entity-home',
      label: this.translate.instant('MY_ORDERS.BREADCRUMB_HOME'),
    };
  }

  onTabChange(value: string | number | undefined): void {
    this.activeTab = String(value);
  }
}
