import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';

@Component({
  selector: 'app-type-and-address1',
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
    TabsModule
  ],
  templateUrl: './type-and-address1.component.html',
  styleUrl: './type-and-address1.component.scss'
})
export class TypeAndAddress1Component {
  tabValue: string = '0';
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
  isRepeatedEvent: boolean = false;

  ngOnInit() {
    this.attendance = [{}];
  }
}
