import { TranslateModule } from '@ngx-translate/core';
import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { MeetingRequestApprovalReadModel } from '@shared/models/features/workshop/workhop/meeting-request-approval-readmodel';

@Component({
  selector: 'app-decision-and-agreement',
  standalone: true,
  imports: [CommonModule, TranslateModule],
  templateUrl: './decision-and-agreement.component.html',
  styleUrl: './decision-and-agreement.component.scss',
})
export class DecisionAndAgreementComponent {
  @Input() value?: MeetingRequestApprovalReadModel;
}
