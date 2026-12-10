import { Component, inject, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { CancelRequestSummaryComponent } from '@/features/pages/meeting/cancel-service/cancel-request-summary/cancel-request-summary.component';
import { ActivatedRoute } from '@angular/router';
import { ModelDetails } from '@features/pages/meeting/cancel-service/cancel-request-data/cancel-request-data.component';
import { ForumPreview } from '@shared/models/features/summit/forum/forum-preview';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
@Component({
  selector: 'app-forum-cancel-request-summary',
  imports: [CancelRequestSummaryComponent],
  templateUrl: './forum-cancel-request-summary.component.html',
  styleUrl: './forum-cancel-request-summary.component.scss',
})
export class ForumCancelRequestSummaryComponent implements OnInit, FormWizardStepComponent {
  private route = inject(ActivatedRoute);
  forumDetails!: ForumPreview;

  ngOnInit(): void {
    this.initRouteData();
  }

  form!: FormGroup;
  stepper!: StepperApi;
  ModelDetails!: ModelDetails;
  private getCountPeople(details = this.forumDetails): number {
    const local = Number(details?.localAttendeesNumber ?? 0);
    const international = Number(details?.internationalAttendeesNumber ?? 0);

    return local + international || 0;
  }

  private initRouteData(): void {
    this.forumDetails = this.route.snapshot.data['forumDetails'] as ForumPreview;
    this.ModelDetails = {
      nameAr: this.forumDetails?.nameAr || '',
      nameEn: this.forumDetails?.nameEn || '',
      shortName: this.forumDetails.shortName || '',
      issueDateGregorian: this.forumDetails.issueDateGregorian || null,
      dueDateGregorian: this.forumDetails.dueDateGregorian || null,
      cityAr: this.forumDetails.cityNameAr || '',
      cityEn: this.forumDetails.cityNameEn || '',
      locationAr: this.forumDetails.locationNameAr || '',
      locationEn: this.forumDetails.locationNameEn || '',
      isTemporaryLocation: this.forumDetails.isLocationCategoryPermenant === false,
      countPepole: this.getCountPeople() || 0,
      fKServiceId: this.forumDetails.fkServiceId,
      parentRequestNumber: this.forumDetails.requestNumber || '',
      isLocalEvent: this.forumDetails?.isLocalEvent,
      requestFees: SERVICE_FEES_ENUM.CANCELLATION,
    };
  }
}
