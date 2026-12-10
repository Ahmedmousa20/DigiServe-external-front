import { normalizeConsumptiveProductTypes } from '@core/utils/consumptive-product-types';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { Component, OnInit, ViewChild } from '@angular/core';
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
import { createConsumptiveSteps } from './consumptive-steps.config';
import { Commercial } from '@shared/models/features/exhibition/commercial/commercial';
import { CommercialService } from '@core/services/features/exhibition/commercial-service';
import { Consumptive } from '@shared/models/features/exhibition/consumptive/consumptive';
import { ConsumptiveService } from '@core/services/features/exhibition/consumptive-service';
import { StepperReturnedForModificationNotesComponent } from '@shared/stepper-returned-for-modification-notes/stepper-returned-for-modification-notes.component';

@Component({
  selector: 'app-consumptive',
  imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslateModule,
    StepperReturnedForModificationNotesComponent,
  ],
  templateUrl: './consumptive.component.html',
})
export class ConsumptiveComponent extends BaseStepperHostComponent<Consumptive> implements OnInit {
  override form!: FormGroup<any>;
  override model!: Consumptive;
  consumptiveModel = new Consumptive();
  @ViewChild('stepperRef') stepper!: StepperApi;

  consumptive: Consumptive = new Consumptive();
  steps: ReturnType<typeof createConsumptiveSteps>;
  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;
  targetGroupLookup = [];
  participatingLookup = [];
  paymentLookup = [];
  mediaCoverageLookup = [];
  attendanceTypeLookup = [];
  hallsModel: any = [];
  isDraft = false;
  isEdit = false;
  isCopy = false;
  requestNumber: string = '';

  constructor(
    router: Router,
    private fb: FormBuilder,
    private consumptiveService: ConsumptiveService,
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private dialog: MatDialog
  ) {
    super(router);
    // Set workshop-specific configuration
    this.orientation = 'vertical';
    this.autoSaveKey = 'consumptive-registration';
    // Initialize the informative model and ensure sub-models are created
    this.consumptive.buildForm(); // This initializes all sub-models
    this.model = this.consumptive;

    // Initialize steps with forms
    this.steps = createConsumptiveSteps(this.fb, this.consumptive, this.translate);
  }

  // region draft build
  private syncModelFromStepper(model: Consumptive): Consumptive {
    const eventDetails =
      this.getStepById('consumptive-event-details')?.form?.getRawValue?.() ??
      this.getStepById('consumptive-event-details')?.form?.value;

    const eventAttendance =
      this.getStepById('consumptive-event-attendance')?.form?.getRawValue?.() ??
      this.getStepById('consumptive-event-attendance')?.form?.value;

    const eventDate =
      this.getStepById('consumptive-event-date')?.form?.getRawValue?.() ??
      this.getStepById('consumptive-event-date')?.form?.value;

    const eventOwner =
      this.getStepById('consumptive-event-owner-details')?.form?.getRawValue?.() ??
      this.getStepById('consumptive-event-owner-details')?.form?.value;

    const eventLocation =
      this.getStepById('consumptive-event-location')?.form?.getRawValue?.() ??
      this.getStepById('consumptive-event-location')?.form?.value;

    const eventPreview =
      this.getStepById('consumptive-event-preview')?.form?.getRawValue?.() ??
      this.getStepById('consumptive-event-preview')?.form?.value;
    const attachments =
      this.getStepById('consumptive-attachments')?.form?.getRawValue?.() ??
      this.getStepById('consumptive-attachments')?.form?.value;

    const orderSummary =
      this.getStepById('consumptive-order-summary')?.form?.getRawValue?.() ??
      this.getStepById('consumptive-order-summary')?.form?.value;

    if (eventDetails) Object.assign(model.consumptiveClassificationAndTitle, eventDetails);
    if (eventAttendance) Object.assign(model.consumptiveAttendance, eventAttendance);
    if (eventDate) Object.assign(model.consumptiveDate, eventDate);
    if (eventOwner) Object.assign(model.consumptiveOwnerAndStaff, eventOwner);
    if (eventLocation) Object.assign(model.consumptivePlace, eventLocation);
    if (eventPreview) Object.assign(model.consumptiveParticipantsData, eventPreview);
    if (attachments) Object.assign(model.serviceAttachmentModel, attachments);
    if (orderSummary) Object.assign(model.termsAndConditionsAgreement, orderSummary);

    // preserve id/requestNumber (سواء draft أو edit)
    const list = this.activatedRoute.snapshot.data['list'];
    const apiModel = (this.isDraft ? list?.draft : list?.consumptive) ?? null;

    if (apiModel?.requestNumber) model.requestNumber = apiModel.requestNumber;
    if (apiModel?.id) model.id = apiModel.id;

    return model;
  }

