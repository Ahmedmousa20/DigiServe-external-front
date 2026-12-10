import { Component, inject, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { CancelRequestSummaryComponent } from '@/features/pages/meeting/cancel-service/cancel-request-summary/cancel-request-summary.component';
import { ActivatedRoute } from '@angular/router';
import { ModelDetails } from '@features/pages/meeting/cancel-service/cancel-request-data/cancel-request-data.component';
import { ConferencePreview } from '@shared/models/features/summit/conference/conference-preview';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
@Component({
  selector: 'app-conference-cancel-request-summary',
  imports: [CancelRequestSummaryComponent],
  templateUrl: './conference-cancel-request-summary.component.html',
  styleUrl: './conference-cancel-request-summary.component.scss',
})
export class ConferenceCancelRequestSummaryComponent implements OnInit, FormWizardStepComponent {
  private route = inject(ActivatedRoute);
  conferenceDetails!: ConferencePreview;

  ngOnInit(): void {
    this.initRouteData();
  }

  form!: FormGroup;
  stepper!: StepperApi;
  ModelDetails!: ModelDetails;
  private getCountPeople(details = this.conferenceDetails): number {
    const local = Number(details?.localAttendeesNumber ?? 0);
    const international = Number(details?.internationalAttendeesNumber ?? 0);

    return local + international || 0;
  }

  private initRouteData(): void {
    this.conferenceDetails = this.route.snapshot.data['conferenceDetails'] as ConferencePreview;
    console.log(this.conferenceDetails);
    this.ModelDetails = {
      nameAr: this.conferenceDetails?.nameAr || '',
      nameEn: this.conferenceDetails?.nameEn || '',
      shortName: this.conferenceDetails.shortName || '',
      issueDateGregorian: this.conferenceDetails.issueDateGregorian || null,
      dueDateGregorian: this.conferenceDetails.dueDateGregorian || null,
      cityAr:this.conferenceDetails.cityNameAr || '',
      cityEn:this.conferenceDetails.cityNameEn || '',
      locationAr:  this.conferenceDetails.locationNameAr || '',
      locationEn:  this.conferenceDetails.locationNameEn || '',
      isTemporaryLocation: this.conferenceDetails.isLocationCategoryPermenant === false,
      countPepole: this.getCountPeople() || 0,
      fKServiceId: this.conferenceDetails.fkServiceId,
      parentRequestNumber: this.conferenceDetails.requestNumber || '',
      isLocalEvent: this.conferenceDetails?.isLocalEvent,
      requestFees: SERVICE_FEES_ENUM.CANCELLATION,
    };
  }
}
