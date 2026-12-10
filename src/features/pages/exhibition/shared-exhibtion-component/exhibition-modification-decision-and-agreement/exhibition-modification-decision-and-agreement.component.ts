import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-exhibition-modification-decision-and-agreement',
  imports: [TranslatePipe, AccordionModule, TableModule , CommonModule],
  templateUrl: './exhibition-modification-decision-and-agreement.component.html',
  styleUrl: './exhibition-modification-decision-and-agreement.component.scss',
})
export class ExhibitionModificationDecisionAndAgreementComponent {
  @Input() data: any | null = null;
}
