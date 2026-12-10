import { Component, inject, OnInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { CancelRequestSummaryComponent } from '@/features/pages/meeting/cancel-service/cancel-request-summary/cancel-request-summary.component';
import { ActivatedRoute } from '@angular/router';
import { ModelDetails } from '@features/pages/meeting/cancel-service/cancel-request-data/cancel-request-data.component';
import { InternshipDetails } from '@shared/models/features/internship/internship-details';
import { SERVICE_FEES_ENUM } from '@core/enums/service-fees-enum';
@Component({
  selector: 'app-internship-cancel-request-summary',
  imports: [CancelRequestSummaryComponent],
  templateUrl: './internship-cancel-request-summary.component.html',
  styleUrl: './internship-cancel-request-summary.component.scss',
})
export class InternshipCancelRequestSummaryComponent implements OnInit, FormWizardStepComponent {
  private route = inject(ActivatedRoute);
  internshipDetails!: InternshipDetails;
  ngOnInit(): void {
    this.initRouteData();
  }

  form!: FormGroup;
  stepper!: StepperApi;
  ModelDetails!: ModelDetails;
  private initRouteData(): void {
    this.internshipDetails = this.route.snapshot.data['internshipDetails'].data
      .items[0] as InternshipDetails;
    this.ModelDetails = {
      nameAr: this.internshipDetails.nameAr || '',
      nameEn: this.internshipDetails.nameEn || '',
      shortName: this.internshipDetails.shortName || '',
      issueDateGregorian: this.internshipDetails.issueDateGregorian || '',
      dueDateGregorian: this.internshipDetails.dueDateGregorian || '',
      cityAr: this.internshipDetails?.city?.subLookupAr || '',
      cityEn: this.internshipDetails?.city?.subLookupEn || '',
      locationAr: this.internshipDetails?.location?.nameAr || '',
      locationEn: this.internshipDetails?.location?.nameEn || '',
      countPepole: this.internshipDetails.amountOfRentedArea || 0,
      requestFees: 0,
    };
  }
}
