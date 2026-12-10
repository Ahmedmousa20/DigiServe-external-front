import { Component } from '@angular/core';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-requests-modification-and-related-requests-tab',
  imports: [TableModule],
  templateUrl: './requests-modification-and-related-requests-tab.component.html',
  styleUrl: './requests-modification-and-related-requests-tab.component.scss'
})
export class RequestsModificationAndRelatedRequestsTabComponent {
  attendance: any[] = [];
  ngOnInit(): void {
    this.attendance = [
      {
        // properties here
      }
    ];
  }
}
