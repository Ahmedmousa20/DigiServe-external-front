import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { Component, inject, OnInit, signal, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  BaseStepperHostComponent,
  ConfigStepperComponent,
  StepperApi,
  StepperFooterComponent,
} from '@shared/components/stepper';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { MenuItem } from 'primeng/api';
import { CommonModule } from '@angular/common';
import { Breadcrumb } from 'primeng/breadcrumb';
import { ButtonModule } from 'primeng/button';
import { MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AlertService } from '@core/services/shared/alert.service';
import { lookup } from 'node:dns';
import { dateToTimeOnlyString, timeStringToDate, toDateTime } from '@core/utils/general-helper';
import { EnumService } from '@shared/models/shared/services/process/process.service';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { GenericSummaryModalComponent } from '@shared/generic-summary-modal/generic-summary-modal.component';
import { createCommercialSteps } from './commercial-steps.config';
import { COMMERCIAL_PARTICIPANT_LIST_ERRORS_VISIBLE } from './steps/commercial-preview/commercial-preview.component';
import { Commercial } from '@shared/models/features/exhibition/commercial/commercial';
import { CommercialService } from '@core/services/features/exhibition/commercial-service';
import { StepperReturnedForModificationNotesComponent } from '@shared/stepper-returned-for-modification-notes/stepper-returned-for-modification-notes.component';

@Component({
  selector: 'app-informative',
  imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslateModule,
    StepperReturnedForModificationNotesComponent,
  ],
  templateUrl: './commercial.component.html',
  providers: [
    { provide: COMMERCIAL_PARTICIPANT_LIST_ERRORS_VISIBLE, useFactory: () => signal(false) },
  ],
})
export class CommercialComponent extends BaseStepperHostComponent<Commercial> implements OnInit {
  override form!: FormGroup<any>;
  override model!: Commercial;
  commercialModel = new Commercial();
  @ViewChild('stepperRef') stepper!: StepperApi;

  commercial: Commercial = new Commercial();
  steps: ReturnType<typeof createCommercialSteps>;
  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;
  targetGroupLookup = [];
  participatingEntitiesLookup = [];
  paymentLookup = [];
  mediaCoverageLookup = [];
  hallsModel: any = [];
  isDraft = false;
  isEdit = false;
  isCopy = false;
  requestNumber: string = '';
  private readonly participantListErrorsVisible = inject(COMMERCIAL_PARTICIPANT_LIST_ERRORS_VISIBLE);

  constructor(
    router: Router,
    private fb: FormBuilder,
    private commercialService: CommercialService,
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private dialog: MatDialog
  ) {
    super(router);
    // Set workshop-specific configuration
    this.orientation = 'vertical';
    this.autoSaveKey = 'commercial-registration';
    // Initialize the informative model and ensure sub-models are created
    this.commercial.buildForm(); // This initializes all sub-models
    this.model = this.commercial;

    // Initialize steps with forms
    this.steps = createCommercialSteps(this.fb, this.commercial, this.translate);
  }

