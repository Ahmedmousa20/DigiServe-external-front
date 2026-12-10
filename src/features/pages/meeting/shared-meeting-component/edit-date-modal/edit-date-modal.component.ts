import { DatePicker, DatePickerModule } from 'primeng/datepicker';
import { Component } from '@angular/core';

@Component({
  selector: 'app-edit-date-modal',
  imports: [DatePickerModule],
  templateUrl: './edit-date-modal.component.html',
  styleUrl: './edit-date-modal.component.scss',
})
export class EditDateModalComponent {}
