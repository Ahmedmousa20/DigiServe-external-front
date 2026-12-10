import { Component, inject, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { CancelRequestSummaryComponent } from "@/features/pages/meeting/cancel-service/cancel-request-summary/cancel-request-summary.component";
import { ActivatedRoute } from '@angular/router';
import { GatheringDetails } from '@shared/models/features/gathering/gathering-details';
import { ModelDetails } from '@/features/pages/meeting/cancel-service/cancel-request-data/cancel-request-data.component';
@Component({
  selector: 'app-gathering-cancel-request-summary',
  imports: [CancelRequestSummaryComponent],
  templateUrl: './gathering-cancel-request-summary.component.html',
  styleUrl: './gathering-cancel-request-summary.component.scss'
})
export class GatheringCancelRequestSummaryComponent implements OnInit, FormWizardStepComponent {
  private route = inject(ActivatedRoute);
  gatheringDetails!: GatheringDetails;
  ngOnInit(): void {
    this.initRouteData();
  }

  form!: FormGroup;
  stepper!: StepperApi;
  ModelDetails!: ModelDetails;
  private initRouteData(): void {
    this.gatheringDetails = this.route.snapshot.data['gatheringDetails'].data
      .items[0] as GatheringDetails;
    this.ModelDetails = {
      nameAr: this.gatheringDetails.nameAr || '',
      nameEn: this.gatheringDetails.nameEn || '',
      shortName: this.gatheringDetails.shortName || '',
      issueDateGregorian: this.gatheringDetails.issueDateGregorian || '',
      dueDateGregorian: this.gatheringDetails.dueDateGregorian || '',
      cityAr:this.gatheringDetails?.city?.subLookupAr || '',
      cityEn:this.gatheringDetails?.city?.subLookupEn || '',
      locationAr:  this.gatheringDetails?.location?.nameAr || '',
      locationEn:  this.gatheringDetails?.location?.nameEn || '',
      countPepole: this.gatheringDetails.amountOfRentedArea || 0,
      requestFees: 0
    };
  }
}