  // region draft build
  private syncModelFromStepper(model: Commercial): Commercial {
    const eventDetails =
      this.getStepById('commercial-event-details')?.form?.getRawValue?.() ??
      this.getStepById('commercial-event-details')?.form?.value;

    const eventAttendance =
      this.getStepById('commercial-event-attendance')?.form?.getRawValue?.() ??
      this.getStepById('commercial-event-attendance')?.form?.value;

    const eventDate =
      this.getStepById('commercial-event-date')?.form?.getRawValue?.() ??
      this.getStepById('commercial-event-date')?.form?.value;

    const eventOwner =
      this.getStepById('commercial-event-owner-details')?.form?.getRawValue?.() ??
      this.getStepById('commercial-event-owner-details')?.form?.value;

    const eventLocation =
      this.getStepById('commercial-event-location')?.form?.getRawValue?.() ??
      this.getStepById('commercial-event-location')?.form?.value;

    const eventPreview =
      this.getStepById('commercial-event-preview')?.form?.getRawValue?.() ??
      this.getStepById('commercial-event-preview')?.form?.value;
    const attachments =
      this.getStepById('commercial-attachments')?.form?.getRawValue?.() ??
      this.getStepById('commercial-attachments')?.form?.value;

    const orderSummary =
      this.getStepById('commercial-order-summary')?.form?.getRawValue?.() ??
      this.getStepById('commercial-order-summary')?.form?.value;

    if (eventDetails) Object.assign(model.commercialClassificationAndTitle, eventDetails);
    if (eventAttendance) Object.assign(model.commercialAttendance, eventAttendance);
    if (eventDate) Object.assign(model.commercialDate, eventDate);
    if (eventOwner) Object.assign(model.commercialOwnerAndStaff, eventOwner);
    if (eventLocation) Object.assign(model.commercialPlace, eventLocation);
    if (eventPreview) Object.assign(model.commercialParticipantsData, eventPreview);
    if (attachments) Object.assign(model.serviceAttachmentModel, attachments);
    if (orderSummary) Object.assign(model.termsAndConditionsAgreement, orderSummary);
    // preserve id/requestNumber (سواء draft أو edit)
    const list = this.activatedRoute.snapshot.data['list'];
    const apiModel = (this.isDraft ? list?.draft : list?.commercial) ?? null;

    if (apiModel?.requestNumber) model.requestNumber = apiModel.requestNumber;
    if (apiModel?.id) model.id = apiModel.id;

    return model;
  }

  private preparePayloadForApi(model: Commercial): any {
    const payload: any =
      typeof structuredClone === 'function'
        ? structuredClone(model)
        : JSON.parse(JSON.stringify(model));

    // --- timeFrom/timeTo
    if (payload?.commercialDate) {
      payload.commercialDate.timeFrom = this.safeTime(model.commercialDate?.timeFrom);
      payload.commercialDate.timeTo = this.safeTime(model.commercialDate?.timeTo);
    }

    // informativeAttendance mapping
    const attendance = payload?.commercialAttendance;
    if (attendance) {
      // paymentValue -> string
      if (attendance.paymentValue != null) {
        attendance.paymentValue = String(attendance.paymentValue);
      }
      // target groups
      const tgs = attendance?.commercialTargetGroups;
      if (Array.isArray(tgs)) {
        const hasOther = tgs.some((item: any) => item?.id === 'other');
        if (hasOther) {
          delete attendance.commercialTargetGroups;
        } else {
          attendance.commercialTargetGroups = tgs.map((item: any) => ({
            fkTargetGroup: item?.id,
          }));
        }
      }
    }
    //  halls
    const place = payload?.commercialPlace;
    if (place && Array.isArray(place?.halls)) {
      place.halls = place.halls.map((item: any) => ({
        fkHallId: item?.fkHallId ?? item?.hall?.id ?? item?.id,
      }));
    }

    //  media coverage levels
    const main = payload?.commercialClassificationAndTitle;
    if (payload?.commercialClassificationAndTitle) {
      payload.commercialClassificationAndTitle.service =
        payload.commercialClassificationAndTitle.service?.id;
    }
    // participants
    const targetEntities = payload?.commercialParticipantsData;
    if (Array.isArray(targetEntities?.commercialTargetEntities)) {
      const hasOther = targetEntities.commercialTargetEntities.some(
        (item: any) => item?.id === 'other' || item?.fkTargetEntity === 'other'
      );
      if (hasOther) {
        delete targetEntities.commercialTargetEntities;
      } else {
        targetEntities.commercialTargetEntities = targetEntities.commercialTargetEntities.map(
          (item: any) => ({
            fkTargetEntity: item?.id,
          })
        );
      }
    }

    if (main && Array.isArray(main?.commercialMediaCoverageLevels)) {
      main.commercialMediaCoverageLevels = main.commercialMediaCoverageLevels.map((item: any) => ({
        fkMediaCoverageLevel: item?.id,
      }));
    }
    // if (Array.isArray(payload.commercialAttendance?.commercialTargetGroups)) {
    //   payload.commercialAttendance.commercialTargetGroups =
    //       payload.commercialAttendance.commercialTargetGroups.map((item: any) => ({
    //         fkTargetGroup: item.id,
    //       }));
    //   }

    // delete
    if (payload && '$$__service_name__$$' in payload) delete payload['$$__service_name__$$'];
    if (payload?.informativeManagerModalDataModel) delete payload.informativeManagerModalDataModel;

    if (payload?.commercialEventManager) {
      delete payload.commercialEventManager.mangersData;
    }

    if (payload?.commercialClassificationAndTitle) {
      delete payload.commercialClassificationAndTitle.service;
    }
    delete payload.commercialClassificationAndTitle?.internationalEventDateGregorian;
    delete payload.commercialClassificationAndTitle?.internationalEventDateHijri;
    delete payload.commercialClassificationAndTitle?.internationalVersionNumber;
    delete payload.commercialClassificationAndTitle?.localEventDateGregorian;
    delete payload.commercialClassificationAndTitle?.localEventDateHijri;
    delete payload.commercialClassificationAndTitle?.localVersionNumber;
    delete payload.commercialClassificationAndTitle?.fkcountryId;
    delete payload.commercialClassificationAndTitle?.fkcityId;
    if (payload?.commercialClassificationAndTitle) {
      payload.commercialClassificationAndTitle.fkServiceId = SERVICES_ENUM.COMMERCIAL;
    }

    return payload;
  }
  private safeTime(date?: Date | null): string | null {
    return date ? dateToTimeOnlyString(date) : null;
  }

