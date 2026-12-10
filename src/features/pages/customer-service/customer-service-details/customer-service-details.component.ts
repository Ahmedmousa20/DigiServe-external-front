import { Component } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-customer-service-details',
  imports: [BreadcrumbModule, AccordionModule, TableModule, TranslateModule],
  templateUrl: './customer-service-details.component.html',
  styleUrl: './customer-service-details.component.scss',
})
export class CustomerServiceDetailsComponent {
  items: MenuItem[] | undefined;

  home: MenuItem | undefined;

  attendance: any[] = [];

  ngOnInit() {
    this.items = [{ label: 'الرئيسية' }, { label: 'التواصل مع خدمة العملاء' }];
    this.attendance = [{}];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
  }
}
