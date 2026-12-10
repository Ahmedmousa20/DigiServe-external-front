import { TranslateModule } from '@ngx-translate/core';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-generic-astric',
  imports: [TranslateModule],
  templateUrl: './generic-astric.component.html',
  styleUrl: './generic-astric.component.scss',
})
export class GenericAstricComponent {
  @Input() labelKey!: string;

  @Input() required = false;

  @Input() for?: string;
  @Input() extraClass: string = ''; // default empty
}
