import { Commercial } from '../../../../../../../shared/models/features/exhibition/commercial/commercial';
import { Component, inject, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { CancelRequestSummaryComponent } from '@/features/pages/meeting/cancel-service/cancel-request-summary/cancel-request-summary.component';
import { ActivatedRoute } from '@angular/router';
import { ModelDetails } from '@features/pages/meeting/cancel-service/cancel-request-data/cancel-request-data.component';
import { CommercialPreview } from '@shared/models/features/exhibition/commercial/commercial-preview';
import { SummitPreview } from '@shared/models/features/summit/summit-shared-model/summit-preivew';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
@Component({
  selector: 'app-seminar-cancel-request-summary',
  imports: [CancelRequestSummaryComponent],
  templateUrl: './seminar-cancel-request-summary.component.html',
  styleUrl: './seminar-cancel-request-summary.component.scss',
})
export class SeminarCancelRequestSummaryComponent implements OnInit, FormWizardStepComponent {
  private route = inject(ActivatedRoute);
  seminarDetails!: SummitPreview;

  ngOnInit(): void {
    this.initRouteData();
  }

  form!: FormGroup;
  stepper!: StepperApi;
  ModelDetails!: ModelDetails;
  private getCountPeople(details = this.seminarDetails): number {
    const local = Number(details?.localAttendeesNumber ?? 0);
    const international = Number(details?.internationalAttendeesNumber ?? 0);

    return local + international || 0;
  }

  private initRouteData(): void {
    this.seminarDetails = this.route.snapshot.data['seminarDetails'] as SummitPreview;
    console.log('seminarDetails', this.seminarDetails);
    this.ModelDetails = {
      nameAr: this.seminarDetails?.nameAr || '',
      nameEn: this.seminarDetails?.nameEn || '',
      shortName: this.seminarDetails.shortName || '',
      issueDateGregorian: this.seminarDetails.issueDateGregorian || null,
      dueDateGregorian: this.seminarDetails.dueDateGregorian || null,
      cityAr: this.seminarDetails.cityNameAr || '',
      cityEn: this.seminarDetails.cityNameEn || '',
      locationAr: this.seminarDetails.locationNameAr || '',
      locationEn: this.seminarDetails.locationNameEn || '',
      isTemporaryLocation: this.seminarDetails.isLocationCategoryPermenant === false,
      countPepole: this.getCountPeople() || 0,
      fKServiceId: this.seminarDetails.fkServiceId,
      parentRequestNumber: this.seminarDetails.requestNumber || '',
      isLocalEvent: this.seminarDetails?.isLocalEvent,
      requestFees: SERVICE_FEES_ENUM.FORUM_TRADE,
    };
  }
}
