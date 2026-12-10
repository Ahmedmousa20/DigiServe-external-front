import { Component, inject, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { CancelRequestSummaryComponent } from '@features/pages/meeting/cancel-service/cancel-request-summary/cancel-request-summary.component';
import { ModelDetails } from '@features/pages/meeting/cancel-service/cancel-request-data/cancel-request-data.component';
import { ActivatedRoute } from '@angular/router';
import { InformativePreview } from '@shared/models/features/exhibition/informative/informative-preview';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';

@Component({
  selector: 'app-informative-cancel-request-summary',
  imports: [CancelRequestSummaryComponent],
  templateUrl: './informative-cancel-request-summary.component.html',
  styleUrl: './informative-cancel-request-summary.component.scss',
})
export class informativeCancelRequestSummaryComponent implements OnInit, FormWizardStepComponent {
  private route = inject(ActivatedRoute);
  informativeDetails!: any;
  private languageService = inject(LanguageService);
  ngOnInit(): void {
    this.initRouteData();
  }

  form!: FormGroup;
  stepper!: StepperApi;
  ModelDetails!: ModelDetails;
  private initRouteData(): void {
    this.informativeDetails = this.route.snapshot.data['modificationContext'] as InformativePreview;
    this.ModelDetails = {
      nameAr: this.informativeDetails?.nameAr || '',
      nameEn: this.informativeDetails?.nameEn || '',
      issueDateGregorian: this.informativeDetails?.issueDateGregorian || '',
      dueDateGregorian: this.informativeDetails?.dueDateGregorian || '',
      cityAr: this.informativeDetails.cityNameAr || '',
      cityEn: this.informativeDetails.cityNameEn || '',
      locationAr: this.informativeDetails.locationNameAr || '',
      locationEn: this.informativeDetails.locationNameEn || '',
      countPepole:
        (this.informativeDetails?.localAttendeesNumber || 0) +
        (this.informativeDetails?.internationalAttendeesNumber || 0),
      fKServiceId: this.informativeDetails?.fkServiceId || 0,
      parentRequestNumber: this.informativeDetails.requestNumber || '',
      shortName: this.informativeDetails?.shortName || '',
      attachmentUrl: this.informativeDetails?.serviceAttachments?.[0]?.attachmentUrl || '',
      requestFees: SERVICE_FEES_ENUM.CANCELLATION,
    };
    this.form.patchValue({
      parentRequestNumber: this.ModelDetails.parentRequestNumber,
      fKServiceId: this.ModelDetails.fKServiceId,
      shortName: this.ModelDetails.shortName,
      nameAr: this.ModelDetails.nameAr,
      nameEn: this.ModelDetails.nameEn,
    });
  }

  isCurrentLanguageEnglish(): boolean {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  }
}
