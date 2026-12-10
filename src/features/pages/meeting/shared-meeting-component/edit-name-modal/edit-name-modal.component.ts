import { Component } from '@angular/core';
import { DatePickerModule } from 'primeng/datepicker';
import { InputText } from 'primeng/inputtext';

@Component({
  selector: 'app-edit-name-modal',
  imports: [DatePickerModule, InputText],
  templateUrl: './edit-name-modal.component.html',
  styleUrl: './edit-name-modal.component.scss',
})
export class EditNameModalComponent {}
