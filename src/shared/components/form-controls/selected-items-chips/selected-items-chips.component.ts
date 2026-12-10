import { Component, Input, Output, EventEmitter, OnInit, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';

export interface SelectableItem {
  id?: any;
  [key: string]: any; // Allow any additional properties
}

@Component({
  selector: 'app-selected-items-chips',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './selected-items-chips.component.html',
  styleUrl: './selected-items-chips.component.scss'
})
export class SelectedItemsChipsComponent implements OnInit, OnChanges {
  @Input() value: any[] = []; // Current form control value
  @Input() allItems: SelectableItem[] = [];
  @Input() displayProperty: string = 'name'; // Property to display in chips
  @Input() valueProperty: string = 'id'; // Property used as value
  @Input() labelTranslationKey?: string; // Optional translation key for label
  @Input() emptyMessage: string = 'No items selected'; // Message when no items selected
  @Input() chipClass: string = 'px-3 py-1 rounded-full border border-[var(--border-sky)] bg-[var(--bg-ice-blue)] flex gap-2 items-center text-[var(--color-royal)] font-medium cursor-pointer hover:bg-[var(--bg-sky-light)] transition-colors';
  @Input() storeAsObjects: boolean = false; // If true, stores objects instead of IDs
  @Input() hideWhenEmpty: boolean = true; // Hide component when no items selected
  @Input() showHeader: boolean = true; // Show/hide header section
  @Input() headerClass: string = 'text-sm font-normal text-[var(--color-slate-light)] whitespace-nowrap'; // Header styling
  @Input() containerClass: string = 'flex flex-wrap gap-6 mt-4'; // Container styling for chips
  @Input() emptyMessageClass: string = 'text-sm text-[var(--color-smoke)] italic'; // Empty message styling

  @Output() valueChange = new EventEmitter<any[]>();
  @Output() itemRemoved = new EventEmitter<SelectableItem>();

  selectedItems: SelectableItem[] = [];

  get shouldShow(): boolean {
    return !this.hideWhenEmpty || this.selectedItems.length > 0;
  }

  ngOnInit() {
    this.updateSelectedItems();
  }

  ngOnChanges(changes: SimpleChanges) {
    if (changes['value'] || changes['allItems']) {
      this.updateSelectedItems();
    }
  }

  /**
   * Update selected items based on current value
   */
  private updateSelectedItems() {
    if (!this.value || !Array.isArray(this.value) || !this.allItems.length) {
      this.selectedItems = [];
      return;
    }

    if (this.storeAsObjects) {
      // Value contains objects, use them directly
      this.selectedItems = this.value;
    } else {
      // Value contains IDs, find corresponding objects
      this.selectedItems = this.allItems.filter(item => {
        const itemValue = item[this.valueProperty];
        return this.value.includes(itemValue);
      });
    }
  }

  /**
   * Remove an item from selection
   */
  removeItem(item: SelectableItem) {
    let updatedValue: any[];

    if (this.storeAsObjects) {
      // Remove the object from the array
      const itemValue = item[this.valueProperty];
      updatedValue = this.value.filter((obj: any) => 
        obj[this.valueProperty] !== itemValue
      );
    } else {
      // Remove the ID from the array
      const itemValue = item[this.valueProperty];
      updatedValue = this.value.filter((value: any) => 
        value !== itemValue
      );
    }
    
    // Emit the change
    this.valueChange.emit(updatedValue);
    this.itemRemoved.emit(item);
  }

  /**
   * Get display text for an item
   */
  getDisplayText(item: SelectableItem): string {
    return item[this.displayProperty] || item.toString();
  }

  /**
   * TrackBy function for ngFor performance
   */
  trackByFn(index: number, item: SelectableItem): any {
    const itemValue = item[this.valueProperty];
    return itemValue !== undefined ? itemValue : index;
  }
}