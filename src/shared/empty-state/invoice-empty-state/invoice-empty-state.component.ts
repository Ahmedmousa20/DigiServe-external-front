import { Component } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-invoice-empty-state',
  imports: [TranslateModule],
  templateUrl: './invoice-empty-state.component.html',
  styleUrl: './invoice-empty-state.component.scss',
})
export class InvoiceEmptyStateComponent {}
