import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { DatePickerModule } from 'primeng/datepicker';
import { TableModule } from 'primeng/table';
import { AccordionModule } from 'primeng/accordion';
import { FormsModule } from '@angular/forms';
interface type {
  name: string;
  value: 'دائم' | 'مؤقت';
}

@Component({
  selector: 'app-event-days1',
  imports: [
    CommonModule,
    DatePickerModule,
    AccordionModule,
    TableModule,
    FormsModule,
  ],
  templateUrl: './event-days1.component.html',
  styleUrl: './event-days1.component.scss'
})
export class EventDays1Component {
  attendance: any[] = [];
  types: type[] | undefined;

  selectedType: type | undefined;
  showDetails: boolean = true;

  get isPermanent(): boolean {
    return this.selectedType?.value === 'دائم';
  }
  ngOnInit(): void {
    this.attendance = [{}];
    this.types = [
      { name: 'دائم', value: 'دائم' },
      { name: 'مؤقت', value: 'مؤقت' },
    ];
  }
}