  private preparePayloadForApi(model: Consumptive): any {
    const payload: any =
      typeof structuredClone === 'function'
        ? structuredClone(model)
        : JSON.parse(JSON.stringify(model));

    // --- timeFrom/timeTo
    if (payload?.consumptiveDate) {
      payload.consumptiveDate.timeFrom = this.safeTime(model.consumptiveDate?.timeFrom);
      payload.consumptiveDate.timeTo = this.safeTime(model.consumptiveDate?.timeTo);
    }

    // informativeAttendance mapping
    const attendance = payload?.consumptiveAttendance;
    if (attendance) {
      if (attendance) {
        // payment methods
        const pms = attendance?.consumptivePaymentMethods;
        if (Array.isArray(pms)) {
          const hasOther = pms.some(
            (item: any) => item?.id === 'other' || item?.fkPaymentMethod === 'other'
          );
          if (hasOther) {
            delete attendance.consumptivePaymentMethods;
          } else {
            attendance.consumptivePaymentMethods = pms.map((item: any) => ({
              fkPaymentMethod: item?.id ,
            }));
          }
        }

        // paymentValue -> string
        if (attendance.paymentValue != null) {
          attendance.paymentValue = String(attendance.paymentValue);
        }
        // target groups

        if (Array.isArray(attendance?.consumptiveTargetGroups)) {
          const hasOther = attendance.consumptiveTargetGroups.some(
            (item: any) => item?.id === 'other' || item?.fkTargetGroup === 'other'
          );
          if (hasOther) {
            delete attendance.consumptiveTargetGroups;
          } else {
            attendance.consumptiveTargetGroups = attendance.consumptiveTargetGroups.map(
              (item: any) => ({
                fkTargetGroup: item?.id ,
              })
            );
          }
        }

        // attendence type
        const atype = attendance?.consumptiveAttendanceType;
        if (Array.isArray(atype)) {
          const hasOther = atype.some((item: any) => item?.id === 'other');
          if (hasOther) {
            delete attendance.consumptiveAttendanceType;
          } else {
            attendance.consumptiveAttendanceType = atype.map((item: any) => ({
              fkAttendanceType: item?.id ?? item?.fkAttendanceType,
            }));
          }
        }
      }

      //  halls
      const place = payload?.consumptivePlace;
      if (place && Array.isArray(place?.halls)) {
        place.halls = place.halls.map((item: any) => ({
          fkHallId: item?.fkHallId ?? item?.hall?.id ?? item?.id,
        }));
      }

      //  media coverage levels
      const main = payload?.consumptiveClassificationAndTitle;
      if (payload?.consumptiveClassificationAndTitle) {
        payload.consumptiveClassificationAndTitle.service =
          payload.consumptiveClassificationAndTitle.service?.id;
      }
      // TARGET ENTETIES
      const targetEntities = payload?.consumptiveParticipantsData;
      if (Array.isArray(targetEntities?.consumptiveTargetEntities)) {
        const hasOther = targetEntities.consumptiveTargetEntities.some(
          (item: any) => item?.id === 'other' || item?.fkTargetEntity === 'other'
        );
        if (hasOther) {
          delete targetEntities.consumptiveTargetEntities;
        } else {
          targetEntities.consumptiveTargetEntities = targetEntities.consumptiveTargetEntities.map(
            (item: any) => ({
              fkTargetEntity: item?.id,
            })
          );
        }
      }

      if (main && Array.isArray(main?.consumptiveMediaCoverageLevels)) {
        main.consumptiveMediaCoverageLevels = main.consumptiveMediaCoverageLevels.map(
          (item: any) => ({
            fkMediaCoverageLevel: item?.id ?? item?.fkMediaCoverageLevel,
          })
        );
      }

      const participants = payload?.consumptiveParticipantsData;
      if (participants) {
        if (participants) {
          const products = participants.consumptiveProduct;
          if (Array.isArray(products)) {
            participants.consumptiveProduct = normalizeConsumptiveProductTypes(products);
          } else if (products != null) {
            delete participants.consumptiveProduct;
          }

          // delete
          if (payload && '$$__service_name__$$' in payload) delete payload['$$__service_name__$$'];
          if (payload?.consumptiveManagerModalDataModel)
            delete payload.consumptiveManagerModalDataModel;

          if (payload?.consumptiveEventManager) {
            delete payload.consumptiveEventManager.mangersData;
          }

          if (payload?.consumptiveClassificationAndTitle) {
            delete payload.consumptiveClassificationAndTitle.service;
          }
          delete payload.consumptiveClassificationAndTitle?.localEventDateGregorian;
          delete payload.consumptiveClassificationAndTitle?.localEventDateHijri;
          delete payload.consumptiveClassificationAndTitle?.localVersionNumber;
          delete payload.consumptiveClassificationAndTitle?.fkcountryId;
          delete payload.consumptiveClassificationAndTitle?.fkcityId;

          if (payload?.consumptiveClassificationAndTitle) {
            payload.consumptiveClassificationAndTitle.fkServiceId = SERVICES_ENUM.CONSUMPTIVE;
          }

          return payload;
        }
      }
    }
  }

