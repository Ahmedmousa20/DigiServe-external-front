import { GlobalFileUploadService } from '@core/services/shared/file-upload.service';
import { CommonModule } from '@angular/common';
import { FormControl, Validators } from '@angular/forms';
import { FileUploadModel } from '@shared/models/shared/file-upload.model';
import { ChangeDetectorRef, Component, inject, Input, OnInit } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { CancellationDetails } from '@shared/models/features/workshop/Cancellation/forms/Cancellation-details';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { ServiceAttachment } from '@shared/models/features/workshop/forms';
import { FileUploadComponent, FileUploadService } from '@shared/file-upload';
import { TranslateModule } from '@ngx-translate/core';
import { PaymentSalaryServicesEnum } from '@core/enums/payment-salary-services-enum';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';

export interface ModelDetails {
  nameAr: string | any;
  nameEn: string | any;
  shortName: string | any;
  issueDateGregorian?: string | Date; // ?? Date ?? ??? ????? ?????
  dueDateGregorian?: string | Date;
  cityAr: string | any;
  cityEn: string | any;
  lectureDate?: Date | null;
  locationAr: string | any;
  locationEn: string | any;
  // location: string | any;
  locationCategory?: string | any;
  // temporary-location requests have no venue name, so the summary hides it
  isTemporaryLocation?: boolean;
  countPepole: number | any;
  fKServiceId?: number | any;
  requestNumber?: string | any;
  parentRequestNumber?: string;
  attachmentUrl?: string;
  serviceAttachmentModel?: any;
  requestFees: number;
  // Main request classification; picks the national vs international price.
  isLocalEvent?: boolean;
}

@Component({
  selector: 'app-cancel-request-data',
  imports: [
    CommonModule,
    ReactiveFormsModule,
    ValidationMessagesComponent,
    TranslateModule,
    FileUploadComponent,
  ],
  templateUrl: './cancel-request-data.component.html',
  styleUrl: './cancel-request-data.component.scss',
})
export class CancelRequestDataComponent implements OnInit {
  @Input() form!: FormGroup;
  @Input() ModelDetails!: ModelDetails;
  paymentService = inject(SystemSettingsService);

  isUpdate = false;
  isCreate = false;
  isDraft = false;
  newServiceFees?: number;
  cancellationServiceFees?: number;
  cd = inject(ChangeDetectorRef);

  get Fees() {
    const fkServiceId = this.form?.value?.fKServiceId;
    if (
      fkServiceId === SERVICE_TYPE_ENUM.WORKSHOP ||
      fkServiceId === SERVICE_TYPE_ENUM.INTERNSHIP ||
      fkServiceId === SERVICE_TYPE_ENUM.LECTURE ||
      fkServiceId === SERVICE_TYPE_ENUM.GATHERING
    ) {
      return 0;
    }

    return PaymentSalaryServicesEnum.COMMERCIAL_CANCELLATION;
  }

  private route = inject(ActivatedRoute);
  languageService = inject(LanguageService);

  cancellationDetails?: CancellationDetails;

  private fileUploadService = inject(FileUploadService);
  downloadingIds = new Set<string>();

  ngOnInit(): void {
    this.getPaymentFeesOfService();

    this.initRouteFlags();

    if (!this.form) {
      console.warn('CancelRequestDataComponent: form input is missing');
      return;
    }

    // Make cancellationReason required
    const reasonControl = this.form.get('cancellationReason');
    if (reasonControl) {
      reasonControl.addValidators(Validators.required);
      reasonControl.updateValueAndValidity();
    }

    // Make attachmentUrl required
    const attachmentControl = this.form.get('attachmentUrl');
    if (attachmentControl) {
      attachmentControl.addValidators(Validators.required);
      attachmentControl.updateValueAndValidity();
    }

    if (!this.ModelDetails) {
      console.warn('CancelRequestDataComponent: ModelDetails input is missing');
      return;
    }

    if (this.isCreate) {
      this.createRequest();
    } else if (this.isUpdate) {
      // حاول تجيب الداتا من الـ resolver بأمان
      const resolved = this.route.snapshot.data['CancellationDetails']?.data?.items?.[0];
      console.log(resolved);
      if (!resolved) {
        console.warn('CancelRequestDataComponent: no CancellationDetails data found in resolver');
        this.createRequest(); // fallback على قيم الإنشاء لو حابب
        return;
      }

      this.cancellationDetails = resolved as CancellationDetails;
      this.updateRequest();
    } else if (this.isDraft) {
      this.updateDraftRequest();
      this.createRequest();
    } else {
      // لو لا create ولا update (حالة نادرة)، على الأقل استخدم الـ ModelDetails
      this.createRequest();
    }
  }

  private initRouteFlags(): void {
    const path = this.route.snapshot.routeConfig?.path ?? '';
    console.log(path);

    this.isCreate = path.includes('create');
    this.isUpdate = path.includes('update');
    console.log(this.isUpdate);
  }

  globalFileUploadService = inject(GlobalFileUploadService);

  get ReasonControl() {
    return this.form.get('cancellationReason') as FormControl;
    // this.isDraft = path.includes('draft');
  }

  get AttachmentControl() {
    return this.form.get('attachmentUrl') as FormControl;
  }

  private createRequest(): void {
    this.form.patchValue({
      parentRequestNumber: this.ModelDetails.parentRequestNumber,
      fKServiceId: this.ModelDetails.fKServiceId,
      shortName: this.ModelDetails.shortName,
      nameAr: this.ModelDetails.nameAr,
      nameEn: this.ModelDetails.nameEn,
    });
    console.log(this.form.value);
  }

  private updateRequest(): void {
    // أولاً: لو عايز تعيد نفس قيم الـ ModelDetails
    this.createRequest();
    console.log(this.cancellationDetails);

    if (!this.cancellationDetails) return;
    // ثم: عدّل / أضف قيم خاصة بالـ Cancellation
    this.form.patchValue({
      // cancellationReason: this.cancellationDetails.cancellationReason,
      requestNumber: this.cancellationDetails.requestNumber,
      // attachmentUrl: this.cancellationDetails.attachmentUrl,
      // لو عندك تشيك بوكسات في الفورم:
      financialFeesApproval: this.cancellationDetails.financialFeesApproval,
      informationCorrectApproval: this.cancellationDetails.informationCorrectApproval,
      conditionsAndTermsApproval: this.cancellationDetails.conditionsAndTermsApproval,
    });
  }
  private updateDraftRequest(): void {
    const draft = this.route.snapshot.data['draftDetails'];
    this.form.patchValue({
      // cancellationReason: draft.cancellationGeneralDataModel.cancellationReason,
      // attachmentUrl: draft.cancellationGeneralDataModel.attachmentUrl,
    });
  }
  getArAndEnProprety(item: any, baseProperty: string) {
    var result = this.languageService.getPropretyArAndEnDynamic(item, baseProperty);
    return result;
  }

  getPaymentFeesOfService(): void {
    debugger;
    if (!this.ModelDetails.fKServiceId) return;
    this.paymentService.getServicePriceByServiceId(this.ModelDetails.fKServiceId, this.ModelDetails.isLocalEvent ?? false).subscribe({
      next: (servicePrice) => {
        this.newServiceFees = servicePrice.new;
        this.cancellationServiceFees = servicePrice.cancellation;
        this.cd.markForCheck();
      },
      error: (error) => {
        console.error('Error loading service price', error);
      },
    });
  }
}
