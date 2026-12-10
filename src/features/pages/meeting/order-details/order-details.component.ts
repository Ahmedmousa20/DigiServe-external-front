import { Component, inject } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { SplitButton } from 'primeng/splitbutton';
import { MatDialog } from '@angular/material/dialog';
import { CancerOrderModalComponent } from '../../orders/cancer-order-modal/cancer-order-modal.component';

@Component({
  selector: 'app-order-details',
  imports: [BreadcrumbModule, AccordionModule, TableModule, SplitButton],
  templateUrl: './order-details.component.html',
  styleUrl: './order-details.component.scss',
})
export class OrderDetailsComponent {
  items: MenuItem[] | undefined;
  dialog = inject(MatDialog);
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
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
        command: () => this.openDialog(),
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
  openDialog(): void {
    const dialogRef = this.dialog.open(CancerOrderModalComponent as any, this.dialogSize);

    dialogRef.afterClosed().subscribe();
  }
}
