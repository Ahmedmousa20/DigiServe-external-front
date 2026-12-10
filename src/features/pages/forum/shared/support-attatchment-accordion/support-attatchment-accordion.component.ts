import { Component, Input, OnInit } from '@angular/core';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-support-attatchment-accordion',
  imports: [TableModule],
  templateUrl: './support-attatchment-accordion.component.html',
  styleUrl: './support-attatchment-accordion.component.scss',
  standalone: true,
})
export class SupportAttatchmentAccordionComponent {
  @Input() attachments: any[] = [];
  ngOnInit(): void {
    // this.attachments = [
    //   {
    //     // properties here
    //   },
    // ];
  }
}