  private safeTime(date?: Date | null): string | null {
    return date ? dateToTimeOnlyString(date) : null;
  }

  protected override onInit(): void {
    debugger;
    this.breadcrumbs = [{ label: 'INFORMATIVE.MAIN' }, { label: 'CONSUPMTION.CONSUMPTION_EVENT' }];
    const consumptiveFromApi = this.activatedRoute.snapshot.data['list']?.consumptive ?? null;
    const draftFromApi = this.activatedRoute.snapshot.data['list']?.draft ?? null;
    const copyConsumptiveFromApi =
      this.activatedRoute.snapshot.data['list']?.copyConsumptive ?? null;
    const listData = this.activatedRoute.snapshot.data['list'];
    this.targetGroupLookup = listData?.targetGroup ?? [];
    this.participatingLookup = listData?.participatingEntities ?? [];
    this.paymentLookup = listData?.payment ?? [];
    this.mediaCoverageLookup = listData?.levelMediaCoverage ?? [];
    this.attendanceTypeLookup = listData?.consumptiveAttendanceType ?? [];
    this.isDraft = !!this.activatedRoute.snapshot.paramMap.get('requestNumber');
    this.isEdit = !!this.activatedRoute.snapshot.paramMap.get('consumptiveId');
    this.requestNumber = this.activatedRoute.snapshot.params['consumptiveId'] || '';
    this.isCopy = !!this.activatedRoute.snapshot.paramMap.get('requestNumberCopy');
    this.loadCommercial();
    if (this.isDraft && draftFromApi) {
      this.consumptiveModel = draftFromApi;
      this.patchFormFromApi(draftFromApi);
      return;
    }

    if (this.isEdit && consumptiveFromApi) {
      this.consumptiveModel = consumptiveFromApi;
      this.patchFormFromApi(consumptiveFromApi);
      return;
    }

    if (this.isCopy && copyConsumptiveFromApi) {
      this.consumptiveModel = copyConsumptiveFromApi;
      delete (this.consumptiveModel as any).id;
      delete (this.consumptiveModel as any).requestNumber;
      // this.commercialModel.commercialClassificationAndTitle.productServiceType =
      this.consumptiveModel.consumptiveDate.consumptiveDates =
        this.consumptiveModel?.consumptiveDate?.consumptiveDates?.map(({ id, ...rest }) => rest);
      this.patchFormFromApi(copyConsumptiveFromApi);
      return;
    }
  }
  loadCommercial() {
    this.consumptiveModel = this.activatedRoute.snapshot.data['list']?.consumptive;
  }
  private patchFormFromApi(api: Consumptive) {
    if (api.consumptiveDate.issueDateGregorian != null)
      api.consumptiveDate.issueDateGregorian = toDateTime(api.consumptiveDate.issueDateGregorian);
    if (api.consumptiveDate.dueDateGregorian != null)
      api.consumptiveDate.dueDateGregorian = toDateTime(api.consumptiveDate.dueDateGregorian);
    if (api.consumptiveDate.timeFrom != null)
      api.consumptiveDate.timeFrom = timeStringToDate(api.consumptiveDate.timeFrom as any);
    if (api.consumptiveDate.timeTo != null)
      api.consumptiveDate.timeTo = timeStringToDate(api.consumptiveDate.timeTo as any);
    if (api.requestNumber != null) api.requestNumber = api.requestNumber;

    const steps = [
      { id: 'consumptive-event-details', data: api.consumptiveClassificationAndTitle },
      { id: 'consumptive-event-attendance', data: api.consumptiveAttendance },
      { id: 'consumptive-event-date', data: api.consumptiveDate },
      { id: 'consumptive-event-owner-details', data: api.consumptiveOwnerAndStaff },
      { id: 'consumptive-event-location', data: api.consumptivePlace },
      { id: 'consumptive-event-preview', data: api.consumptiveParticipantsData },
      { id: 'consumptive-attachments', data: api.serviceAttachmentModel },
      // { id: 'commercial-order-summary', data: api.termsAndConditionsAgreement },
    ];

    steps.forEach((step) => {
      this.getStepById(step.id)?.form?.patchValue(step.data, { emitEvent: false });
    });

    // The summary is deliberately left out of the loop above so the applicant
    // re-confirms the consents, but the portal calendar state has to come back.
    this.calendarAttachments.restoreFromRequest(
      this.getStepById('consumptive-order-summary')?.form,
      'addedToElectronicPortalCalendar',
      api
    );
    // target entites other
    const targetGroupsOther = (api.consumptiveParticipantsData?.otherTargetEntity ?? [])
      .toString()
      .trim();
    if (targetGroupsOther) {
      api.consumptiveParticipantsData.consumptiveTargetEntities = [
        { id: 'other', lookupAr: 'other', lookupEn: 'other', value: 'other' },
      ];
    } else {
      api.consumptiveParticipantsData.consumptiveTargetEntities = this.mapApiToLookup(
        this.participatingLookup,
        api.consumptiveParticipantsData.consumptiveTargetEntities ?? [],
        'fkTargetEntity'
      );
    }
    //-------

    // cosumptiveTargetGroups
    const otherTargetGroups = (api.consumptiveAttendance?.groupName ?? []).toString().trim();
    if (otherTargetGroups) {
      api.consumptiveAttendance.consumptiveTargetGroups = [
        { id: 'other', lookupAr: 'other', lookupEn: 'other', value: 'other' },
      ];
    } else {
      api.consumptiveAttendance.consumptiveTargetGroups = this.mapApiToLookup(
        this.targetGroupLookup,
        api.consumptiveAttendance.consumptiveTargetGroups ?? [],
        'fkTargetGroup'
      );
    }
    const otherVal = api.consumptiveAttendance?.otherPaymentMethod ?? '';
    if (otherVal) {
      api.consumptiveAttendance.consumptivePaymentMethods = [
        { id: 'other', lookupAr: 'other', lookupEn: 'other', value: 'other' },
      ];
    } else {
      // your existing mapping when there's no otherPaymentMethod
      api.consumptiveAttendance.consumptivePaymentMethods = this.mapApiToLookup(
        this.paymentLookup,
        api.consumptiveAttendance.consumptivePaymentMethods ?? [],
        'fkPaymentMethod'
      );
    }

    const participants = api.consumptiveParticipantsData;
    if (participants) {
      participants.consumptiveProduct = normalizeConsumptiveProductTypes(participants.consumptiveProduct);
    }

    // halls
    this.getHalls(Number(api.consumptivePlace.fkLocationId)).subscribe((halls: any) => {
      this.hallsModel = halls;

      api.consumptivePlace.halls = this.mapApiToLookup(
        this.hallsModel,
        api.consumptivePlace.halls ?? [],
        'fkHallId'
      );

      this.getStepById('consumptive-event-location')?.form?.patchValue(api.consumptivePlace, {
        emitEvent: false,
      });
    });

    // consumptiveMediaCoverageLevels
    api.consumptiveClassificationAndTitle.consumptiveMediaCoverageLevels = this.mapApiToLookup(
      this.mediaCoverageLookup,
      api.consumptiveClassificationAndTitle.consumptiveMediaCoverageLevels ?? [],
      'fkMediaCoverageLevel'
    );

    api.consumptiveAttendance.consumptiveAttendanceType = this.mapApiToLookup(
      this.attendanceTypeLookup,
      api.consumptiveAttendance.consumptiveAttendanceType ?? [],
      'fkAttendanceType'
    );

    this.getStepById('consumptive-event-details')?.form?.patchValue(
      api.consumptiveClassificationAndTitle,
      {
        emitEvent: false,
      }
    );
    this.getStepById('consumptive-event-attendance')?.form?.patchValue(api.consumptiveAttendance, {
      emitEvent: false,
    });
    this.getStepById('consumptive-event-preview')?.form?.patchValue(
      api.consumptiveParticipantsData,
      {
        emitEvent: false,
      }
    );
  }