  protected override onInit(): void {
    this.breadcrumbs = [{ label: 'INFORMATIVE.MAIN' }, { label: 'COMMERCIAL.COMMERCIAL_EVENT' }];
    const commercialFromApi = this.activatedRoute.snapshot.data['list']?.commercial ?? null;
    const draftFromApi = this.activatedRoute.snapshot.data['list']?.draft ?? null;
    const copyCommercialFromApi = this.activatedRoute.snapshot.data['list']?.copyCommercial ?? null;
    const listData = this.activatedRoute.snapshot.data['list'];
    this.targetGroupLookup = listData?.targetGroup ?? [];
    this.participatingEntitiesLookup = listData?.participatingEntities ?? [];
    this.paymentLookup = listData?.payment ?? [];
    this.mediaCoverageLookup = listData?.levelMediaCoverage ?? [];
    this.isDraft = !!this.activatedRoute.snapshot.paramMap.get('requestNumber');
    this.isEdit = !!this.activatedRoute.snapshot.paramMap.get('commercialId');
    this.requestNumber = this.activatedRoute.snapshot.params['commercialId'] || '';
    this.isCopy = !!this.activatedRoute.snapshot.paramMap.get('requestNumberCopy');
    this.loadCommercial();
    if (this.isDraft && draftFromApi) {
      this.commercialModel = draftFromApi;
      this.patchFormFromApi(draftFromApi);
      return;
    }

    if (this.isEdit && commercialFromApi) {
      this.commercialModel = commercialFromApi;
      this.patchFormFromApi(commercialFromApi);
      return;
    }

    if (this.isCopy && copyCommercialFromApi) {
      this.commercialModel = copyCommercialFromApi;
      delete (this.commercialModel as any).id;
      delete (this.commercialModel as any).requestNumber;
      this.patchFormFromApi(copyCommercialFromApi);
      return;
    }
  }
  loadCommercial() {
    this.commercialModel = this.activatedRoute.snapshot.data['list']?.commercial;
  }
  private patchFormFromApi(api: Commercial) {
    if (api.commercialDate.issueDateGregorian != null)
      api.commercialDate.issueDateGregorian = toDateTime(api.commercialDate.issueDateGregorian);
    if (api.commercialDate.dueDateGregorian != null)
      api.commercialDate.dueDateGregorian = toDateTime(api.commercialDate.dueDateGregorian);
    if (api.commercialDate.timeFrom != null)
      api.commercialDate.timeFrom = timeStringToDate(api.commercialDate.timeFrom as any);
    if (api.commercialDate.timeTo != null)
      api.commercialDate.timeTo = timeStringToDate(api.commercialDate.timeTo as any);
    if (api.requestNumber != null) api.requestNumber = api.requestNumber;

    const steps = [
      { id: 'commercial-event-details', data: api.commercialClassificationAndTitle },
      { id: 'commercial-event-attendance', data: api.commercialAttendance },
      { id: 'commercial-event-date', data: api.commercialDate },
      { id: 'commercial-event-owner-details', data: api.commercialOwnerAndStaff },
      { id: 'commercial-event-location', data: api.commercialPlace },
      { id: 'commercial-event-preview', data: api.commercialParticipantsData },
      { id: 'commercial-attachments', data: api.serviceAttachmentModel },
      // { id: 'commercial-order-summary', data: api.termsAndConditionsAgreement },
    ];

    steps.forEach((step) => {
      this.getStepById(step.id)?.form?.patchValue(step.data, { emitEvent: false });
    });

    // The summary is deliberately left out of the loop above so the applicant
    // re-confirms the consents, but the portal calendar state has to come back.
    this.calendarAttachments.restoreFromRequest(
      this.getStepById('commercial-order-summary')?.form,
      'addedToElectronicPortalCalendar',
      api
    );
    // target entites other
    const targetGroupsOther = (api.commercialParticipantsData?.otherTargetEntity ?? [])
      .toString()
      .trim();
    if (targetGroupsOther) {
      api.commercialParticipantsData.commercialTargetEntities = [
        { id: 'other', lookupAr: 'other', lookupEn: 'other', value: 'other' },
      ];
    } else {
      api.commercialParticipantsData.commercialTargetEntities = this.mapApiToLookup(
        this.participatingEntitiesLookup,
        api.commercialParticipantsData.commercialTargetEntities ?? [],
        'fkTargetEntity'
      );
    }
    //-------

    // commercialTargetGroups
    const otherTargetGroups = (api.commercialAttendance?.groupName ?? []).toString().trim();
    if (otherTargetGroups) {
      api.commercialAttendance.commercialTargetGroups = [
        { id: 'other', lookupAr: 'other', lookupEn: 'other', value: 'other' },
      ];
    } else {
      api.commercialAttendance.commercialTargetGroups = this.mapApiToLookup(
        this.targetGroupLookup,
        api.commercialAttendance.commercialTargetGroups ?? [],
        'fkTargetGroup'
      );
    }

    // halls
    this.getHalls(Number(api.commercialPlace.fkLocationId)).subscribe((halls: any) => {
      this.hallsModel = halls;

      api.commercialPlace.halls = this.mapApiToLookup(
        this.hallsModel,
        api.commercialPlace.halls ?? [],
        'fkHallId'
      );

      this.getStepById('commercial-event-location')?.form?.patchValue(api.commercialPlace, {
        emitEvent: false,
      });
    });

    // commercialMediaCoverageLevels
    api.commercialClassificationAndTitle.commercialMediaCoverageLevels = this.mapApiToLookup(
      this.mediaCoverageLookup,
      api.commercialClassificationAndTitle.commercialMediaCoverageLevels ?? [],
      'fkMediaCoverageLevel'
    );

    this.getStepById('commercial-event-details')?.form?.patchValue(
      api.commercialClassificationAndTitle,
      {
        emitEvent: false,
      }
    );
    this.getStepById('commercial-event-attendance')?.form?.patchValue(api.commercialAttendance, {
      emitEvent: false,
    });
    this.getStepById('commercial-event-preview')?.form?.patchValue(api.commercialParticipantsData, {
      emitEvent: false,
    });
  }

