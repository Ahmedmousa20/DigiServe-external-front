import { Component, Input, Output, EventEmitter, forwardRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TableModule } from 'primeng/table';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';

/**
 * Manager List Component
 * Handles form control integration and display logic
 * Can be used with ngModel or formControlName
 */
@Component({
  selector: 'app-manager-list',
  standalone: true,
  imports: [CommonModule, TableModule, TranslateModule],
  templateUrl: './manager-list.component.html',
  styleUrl: './manager-list.component.scss',
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => ManagerListComponent),
      multi: true
    }
  ]
})
export class ManagerListComponent implements ControlValueAccessor {
  @Input() managers: any[] = [];
  @Input() showActions: boolean = true;
  @Input() selectable: boolean = false; // Enable selection mode
  @Input() columns: any[] = [
    { field: 'name', header: 'الاسم' },
    { field: 'email', header: 'البريد الإلكتروني' },
    { field: 'phoneNumber', header: 'رقم الجوال' },
  ];
  
  @Output() editManager = new EventEmitter<any>();
  @Output() deleteManager = new EventEmitter<any>();
  @Output() viewManager = new EventEmitter<any>();
  @Output() selectionChange = new EventEmitter<any>();

  selectedManager: any = null;
  disabled = false;

  // ControlValueAccessor implementation
  private onChange: (value: any) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: any): void {
    this.selectedManager = value;
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onSelect(manager: any): void {
    if (!this.disabled && this.selectable) {
      this.selectedManager = manager;
      this.onChange(manager?.id);
      this.onTouched();
      this.selectionChange.emit(manager);
    }
  }

  onEdit(manager: any): void {
    this.editManager.emit(manager);
  }

  onDelete(manager: any): void {
    this.deleteManager.emit(manager);
  }

  onView(manager: any): void {
    this.viewManager.emit(manager);
  }
}