  private mapApiToLookup<T extends { id: any }>(options: T[], apiData: any[], apiKey: string): T[] {
    return options.filter((opt) => apiData?.some((api) => api[apiKey] === opt.id));
  }
  getHalls = (LocationId: number) => {
    return this.consumptiveService.getHalls(LocationId);
  };

  protected override onStepChanged(event: {
    id: string;
    index: number;
    direction: 'forward' | 'backward';
  }): void {}

  override saveFail(error: Error): void {}
  override afterSave(model: Consumptive, dialogRef: MatDialogRef<any, any>): void {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
  }
  override beforeSave(model: Consumptive, form: FormGroup): Observable<boolean> | boolean {
    const informativeData = this.mergeAllStepperValues();
    if (informativeData['consumptive-event-details']) {
      Object.assign(
        model.consumptiveClassificationAndTitle,
        informativeData['consumptive-event-details']
      );
    }
    if (informativeData['consumptive-event-attendance']) {
      Object.assign(model.consumptiveAttendance, informativeData['consumptive-event-attendance']);
    }
    if (informativeData['consumptive-event-date']) {
      Object.assign(model.consumptiveDate, informativeData['consumptive-event-date']);
    }
    if (informativeData['consumptive-event-owner-details']) {
      Object.assign(
        model.consumptiveOwnerAndStaff,
        informativeData['consumptive-event-owner-details']
      );
    }
    if (informativeData['consumptive-event-location']) {
      Object.assign(model.consumptivePlace, informativeData['consumptive-event-location']);
    }
    if (informativeData['consumptive-event-preview']) {
      Object.assign(
        model.consumptiveParticipantsData,
        informativeData['consumptive-event-preview']
      );
    }
    if (informativeData['consumptive-attachments']) {
      Object.assign(model.serviceAttachmentModel, informativeData['consumptive-attachments']);
    }
    if (informativeData['consumptive-order-summary']) {
      Object.assign(
        model.termsAndConditionsAgreement,
        informativeData['consumptive-order-summary']
      );
    }
    const apiConsumptive = this.activatedRoute.snapshot.data['list']?.consumptive;
    if (apiConsumptive?.requestNumber) {
      model.requestNumber = apiConsumptive.requestNumber;
    }

    if (apiConsumptive?.id) {
      model.id = apiConsumptive.id;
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

    this.consumptiveService.saveDraft(apiModel as any).subscribe({
      next: () => {
        this.openSucessDraftModal();
      },
      error: (err) => console.error('Save draft failed:', err),
    });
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
    if (e.currentStep === 'consumptive-event-date' && e.nextStep !== null) {
      const form = this.getStepById(e.currentStep)?.form;
      if (form?.hasError('reversedPendingPeriod') || form?.hasError('reversedSavedPeriod')) {
        e.preventDefault();
      }
      return;
    }
    if (e.nextStep !== null) return;
    const orderSummaryForm = this.getStepById('consumptive-order-summary')?.form;
    if (!orderSummaryForm || orderSummaryForm.invalid) {
      e.preventDefault();
      this.openUnableModalToSubmit();
      orderSummaryForm?.markAllAsTouched();
      orderSummaryForm?.updateValueAndValidity({ emitEvent: true });
      return;
    }
  }

  protected override getFinalButtonLabel(): string {
    return this.translateService?.instant('CONSUPMTION.SAVE_AND_SEND');
  }
}
