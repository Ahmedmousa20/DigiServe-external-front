import { ChangeDetectorRef, Component, inject, Input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ModelDetails } from '../cancel-request-data/cancel-request-data.component';
import { CommonModule } from '@angular/common';
import { TranslateModule } from '@ngx-translate/core';
import { ActivatedRoute, Router } from '@angular/router';
import { CancellationDetails } from '@shared/models/features/workshop/Cancellation/forms/Cancellation-details';
import { TermsConditionsModalService } from '@shared/services/terms-conditions-modal.service';
import { PaymentSalaryServicesEnum } from '@core/enums/payment-salary-services-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';

@Component({
  selector: 'app-cancel-request-summary',
  imports: [CommonModule, TranslateModule, ReactiveFormsModule, ValidationMessagesComponent],
  templateUrl: './cancel-request-summary.component.html',
  styleUrl: './cancel-request-summary.component.scss',
})
export class CancelRequestSummaryComponent {
  isUpdate = false;
  isCreate = false;
  isDraft = false;
  Fees: number = PaymentSalaryServicesEnum.COMMERCIAL_CANCELLATION;

  private route = inject(ActivatedRoute);
  languageService = inject(LanguageService);

  cancellationDetails?: CancellationDetails;
  paymentService = inject(SystemSettingsService);

  serviceFees?: number;
  cd = inject(ChangeDetectorRef);

  constructor(
    private termsModalService: TermsConditionsModalService,
    private router: Router
  ) {}
  @Input() form!: FormGroup;
  @Input() ModelDetails!: ModelDetails;
  ngOnInit(): void {
    this.getPaymentFeesOfService()
    this.initRouteFlags();

    if (this.isUpdate) {
      // حاول تجيب الداتا من الـ resolver بأمان
      const resolved = this.route.snapshot.data['CancellationDetails']?.data?.items?.[0];
      if (resolved) {
        this.cancellationDetails = resolved as CancellationDetails;
        this.updateRequest();
      }
    } else if (this.isDraft) {
      this.updateDraftRequest();
    }
    if (
      this.router.url.includes('internship') ||
      this.router.url.includes('internship-v1') ||
      this.router.url.includes('workshop-v1') ||
      this.router.url.includes('workshop') ||
      this.router.url.includes('gathering-v1') ||
      this.router.url.includes('gathering')
    ) {
      this.Fees = 0;
    }
  }

  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }

  private initRouteFlags(): void {
    const path = this.route.snapshot.routeConfig?.path ?? '';
    this.isCreate = path.includes('create');
    this.isUpdate = path.includes('update');
    this.isDraft = path.includes('draft');
  }

  private updateRequest(): void {
    // أولاً: لو عايز تعيد نفس قيم الـ ModelDetails

    if (!this.cancellationDetails) return;

    // ثم: عدّل / أضف قيم خاصة بالـ Cancellation
    this.form.patchValue({
      financialFeesApproval: this.cancellationDetails.financialFeesApproval,
      informationCorrectApproval: this.cancellationDetails.informationCorrectApproval,
      conditionsAndTermsApproval: this.cancellationDetails.conditionsAndTermsApproval,
    });
  }
  private updateDraftRequest(): void {
    const draft = this.route.snapshot.data['draftDetails'];
    console.log(draft);

    this.form.patchValue({
      financialFeesApproval: draft.meetingRequestApprovalModel.financialFeesApproval,
      informationCorrectApproval: draft.meetingRequestApprovalModel.informationCorrectApproval,
      conditionsAndTermsApproval: draft.meetingRequestApprovalModel.conditionsAndTermsApproval,
    });
  }
  openTermsAndConditions(event: Event): void {
    event.preventDefault();
    event.stopPropagation();

    this.termsModalService.openTermsModal().subscribe((result) => {
      // Set form value directly to the modal result (true if accepted, false/undefined if cancelled)
      this.form.get('conditionsAndTermsApproval')?.setValue(!!result);
    });
  }
  getArAndEnProprety(item: any, baseProperty: string) {
    return this.languageService.getPropretyArAndEnDynamic(item, baseProperty);
  }

  getPaymentFeesOfService(): void {
    debugger;
    if (!this.ModelDetails?.fKServiceId) return;
    this.paymentService
      .getServicePriceByServiceId(this.ModelDetails?.fKServiceId, this.ModelDetails?.isLocalEvent ?? false)
      .subscribe({
        next: (servicePrice) => {
          this.serviceFees = servicePrice.cancellation;
          this.cd.markForCheck();
        },
        error: (error) => {
          console.error('Error loading service price', error);
        },
      });
  }
}
