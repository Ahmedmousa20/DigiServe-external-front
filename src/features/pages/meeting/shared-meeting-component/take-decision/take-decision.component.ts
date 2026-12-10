import { Component } from '@angular/core';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';

@Component({
  selector: 'app-take-decision',
  imports: [Textarea,Select],
  templateUrl: './take-decision.component.html',
  styleUrl: './take-decision.component.scss'
})
export class TakeDecisionComponent {

}
