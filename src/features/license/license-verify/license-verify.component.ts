import { Component, inject, OnInit } from '@angular/core';
import { LicenseNotValidComponent } from '../license-not-valid/license-not-valid.component';
import { LicenseRevokedComponent } from '../license-revoked/license-revoked.component';
import { LicenseUnauthenticatedComponent } from '../license-unauthenticated/license-unauthenticated.component';
import { LicenseVerifiedComponent } from '../license-verified/license-verified.component';
import { ActivatedRoute } from '@angular/router';
import { LICENSE_STATUS_ENUM } from '@core/enums/license-status-enum';
import { ApplicantInboxRequest } from '@shared/models/Services/applicantInboxRequest';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-license-verify',
  standalone: true,
  imports: [
    LicenseVerifiedComponent,
    LicenseNotValidComponent,
    LicenseUnauthenticatedComponent,
    NgIf
  ],
  templateUrl: './license-verify.component.html',
  styleUrl: './license-verify.component.scss'
})
export class LicenseVerifyComponent implements OnInit {
  readonly LicenseStatusEnum = LICENSE_STATUS_ENUM;
  route = inject(ActivatedRoute);
  status?: LICENSE_STATUS_ENUM;
  request?: ApplicantInboxRequest;
  amount?: number;
  ngOnInit(): void {
    const result = this.route.snapshot.data['licenseVerificationResult'];
    this.status = result.data?.status;
    this.request = result.data?.request;
    this.amount = result.data?.amount;
  }
}
