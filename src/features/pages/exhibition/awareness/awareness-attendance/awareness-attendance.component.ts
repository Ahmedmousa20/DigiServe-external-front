import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-awareness-attendance',
  imports: [
    CommonModule,
    FormsModule,
    SelectModule,
    InputTextModule,
    InputNumberModule,
    DatePickerModule,
    MultiSelectModule,
    TableModule,
    InputNumberModule,
  ],
  templateUrl: './awareness-attendance.component.html',
  styleUrl: './awareness-attendance.component.scss'
})
export class AwarenessAttendanceComponent {
  sponsorship: boolean = true;
  hasEntryFee: boolean = true;
  value1: number = 50;
  mediaCoverageOptions = [
    { name: 'تغطية محلية', value: 'local' },
    { name: 'تغطية إقليمية', value: 'regional' },
    { name: 'تغطية دولية', value: 'international' },
    { name: 'تغطية على مواقع التواصل الاجتماعي', value: 'social' },
  ];
  selected!: string;
  selectedMediaCoverage: string[] = []; // للقيم المختارة في multiselect
  attendance: any[] = [];

  ngOnInit() {
    this.attendance = [{}];
  }
}
