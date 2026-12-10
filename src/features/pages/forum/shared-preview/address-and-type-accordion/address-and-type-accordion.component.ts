import { Component } from '@angular/core';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';

@Component({
  selector: 'app-address-and-type-accordion',
  imports: [TabsModule,TableModule],
  templateUrl: './address-and-type-accordion.component.html',
  styleUrl: './address-and-type-accordion.component.scss'
})
export class AddressAndTypeAccordionComponent {
  attendance: any[] = [];
  ngOnInit(): void {
    this.attendance = [{}];
  }
}
