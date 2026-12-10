import { Component } from '@angular/core';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-host-venue-accordion',
  imports: [TableModule],
  templateUrl: './host-venue-accordion.component.html',
  styleUrl: './host-venue-accordion.component.scss'
})
export class HostVenueAccordionComponent {
  attendance: any[] = [];
 ngOnInit() {
    this.attendance = [{}];
  }
}
