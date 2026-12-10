import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
interface type {
  name: string;
  value: 'دائم' | 'مؤقت';
}
@Component({
  selector: 'app-host-venue',
  imports: [Select, InputNumber, InputText, TableModule, FormsModule],
  templateUrl: './host-venue.component.html',
  styleUrl: './host-venue.component.scss',
})
export class HostVenueComponent {
  attendance: any[] = [];
  types: type[] | undefined;
  selectedType: type | undefined;

  // Option A: computed boolean (no extra state)
  get isPermanent(): boolean {
    return this.selectedType?.value === 'دائم';
  }

  ngOnInit() {
    this.attendance = [{}];
    this.types = [
      { name: 'دائم', value: 'دائم' },
      { name: 'مؤقت', value: 'مؤقت' },
    ];
  }
}
