import { DatePipe } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { InvoiceEmptyStateComponent } from '@shared/empty-state/invoice-empty-state/invoice-empty-state.component';

@Component({
  selector: 'app-pill-payment-tab',
  standalone: true,
  imports: [TranslateModule, DatePipe, InvoiceEmptyStateComponent],
  templateUrl: './pill-payment-tab.component.html',
  styleUrl: './pill-payment-tab.component.scss',
})
export class PillPaymentTabComponent {
  @Input() invoice?: any;
}
