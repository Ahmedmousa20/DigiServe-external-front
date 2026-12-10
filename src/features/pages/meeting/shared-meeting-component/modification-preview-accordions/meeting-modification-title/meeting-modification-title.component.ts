import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-meeting-modification-title',
  imports: [TranslatePipe, AccordionModule, TableModule, CommonModule],
  templateUrl: './meeting-modification-title.component.html',
  styleUrl: './meeting-modification-title.component.scss',
})
export class MeetingModificationTitleComponent {
  @Input() data: any | null = null;
}
