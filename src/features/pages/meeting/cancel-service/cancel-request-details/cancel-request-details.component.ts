import { Component } from '@angular/core';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { SplitButton } from 'primeng/splitbutton';
import { MenuItem } from 'primeng/api';

@Component({
  selector: 'app-cancel-request-details',
  imports: [BreadcrumbModule, AccordionModule, TableModule, SplitButton],
  templateUrl: './cancel-request-details.component.html',
  styleUrl: './cancel-request-details.component.scss',
})
export class CancelRequestDetailsComponent {
  items: MenuItem[] | undefined;

  home: MenuItem | undefined;

  attendance: any[] = [];

  ngOnInit() {
    this.items = [{ label: 'الرئيسية' }, { label: 'تفاصيل الطلب' }];
    this.attendance = [{}];
    this.home = { icon: 'pi pi-home', routerLink: '/' };
  }
}
