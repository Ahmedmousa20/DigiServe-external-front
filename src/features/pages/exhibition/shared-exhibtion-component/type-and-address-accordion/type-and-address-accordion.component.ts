import { Component } from '@angular/core';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-type-and-address-accordion',
  imports: [TableModule],
  templateUrl: './type-and-address-accordion.component.html',
  styleUrl: './type-and-address-accordion.component.scss'
})
export class TypeAndAddressAccordionComponent {
  attendance: any[] = [];
  ngOnInit() {
      this.attendance = [{}];
  }
}
