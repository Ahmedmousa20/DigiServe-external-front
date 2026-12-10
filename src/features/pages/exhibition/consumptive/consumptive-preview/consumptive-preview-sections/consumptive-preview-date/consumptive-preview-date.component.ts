
import { CommonModule, DatePipe } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-consumptive-preview-date',
  imports: [TranslatePipe, DatePipe, CommonModule, TableModule],
  templateUrl: './consumptive-preview-date.component.html',
  styleUrl: './consumptive-preview-date.component.scss',
})
export class ConsumptivePreviewDateComponent {
  @Input() data: any | null = null;

  @Output() edit = new EventEmitter<void>();
  onEditClick() {
    this.edit.emit();
  }
}
