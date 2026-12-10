import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-meeting-modification-edit-reason-type',
  imports: [TranslatePipe, AccordionModule, TableModule, CommonModule],
  templateUrl: './meeting-modification-edit-reason-type.component.html',
  styleUrl: './meeting-modification-edit-reason-type.component.scss',
})
export class MeetingModificationEditReasonTypeComponent {
  @Input() data: any | null = null;
}
