import { Invoice } from '@features/payment/invoice';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { CommonModule } from '@angular/common';
import { Component, inject, Input, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { InformativePreview } from '@shared/models/features/exhibition/informative/informative-preview';

@Component({
  selector: 'app-pill-payment-tab',
  imports: [CommonModule, TranslateModule],
  templateUrl: './pill-payment-tab.component.html',
  styleUrl: './pill-payment-tab.component.scss',
})
export class PillPaymentTabComponent implements OnInit {
  // @Input() InformativeData: Informative | InformativePreview | undefined;
  @Input() invoice!: Invoice | null | undefined;
  private route = inject(ActivatedRoute);

  ngOnInit(): void {
    // console.log('InformativeData in PillPaymentTabComponent', this.InformativeData);
    console.log(this.invoice);
  }
}
