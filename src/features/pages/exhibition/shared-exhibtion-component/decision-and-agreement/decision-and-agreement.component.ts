import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-decision-and-agreement',
  imports: [TranslateModule , CommonModule],
  templateUrl: './decision-and-agreement.component.html',
  styleUrl: './decision-and-agreement.component.scss',
})
export class DecisionAndAgreementComponent {
  @Input() data: any | null = null;
}
