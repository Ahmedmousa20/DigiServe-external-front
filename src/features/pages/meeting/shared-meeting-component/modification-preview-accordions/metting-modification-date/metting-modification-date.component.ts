import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-metting-modification-date',
  imports: [TranslatePipe, AccordionModule, TableModule, CommonModule],
  templateUrl: './metting-modification-date.component.html',
  styleUrl: './metting-modification-date.component.scss',
})
export class MettingModificationDateComponent {
  @Input() data: any | null = null;
}