  private mapApiToLookup<T extends { id: any }>(options: T[], apiData: any[], apiKey: string): T[] {
    return options.filter((opt) => apiData?.some((api) => api[apiKey] === opt.id));
  }
  getHalls = (LocationId: number) => {
    return this.commercialService.getHalls(LocationId);
  };

  protected override onStepChanged(): void {
    this.participantListErrorsVisible.set(false);
  }

  override saveFail(error: Error): void {}
  override afterSave(model: Commercial, dialogRef: MatDialogRef<any, any>): void {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
    // setTimeout(() => {
    //   this.router.navigate(['/my-orders']);
    // }, 1000);
  }
  override beforeSave(model: Commercial, form: FormGroup): Observable<boolean> | boolean {
    const informativeData = this.mergeAllStepperValues();
    if (informativeData['commercial-event-details']) {
      Object.assign(
        model.commercialClassificationAndTitle,
        informativeData['commercial-event-details']
      );
    }
    if (informativeData['commercial-event-attendance']) {
      Object.assign(model.commercialAttendance, informativeData['commercial-event-attendance']);
    }
    if (informativeData['commercial-event-date']) {
      Object.assign(model.commercialDate, informativeData['commercial-event-date']);
    }
    if (informativeData['commercial-event-owner-details']) {
      Object.assign(
        model.commercialOwnerAndStaff,
        informativeData['commercial-event-owner-details']
      );
    }
    if (informativeData['commercial-event-location']) {
      Object.assign(model.commercialPlace, informativeData['commercial-event-location']);
    }
    if (informativeData['commercial-event-preview']) {
      Object.assign(model.commercialParticipantsData, informativeData['commercial-event-preview']);
    }
    if (informativeData['commercial-attachments']) {
      Object.assign(model.serviceAttachmentModel, informativeData['commercial-attachments']);
    }
    if (informativeData['commercial-order-summary']) {
      Object.assign(model.termsAndConditionsAgreement, informativeData['commercial-order-summary']);
    }
    const apiCommercial = this.activatedRoute.snapshot.data['list']?.commercial;
    if (apiCommercial?.requestNumber) {
      model.requestNumber = apiCommercial.requestNumber;
    }

    if (apiCommercial?.id) {
      model.id = apiCommercial.id;
    }


    if (this.isDraft) {
      const requestNumber = this.activatedRoute.snapshot.paramMap.get('requestNumber') ?? '';
      if (requestNumber) {
        model.requestNumber = requestNumber;
      }
    }

    return true;
  }
  protected override onSubmitHandler(data: Record<string, unknown>): void {
    debugger;


    this.save$.next();
  }

