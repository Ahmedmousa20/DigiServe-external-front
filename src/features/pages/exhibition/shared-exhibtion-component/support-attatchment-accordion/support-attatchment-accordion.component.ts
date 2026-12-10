import { Component, OnInit } from '@angular/core';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-support-attatchment-accordion',
  imports: [TableModule],
  templateUrl: './support-attatchment-accordion.component.html',
  styleUrl: './support-attatchment-accordion.component.scss'
})
export class SupportAttatchmentAccordionComponent  {
attachments: any[] = [];
 ngOnInit(): void {
  this.attachments = [
    {
      // properties here
    }
  ];
}
}
