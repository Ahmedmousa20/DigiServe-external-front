import { Component, inject, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { CancelRequestSummaryComponent } from '@/features/pages/meeting/cancel-service/cancel-request-summary/cancel-request-summary.component';
import { ActivatedRoute } from '@angular/router';
import { ModelDetails } from '@features/pages/meeting/cancel-service/cancel-request-data/cancel-request-data.component';
import { ConsumptivePreview } from '@shared/models/features/exhibition/consumptive/consumptive-preview';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
@Component({
  selector: 'app-consumptive-cancel-request-summary',
  imports: [CancelRequestSummaryComponent],
  templateUrl: './consumptive-cancel-request-summary.component.html',
  styleUrl: './consumptive-cancel-request-summary.component.scss',
})
export class ConsumptiveCancelRequestSummaryComponent implements OnInit, FormWizardStepComponent {
  private route = inject(ActivatedRoute);
  consumptiveDetails!: ConsumptivePreview;

  ngOnInit(): void {
    this.initRouteData();
  }

  form!: FormGroup;
  stepper!: StepperApi;
  ModelDetails!: ModelDetails;
  private getCountPeople(details = this.consumptiveDetails): number {
    const local = Number(details?.localAttendeesNumber ?? 0);
    const international = Number(details?.internationalAttendeesNumber ?? 0);

    return local + international || 0;
  }

  private initRouteData(): void {
    this.consumptiveDetails = this.route.snapshot.data['consumptiveDetails'] as ConsumptivePreview;
    console.log(this.consumptiveDetails);
    this.ModelDetails = {
      nameAr: this.consumptiveDetails?.nameAr || '',
      nameEn: this.consumptiveDetails?.nameEn || '',
      shortName: this.consumptiveDetails.shortName || '',
      issueDateGregorian: this.consumptiveDetails.issueDateGregorian || null,
      dueDateGregorian: this.consumptiveDetails.dueDateGregorian || null,
      cityAr:this.consumptiveDetails.cityNameAr || '',
      cityEn:this.consumptiveDetails.cityNameEn || '',
      locationAr:  this.consumptiveDetails.hostPlaceAr || '',
      locationEn:  this.consumptiveDetails.hostPlaceEn || '',
      countPepole: this.getCountPeople() || 0,
      fKServiceId: this.consumptiveDetails.fkServiceId,
      parentRequestNumber: this.consumptiveDetails.requestNumber || '',
      requestFees: SERVICE_FEES_ENUM.CANCELLATION,
    };
  }
}
