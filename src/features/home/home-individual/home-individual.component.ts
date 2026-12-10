import { routes } from './../../../core/routes/app.routes';
import { InquiryStore } from '@core/state/company-inquiry.store';
import { EntityType } from '@shared/models/features/setting/EntityType/entity-type';
import { LanguageService } from '@core/services/shared/language.service';
import { Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import { NgClass } from '@angular/common';
import { LINKED_ACCOUNT_STATUS_ENUM } from '@core/enums/linked-account-status-enum';

@Component({
  selector: 'app-home-individual',
  imports: [TranslateModule, NgClass],
  templateUrl: './home-individual.component.html',
  styleUrl: './home-individual.component.scss',
})
export class HomeIndividualComponent implements OnInit {
  //#region variables
  list: EntityType[] = [];
  /** Linked accounts of the logged-in user, resolved from the server before the page renders. */
  linkedAccounts: LinkedAccount[] = [];
  //#endregion

  //#region injects
  activatedRoute = inject(ActivatedRoute);
  langService = inject(LanguageService);
  inquiryStore = inject(InquiryStore);
  router = inject(Router);

  //#endregion
  ngOnInit() {
    this.list = this.activatedRoute.snapshot.data['list']?.list;
    this.linkedAccounts = this.activatedRoute.snapshot.data['linkedAccounts'] ?? [];
  }
  navigateToRegister(data: any) {
    this.inquiryStore.setDataOfEntityTypeObject(data);
    this.router.navigate([data.link]);
  }

  canApplyOnThisType(entityType: EntityType) {
    // Accounts can carry the entity type as a flat `entityTypeId` (profile/login payloads) or
    // only as a nested `entityType.id` (the account resolved on the pending page) — match both,
    // and likewise for the status.
    return this.linkedAccounts.some(
      (acc) =>
        (acc?.entityTypeId ?? acc?.entityType?.id) === entityType.id &&
        (acc?.statusId ?? acc?.status?.id) != LINKED_ACCOUNT_STATUS_ENUM.CanceledAccount
    );
  }
}
