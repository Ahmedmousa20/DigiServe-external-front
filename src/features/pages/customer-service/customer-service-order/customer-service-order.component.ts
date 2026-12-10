import { Component } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { Select } from 'primeng/select';
import { TextareaModule } from 'primeng/textarea';
import { TranslateModule } from '@ngx-translate/core';
@Component({
  selector: 'app-customer-service-order',
  imports: [BreadcrumbModule, Select, TextareaModule, TranslateModule],
  templateUrl: './customer-service-order.component.html',
  styleUrl: './customer-service-order.component.scss',
})
export class CustomerServiceOrderComponent {
  items: MenuItem[] | undefined;

  home: MenuItem | undefined;

  ngOnInit() {
    this.items = [{ label: 'الرئيسية' }, { label: 'التواصل مع خدمة العملاء' }];

    this.home = { icon: 'pi pi-home', routerLink: '/' };
  }
}
