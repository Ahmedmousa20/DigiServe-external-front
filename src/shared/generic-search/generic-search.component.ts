import { Component, EventEmitter, Input, Output } from '@angular/core';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DatePickerModule } from 'primeng/datepicker';
import { TabsModule } from 'primeng/tabs';
import { FormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { Select } from 'primeng/select';
import { InputNumberModule } from 'primeng/inputnumber';
import { CalendarModule } from 'primeng/calendar';

@Component({
  selector: 'app-generic-search',
  imports: [
    InputTextModule,
    InputNumberModule,
    CalendarModule,
    TableModule,
    CommonModule,
    RouterModule,
    CommonModule,
    DatePickerModule,
    FormsModule,
    TabsModule,
    TranslateModule,
    Select,
    // ArabicOnlyDirective,
    // EnglishOnlyDirective
  ],
  standalone: true,
  templateUrl: './generic-search.component.html',
  styleUrl: './generic-search.component.scss',
})
export class GenericSearchComponent<T extends Record<string, any>> {
  @Input() isActiveOptions: any[] = [];
  @Input() filterFields: any; // Fields config
  @Input() optionsMap: { [key: string]: any[] } = {}; // Select options
  @Output() searchClick = new EventEmitter<void>();
  @Output() resetClick = new EventEmitter<void>();
  @Input() minDate: any; // Fields config

  emitSearch(StoredKind: boolean) {
    this.searchClick.emit();
  }
  emitReset() {
    this.resetClick.emit();
  }

  @Input() filterModel!: T;

  getValue(fieldKey: keyof T): any {
    return this.filterModel[fieldKey];
  }

  setValue(fieldKey: keyof T, value: any): void {
    this.filterModel[fieldKey] = value;
  }
}

// //////
//   minDate: Date = new Date(2025, 7, 5);
//   filterModel: PrivacyFilter = new PrivacyFilter();
//   filterFields = [
//     {
//       key: 'addressAr',
//       label: 'Privac_PAGE.PRIVACY-ADDRESS-ARABIC',
//       type: 'text',
//     },
//     {
//       key: 'address',
//       label: 'Privac_PAGE.PRIVACY-ADDRESS-ENGLISH',
//       type: 'text',
//       directive: 'englishOnly',
//     },

//     {
//       key: 'address',
//       label: 'tttttt',
//       type: 'number',
//     },

//     {
//       key: 'address',
//       label: 'tttttt',
//       type: 'date',
//     },

//     {
//       key: 'isActive',
//       label: 'COMMON.ACTIVATION_STATUS',
//       type: 'select',
//       optionsKey: 'isActive',
//     },
//   ];

//   optionsMap = {
//     isActive: [
//       { label: 'Active', value: true },
//       { label: 'Inactive', value: false },
//     ],
//   };

//   //////
