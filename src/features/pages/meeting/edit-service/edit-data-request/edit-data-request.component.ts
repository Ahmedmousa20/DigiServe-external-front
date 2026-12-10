import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { DatePickerModule } from 'primeng/datepicker';
import { TableModule } from 'primeng/table';
import { AccordionModule } from 'primeng/accordion';
import { Select } from 'primeng/select';
import { InputNumber } from 'primeng/inputnumber';
import { FormsModule } from '@angular/forms';
import { InputText } from 'primeng/inputtext';
import { Textarea } from 'primeng/textarea';
interface type {
  name: string;
  value: 'دائم' | 'مؤقت';
}
@Component({
  selector: 'app-edit-data-request',
  imports: [
    CommonModule,
    DatePickerModule,
    AccordionModule,
    TableModule,
    Select,
    InputNumber,
    FormsModule,
    InputText,
    Textarea
  ],
  templateUrl: './edit-data-request.component.html',
  styleUrl: './edit-data-request.component.scss',
})
export class EditDataRequestComponent {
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