  protected override onSaveDraftHandler(): void {
    this.syncModelFromStepper(this.model);
    const payload = this.preparePayloadForApi(this.model);
    const requestNumber = this.activatedRoute.snapshot.paramMap.get('requestNumber') ?? '';
    const apiModel = {
      requestNumber,
      jsonValue: JSON.stringify(payload),
    };

    this.commercialService.saveDraft(apiModel as any).subscribe({
      next: () => {
        this.openSucessDraftModal();
      },
      error: (err) => console.error('Save draft failed:', err),
    });
  }
  protected override onNavigationBlockedHandler(event: {
    from: string;
    to: string;
    reason: string;
  }): void {
    if (
      event.from !== 'commercial-order-summary' ||
      event.to !== 'commercial-event-preview' ||
      event.reason !== 'validation'
    ) {
      return;
    }

    // No popup: every list error is shown inline under its own section (SS-3773)
    this.participantListErrorsVisible.set(true);
  }

  openUnableModalToSubmit(): void {
    this.dialog.open(GenericModalAlertComponent, {
      width: '400px',
      data: {
        title: 'INFORMATIVE.SORRY',
        message: 'INFORMATIVE.TERMS_APPROVAL_REQUIRED',
      },
    });
  }

  onBeforeNext(e: {
    currentStep: string;
    nextStep: string | null;
    preventDefault: () => void;
  }): void {
    if (e.nextStep !== null) return;
    const orderSummaryForm = this.getStepById('commercial-order-summary')?.form;
    if (!orderSummaryForm || orderSummaryForm.invalid) {
      e.preventDefault();
      this.openUnableModalToSubmit();
      orderSummaryForm?.markAllAsTouched();
      orderSummaryForm?.updateValueAndValidity({ emitEvent: true });
      return;
    }
  }

  protected override getFinalButtonLabel(): string {
    return 'COMMON.SUBMIT';
  }
}
