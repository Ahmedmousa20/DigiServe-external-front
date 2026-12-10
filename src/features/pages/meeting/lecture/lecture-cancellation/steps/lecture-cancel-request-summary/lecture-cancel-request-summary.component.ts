import { Component, inject, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { CancelRequestSummaryComponent } from '@/features/pages/meeting/cancel-service/cancel-request-summary/cancel-request-summary.component';
import { ActivatedRoute } from '@angular/router';
import { ModelDetails } from '@features/pages/meeting/cancel-service/cancel-request-data/cancel-request-data.component';
import { LectureDetails } from '@shared/models/features/Lecture/lectureDetails';
@Component({
  selector: 'app-lecture-cancel-request-summary',
  imports: [CancelRequestSummaryComponent],
  templateUrl: './lecture-cancel-request-summary.component.html',
  styleUrl: './lecture-cancel-request-summary.component.scss',
})
export class LectureCancelRequestSummaryComponent implements OnInit, FormWizardStepComponent {
  private route = inject(ActivatedRoute);
  lectureDetails!: LectureDetails;
  ngOnInit(): void {
    this.initRouteData();
  }

  form!: FormGroup;
  stepper!: StepperApi;
  ModelDetails!: ModelDetails;
  private getCountPeople(details = this.lectureDetails): number {
    const local = Number(details?.meetingRequestCategoryAndAddressModel?.localAttendeesNumber ?? 0);
    const international = Number(
      details?.meetingRequestCategoryAndAddressModel?.internationalAttendeesNumber ?? 0
    );

    return local + international || 0;
  }

  private initRouteData(): void {
    this.lectureDetails = this.route.snapshot.data['lectureDetails'].lecture;
    console.log(this.lectureDetails);

    console.log(this.lectureDetails.applicationInboxRequest.fkServiceId);
    this.ModelDetails = {
      nameAr: this.lectureDetails?.meetingRequestDataModel.nameAr || '',
      nameEn: this.lectureDetails?.meetingRequestDataModel.nameEn || '',
      shortName: this.lectureDetails.lectureDate || '',
      lectureDate: this.lectureDetails.lectureDate || null,
      issueDateGregorian: this.lectureDetails.lectureDate || undefined,
      dueDateGregorian: this.lectureDetails.lectureDate || undefined,
      cityAr: this.lectureDetails?.meetingRequestDetails?.city?.subLookupAr || '',
      cityEn: this.lectureDetails?.meetingRequestDetails?.city?.subLookupEn || '',
      locationAr: this.lectureDetails?.meetingRequestDetails?.region?.lookupAr || '',
      locationEn: this.lectureDetails?.meetingRequestDetails?.region?.lookupEn || '',
      countPepole: this.getCountPeople() || 0,
      // fKServiceId: this.lectureDetails.applicationInboxRequest.fKServiceId,
      fKServiceId: this.lectureDetails.applicationInboxRequest.fkServiceId,
      parentRequestNumber: this.lectureDetails.requestNumber || '',
      requestFees: 0,
    };
  }
}
