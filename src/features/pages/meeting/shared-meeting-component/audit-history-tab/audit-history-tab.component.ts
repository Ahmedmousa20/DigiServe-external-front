import { Component } from '@angular/core';
import { DatePicker } from 'primeng/datepicker';
import { InputText } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-audit-history-tab',
  imports: [SelectModule, DatePicker, InputText, TableModule],
  templateUrl: './audit-history-tab.component.html',
  styleUrl: './audit-history-tab.component.scss',
})
export class AuditHistoryTabComponent {
  attendance: any[] = [];

  ngOnInit() {
    this.attendance = [{}];
  }
}
