import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-meeting-modification-terms-approval',
  imports: [TranslatePipe, AccordionModule, TableModule, CommonModule],
  templateUrl: './meeting-modification-terms-approval.component.html',
  styleUrl: './meeting-modification-terms-approval.component.scss',
})
export class MeetingModificationTermsApprovalComponent {
  @Input() data: any | null = null;
}
