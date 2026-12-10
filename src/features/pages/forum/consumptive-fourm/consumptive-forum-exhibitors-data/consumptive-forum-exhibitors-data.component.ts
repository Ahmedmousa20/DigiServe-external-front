import { Component } from '@angular/core';
import { InputText } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { InputNumberModule } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { MultiSelectModule } from 'primeng/multiselect';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-consumptive-forum-exhibitors-data',
  imports: [
    InputNumberModule,
    InputText,
    TableModule,
    Select,
    MultiSelectModule,
    CommonModule,
    FormsModule,
  ],
  templateUrl: './consumptive-forum-exhibitors-data.component.html',
  styleUrl: './consumptive-forum-exhibitors-data.component.scss'
})
export class ConsumptiveForumExhibitorsDataComponent {
  value1: number = 50;
  attendance: any[] = [];
  mediaCoverageOptions = [
    { name: 'تغطية محلية', value: 'local' },
    { name: 'تغطية إقليمية', value: 'regional' },
    { name: 'تغطية دولية', value: 'international' },
    { name: 'تغطية على مواقع التواصل الاجتماعي', value: 'social' },
  ];

  sponsorship: boolean = true;
  isEventExist: boolean = true;
  accomapanyingExhibition: boolean = true;
  selected!: string;
  selectedMediaCoverage: string[] = []; // للقيم المختارة في multiselect
  numberOfLocalExhibitors: number | null = null;
  numberOfInternationalExhibitors: number | null = null;
  totalPlannedArea: string | null = null;
  ngOnInit() {
    this.attendance = [{}];
  }
}
