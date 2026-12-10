import { Component, inject, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { CancelRequestSummaryComponent } from '@/features/pages/meeting/cancel-service/cancel-request-summary/cancel-request-summary.component';
import { ActivatedRoute } from '@angular/router';
import { WorkShopDetails } from '@shared/models/features/workshop/workshop-details';
import { ModelDetails } from '@features/pages/meeting/cancel-service/cancel-request-data/cancel-request-data.component';
@Component({
  selector: 'app-workshop-cancel-request-summary',
  imports: [CancelRequestSummaryComponent],
  templateUrl: './workshop-cancel-request-summary.component.html',
  styleUrl: './workshop-cancel-request-summary.component.scss',
})
export class WorkshopCancelRequestSummaryComponent implements OnInit, FormWizardStepComponent {
  private route = inject(ActivatedRoute);
  workshopDetails!: WorkShopDetails;
  ngOnInit(): void {
    this.initRouteData();
  }

  form!: FormGroup;
  stepper!: StepperApi;
  ModelDetails!: ModelDetails;
  private initRouteData(): void {
    this.workshopDetails = this.route.snapshot.data['workshopDetails'].data
      .items[0] as WorkShopDetails;
    this.ModelDetails = {
      nameAr: this.workshopDetails.nameAr || '',
      nameEn: this.workshopDetails.nameEn || '',
      shortName: this.workshopDetails.shortName || '',
      issueDateGregorian: this.workshopDetails.issueDateGregorian || '',
      dueDateGregorian: this.workshopDetails.dueDateGregorian || '',
      cityAr: this.workshopDetails?.city?.subLookupAr || '',
      cityEn: this.workshopDetails?.city?.subLookupEn || '',
      locationAr: this.workshopDetails?.location?.nameAr || '',
      locationEn: this.workshopDetails?.location?.nameEn || '',
      countPepole: this.workshopDetails.amountOfRentedArea || 0,
      requestFees: 0,
    };
  }
}
