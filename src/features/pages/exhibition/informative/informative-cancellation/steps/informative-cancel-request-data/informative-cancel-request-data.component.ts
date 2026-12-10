import { Component, inject, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import {
  CancelRequestDataComponent,
  ModelDetails,
} from '@features/pages/meeting/cancel-service/cancel-request-data/cancel-request-data.component';
import { ActivatedRoute } from '@angular/router';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { InformativePreview } from '@shared/models/features/exhibition/informative/informative-preview';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
import { CancellationDetails } from '@shared/models/features/workshop/Cancellation/forms/Cancellation-details';

@Component({
  selector: 'app-informative-cancel-request-data',
  imports: [CancelRequestDataComponent],
  templateUrl: './informative-cancel-request-data.component.html',
  styleUrl: './informative-cancel-request-data.component.scss',
})
export class InformativeCancelRequestDataComponent implements OnInit, FormWizardStepComponent {
  private route = inject(ActivatedRoute);
  private languageService = inject(LanguageService);

  form!: FormGroup;
  stepper!: StepperApi;

  informativeDetails!: InformativePreview;
  ModelDetails!: ModelDetails;
  isCreate = false;
  isUpdate = false;
  isDraft = false;
  cancellationDetails?: CancellationDetails;
  draftDetails?: any;

  ngOnInit(): void {
    this.initRouteFlags();
    this.initRouteData();
    this.initFormInitialValuesFromParent();
  }

  private initRouteFlags(): void {
    const path = this.route.snapshot.routeConfig?.path ?? '';
    this.isCreate = path.includes('create');
    this.isUpdate = path.includes('update');
    this.isDraft = path.includes('draft');
  }

  private initRouteData(): void {
    this.informativeDetails = this.route.snapshot.data['modificationContext'] as InformativePreview;
    this.ModelDetails = {
      nameAr: this.informativeDetails?.nameAr || '',
      nameEn: this.informativeDetails?.nameEn || '',
      issueDateGregorian: this.informativeDetails?.issueDateGregorian || '',
      dueDateGregorian: this.informativeDetails?.dueDateGregorian || '',
      cityAr: this.informativeDetails?.cityNameAr || '',
      cityEn: this.informativeDetails?.cityNameEn || '',
      locationAr: this.informativeDetails?.locationNameAr || '',
      locationEn: this.informativeDetails?.locationNameEn || '',
      countPepole:
        (this.informativeDetails?.localAttendeesNumber || 0) +
        (this.informativeDetails?.internationalAttendeesNumber || 0),
      fKServiceId: this.informativeDetails?.fkServiceId || 0,
      parentRequestNumber: this.informativeDetails?.requestNumber || '',
      shortName: '',
      attachmentUrl: this.informativeDetails?.serviceAttachments?.[0]?.attachmentUrl || '',
      requestFees: SERVICE_FEES_ENUM.INFORMATIVE,
    };

    this.cancellationDetails = this.route.snapshot.data['CancellationDetails']?.data?.items?.[0];
    this.draftDetails = this.route.snapshot.data['draftDetails'];
  }

  private initFormInitialValuesFromParent(): void {
    if (!this.form) {
      return;
    }

    if ((this.form as any)._cancelRequestDataInitialized) {
      return;
    }

    this.form.patchValue({
      parentRequestNumber: this.ModelDetails.parentRequestNumber,
      fKServiceId: this.ModelDetails.fKServiceId,
      shortName: this.ModelDetails.shortName,
      nameAr: this.ModelDetails.nameAr,
      nameEn: this.ModelDetails.nameEn,
    });

    if (this.isUpdate && this.cancellationDetails) {
      this.form.patchValue({
        cancellationReason: this.cancellationDetails.cancellationReason,
        requestNumber: this.cancellationDetails.requestNumber,
        financialFeesApproval: this.cancellationDetails.financialFeesApproval,
        informationCorrectApproval: this.cancellationDetails.informationCorrectApproval,
        conditionsAndTermsApproval: this.cancellationDetails.conditionsAndTermsApproval,
        attachmentUrl: this.cancellationDetails.attachmentUrl,
      });
    }

    if (this.isDraft && this.draftDetails?.cancellationGeneralDataModel) {
      this.form.patchValue({
        cancellationReason: this.draftDetails.cancellationGeneralDataModel.cancellationReason,
        attachmentUrl: this.draftDetails.cancellationGeneralDataModel.attachmentUrl,
      });
    }

    (this.form as any)._cancelRequestDataInitialized = true;
  }

  isCurrentLanguageEnglish(): boolean {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  }
}
