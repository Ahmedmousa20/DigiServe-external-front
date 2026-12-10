import { Component } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { SplitButton } from 'primeng/splitbutton';

@Component({
  selector: 'app-commercial-request-details',
  imports: [BreadcrumbModule, AccordionModule, TableModule, SplitButton],
  templateUrl: './commercial-request-details.component.html',
  styleUrl: './commercial-request-details.component.scss',
})
export class CommercialRequestDetailsComponent {
  items: MenuItem[] | undefined;
  actions: MenuItem[] | undefined;
  home: MenuItem | undefined;

  attendance: any[] = [];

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
    this.items = [{ label: 'الرئيسية' }, { label: 'التواصل مع خدمة العملاء' }];
    this.attendance = [{}];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
  }
}
