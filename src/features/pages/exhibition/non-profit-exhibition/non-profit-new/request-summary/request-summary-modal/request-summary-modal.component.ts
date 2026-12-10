import { Component, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { LAYOUT_DIRECTION_ENUM } from '@core/enums/layout-direction-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { DialogRef } from '@angular/cdk/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { CommonModule } from '@angular/common';
import { TabsModule } from 'primeng/tabs';
import { TableModule } from 'primeng/table';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { DatePickerModule } from 'primeng/datepicker';
import { Select } from 'primeng/select';

@Component({
  selector: 'app-request-summary-modal',
  imports: [
    FormsModule,
    InputTextModule,
    ReactiveFormsModule,
    CommonModule,
    TabsModule,
    TableModule,
    PaginatorModule,
    DatePickerModule,
    FormsModule,
    Select,
  ],
  templateUrl: './request-summary-modal.component.html',
  styleUrl: './request-summary-modal.component.scss'
})
export class RequestSummaryModalComponent {
  declare direction: LAYOUT_DIRECTION_ENUM;
  languageService = inject(LanguageService);
  dialogRef = inject(DialogRef);
  ngOnInit() {
    this.direction =
      this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
        ? LAYOUT_DIRECTION_ENUM.LTR
        : LAYOUT_DIRECTION_ENUM.RTL;
  }
  close() {
    this.dialogRef.close();
  }
}
