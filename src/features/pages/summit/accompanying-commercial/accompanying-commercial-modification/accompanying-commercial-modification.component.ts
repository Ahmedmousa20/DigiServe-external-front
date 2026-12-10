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
import { MenuItem } from 'primeng/api';
import { CommonModule } from '@angular/common';
import { Breadcrumb } from 'primeng/breadcrumb';
import { ButtonModule } from 'primeng/button';
import { MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AlertService } from '@core/services/shared/alert.service';
import { dateToTimeOnlyString, timeStringToDate, toDateTime } from '@core/utils/general-helper';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog } from '@angular/material/dialog';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { AccompanyingCommercialModification } from '@shared/models/features/summit/accompanying-commercial/accompanying-commercial-modification';
import { createAccompanyingCommercialModificationSteps } from './steps.config';
import { AccompanyingCommercialModificationService } from '@core/services/features/summit/accompanying-commercial-modification-service';
import { SharedSummitEventDates } from '@shared/models/features/summit/summit-shared-model/summit-shared-event-dates';
import { SharedSummitEventPlace } from '@shared/models/features/summit/summit-shared-model/summit-shared-event-place';
import { SharedsummitModifyToggle } from '@shared/models/features/summit/summit-shared-model/summit-shared-modify-toggle';

@Component({
  selector: 'app-accompanying-commercial-modification',
  imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslateModule,
  ],
  templateUrl: './accompanying-commercial-modification.component.html',
})
export class AccompanyingCommercialModificationComponent
  extends BaseStepperHostComponent<AccompanyingCommercialModification>
  implements OnInit
{
  override form!: FormGroup<any>;
  override model!: AccompanyingCommercialModification;
  accompanyingCommercialModificationModel = new AccompanyingCommercialModification();
  @ViewChild('stepperRef') stepper!: StepperApi;

  accompanyingCommercialModification: AccompanyingCommercialModification =
    new AccompanyingCommercialModification();
  steps: ReturnType<typeof createAccompanyingCommercialModificationSteps>;
  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;
  targetGroupLookup = [];
  paymentLookup = [];
  mediaCoverageLookup = [];
  hallsModel: any = [];
  isDraft = false;
  isEdit = false;
  isCopy = false;
  isAccompanyingCommercialModificationRequestNumber = false;

  constructor(
    router: Router,
    private fb: FormBuilder,
    private accompanyingCommercialModificationService: AccompanyingCommercialModificationService,
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private dialog: MatDialog,
    private localStorageService: LocalStorageService
  ) {
    super(router);
    // Set workshop-specific configuration
    this.orientation = 'vertical';
    this.autoSaveKey = 'accompanying-commercial-modification-registration';
    // Initialize the model and ensure sub-models are created
    this.accompanyingCommercialModificationModel.buildForm(); // This initializes all sub-models
    this.model = this.accompanyingCommercialModificationModel;

    // Initialize steps with forms
    this.steps = createAccompanyingCommercialModificationSteps(
      this.fb,
      this.accompanyingCommercialModificationModel,
      this.translate
    );
  }

  // region draft build
  private syncModelFromStepper(
    model: AccompanyingCommercialModification
  ): AccompanyingCommercialModification {
    const eventDate =
      this.getStepById('modification-event-date')?.form?.getRawValue?.() ??
      this.getStepById('modification-event-date')?.form?.value;
    const eventOwner =
      this.getStepById('modification-event-owner-details')?.form?.getRawValue?.() ??
      this.getStepById('modification-event-owner-details')?.form?.value;
    const eventLocation =
      this.getStepById('modification-event-location')?.form?.getRawValue?.() ??
      this.getStepById('modification-event-location')?.form?.value;

    const eventRequest =
      this.getStepById('modification-event-request')?.form?.getRawValue?.() ??
      this.getStepById('modification-event-request')?.form?.value;

    const orderSummary =
      this.getStepById('modification-order-summary')?.form?.getRawValue?.() ??
      this.getStepById('modification-order-summary')?.form?.value;
    if (eventDate) Object.assign(model.summitDate, eventDate);
    if (eventLocation) Object.assign(model.summitPlace, eventLocation);
    if (orderSummary) Object.assign(model.declaration, orderSummary);

    // preserve id/requestNumber
    const list = this.activatedRoute.snapshot.data['list'];
    const apiModel = (this.isDraft ? list?.draft : list?.commercial) ?? null;

    if (apiModel?.requestNumber) model.requestNumber = apiModel.requestNumber;

    return model;
  }

  private preparePayloadForApi(model: AccompanyingCommercialModification): any {
    const payload: any =
      typeof structuredClone === 'function'
        ? structuredClone(model)
        : JSON.parse(JSON.stringify(model));

    // --- timeFrom/timeTo
    if (payload?.summitDate) {
      payload.summitDate.timeFrom = this.safeTime(model.summitDate?.timeFrom);
      payload.summitDate.timeTo = this.safeTime(model.summitDate?.timeTo);
    }

    // attendance mapping
    const attendance = payload?.summitAttendance;
    if (attendance) {
      // paymentValue -> string
      if (attendance.paymentValue != null) {
        attendance.paymentValue = String(attendance.paymentValue);
      }
      // target groups
      const tgs = attendance?.summitTargetGroups;
      if (Array.isArray(tgs)) {
        const hasOther = tgs.some((item: any) => item?.id === 'other');
        if (hasOther) {
          delete attendance.summitTargetGroups;
        } else {
          attendance.summitTargetGroups = tgs.map((item: any) => ({
            fkTargetGroup: item?.id,
          }));
        }
      }
    }
    //  halls
    const place = payload?.summitPlace;
    if (place && Array.isArray(place?.halls)) {
      place.halls = place.halls.map((item: any) => ({
        fkHallId: item?.fkHallId ?? item?.hall?.id ?? item?.id,
      }));
    }

    //  media coverage levels
    const main = payload?.summitClassificationAndTitle;
    if (payload?.summitClassificationAndTitle) {
      payload.summitClassificationAndTitle.service =
        payload.summitClassificationAndTitle.service?.id;
    }
    // TARGET ENTITIES
    const targetEntities = payload?.summitParticipantsData;
    if (Array.isArray(targetEntities?.summitTargetEntities)) {
      targetEntities.summitTargetEntities = targetEntities.summitTargetEntities.map(
        (item: any) => ({
          fkTargetEntity: item?.id,
        })
      );
    }

    if (main && Array.isArray(main?.summitMediaCoverageLevels)) {
      main.summitMediaCoverageLevels = main.summitMediaCoverageLevels.map((item: any) => ({
        fkMediaCoverageLevel: item?.id,
      }));
    }
    if (Array.isArray(payload.summitAttendance?.summitTargetGroups)) {
      payload.summitAttendance.summitTargetGroups = payload.summitAttendance.summitTargetGroups.map(
        (item: any) => ({
          fkTargetGroup: item.id,
        })
      );
    }

    // delete
    if (payload && '$$__service_name__$$' in payload) delete payload['$$__service_name__$$'];
    if (payload?.informativeManagerModalDataModel) delete payload.informativeManagerModalDataModel;

    if (payload?.summitEventManager) {
      delete payload.summitEventManager.mangersData;
    }

    if (payload?.summitClassificationAndTitle) {
      delete payload.summitClassificationAndTitle.service;
    }
    delete payload.summitClassificationAndTitle?.internationalEventDateGregorian;
    delete payload.summitClassificationAndTitle?.internationalEventDateHijri;
    delete payload.summitClassificationAndTitle?.internationalVersionNumber;
    delete payload.summitClassificationAndTitle?.localEventDateGregorian;
    delete payload.summitClassificationAndTitle?.localEventDateHijri;
    delete payload.summitClassificationAndTitle?.localVersionNumber;
    delete payload.summitClassificationAndTitle?.fkcountryId;
    delete payload.summitClassificationAndTitle?.fkcityId;
    if (payload?.summitClassificationAndTitle) {
      payload.summitClassificationAndTitle.fkServiceId = SERVICES_ENUM.ACCOMPANYING_COMMERCIAL;
    }

    return payload;
  }

  private safeTime(date?: Date | null): string | null {
    return date ? dateToTimeOnlyString(date) : null;
  }

  protected override onInit(): void {
    this.breadcrumbs = [
      { label: 'INFORMATIVE.MAIN' },
      { label: 'MODIFICATION_REQUEST_STEPS.MODIFICATION_EDIT_FOR_ACCOMPANY_COMMERCIAL' },
    ];
    const commercialFromApi = this.activatedRoute.snapshot.data['list']?.summitMainData ?? null;
    const draftFromApi = this.activatedRoute.snapshot.data['list']?.draft ?? null;
    const copyAccompanyingCommercialFromApi =
      this.activatedRoute.snapshot.data['list']?.copyAccompanyingCommercial ?? null;
    const updateCommercialModificationFromApi =
      this.activatedRoute.snapshot.data['list']?.updateSummitModification ?? null;
    const listData = this.activatedRoute.snapshot.data['list'];
    this.targetGroupLookup = listData?.targetGroup ?? [];
    this.paymentLookup = listData?.payment ?? [];
    this.mediaCoverageLookup = listData?.levelMediaCoverage ?? [];
    this.isDraft = !!this.activatedRoute.snapshot.paramMap.get('requestNumber');
    this.isEdit = !!this.activatedRoute.snapshot.paramMap.get('accompanyingCommercialId');
    this.isCopy = !!this.activatedRoute.snapshot.paramMap.get('requestNumberCopy');
    this.isAccompanyingCommercialModificationRequestNumber =
      !!this.activatedRoute.snapshot.paramMap.get(
        'updateAccompanyingCommercialModificationRequestNumber'
      );

    this.loadCommercial();
    // The portal calendar is switched off for modification requests.
    // Only a modification returned for completion of requirements comes back with
    // calendar documents of its own; every other visit starts without any, which
    // also clears whatever an abandoned visit left behind.
    // this.calendarAttachments.restoreFromRequest(
    //   this.getStepById('modification-order-summary')?.form,
    //   'addedToElectronicPortalCalendar',
    //   this.isAccompanyingCommercialModificationRequestNumber && updateCommercialModificationFromApi
    //     ? {
    //         requestNumber: updateCommercialModificationFromApi.requestNumber,
    //         termsAndConditionsAgreement: updateCommercialModificationFromApi.declaration,
    //       }
    //     : null
    // );
    if (this.isDraft && draftFromApi) {
      this.accompanyingCommercialModificationModel = draftFromApi;
      this.patchFormFromApi(draftFromApi);
      return;
    }
    if (this.isEdit && commercialFromApi) {
      this.accompanyingCommercialModificationModel = commercialFromApi;
      this.patchFormFromApi(commercialFromApi);
      return;
    }

    if (this.isCopy && copyAccompanyingCommercialFromApi) {
      this.accompanyingCommercialModificationModel = copyAccompanyingCommercialFromApi;
      delete (this.accompanyingCommercialModificationModel as any).id;
      delete (this.accompanyingCommercialModificationModel as any).requestNumber;
      this.patchFormFromApi(copyAccompanyingCommercialFromApi);
      return;
    }
    if (
      this.isAccompanyingCommercialModificationRequestNumber &&
      updateCommercialModificationFromApi
    ) {
      this.accompanyingCommercialModificationModel = updateCommercialModificationFromApi;
      this.patchFormFromApi(updateCommercialModificationFromApi);
      return;
    }
  }

  loadCommercial() {
    this.accompanyingCommercialModificationModel =
      this.activatedRoute.snapshot.data['list']?.summitMainData;
  }

  private patchFormFromApi(api: AccompanyingCommercialModification) {
    if (api.summitDate.issueDateGregorian != null)
      api.summitDate.issueDateGregorian = toDateTime(api.summitDate.issueDateGregorian);
    if (api.summitDate.dueDateGregorian != null)
      api.summitDate.dueDateGregorian = toDateTime(api.summitDate.dueDateGregorian);
    if (api.summitDate.timeFrom != null)
      api.summitDate.timeFrom = timeStringToDate(api.summitDate.timeFrom as any);
    if (api.summitDate.timeTo != null)
      api.summitDate.timeTo = timeStringToDate(api.summitDate.timeTo as any);
    if (api.requestNumber != null) api.requestNumber = api.requestNumber;

    if (api.summitModifyToggle) {
      api.summitModifyToggle.isDateChanged = api.summitModifyToggle.isDateChanged;
      api.summitModifyToggle.isPlaceChanged = api.summitModifyToggle.isPlaceChanged;
    }
     const locationId = Number(api.summitPlace?.fkLocationId);
    const patchSteps = () => {
      const steps = [
        {
          id: 'modification-event-date',
          data: api.summitDate,
        },
        {
          id: 'modification-event-location',
          data: api.summitPlace,
        },
        {
          id: 'modification-event-reason',
          data: api.summitModifyReason,
        },
        {
          id: 'modification-event-request',
          data: {
            ...api.summitDate,
            ...api.summitPlace,
            ...api.summitModifyToggle,
          },
        },
      ];

      steps.forEach((step) => {
        this.getStepById(step.id)?.form?.patchValue(step.data, {
          emitEvent: false,
        });
      });
    };

    if (!locationId) {
      patchSteps();
      return;
    }

    this.getHalls(locationId).subscribe((halls: any) => {
      this.hallsModel = halls ?? [];

      api.summitPlace.halls = this.mapApiToLookup(
        this.hallsModel,
        api.summitPlace.halls ?? [],
        'fkHallId'
      );

      this.localStorageService.set(LOCALSTORAGE_ENUM.HALLS, api.summitPlace.halls);

      patchSteps();
    });
  }

  private mapApiToLookup<T extends { id: any }>(options: T[], apiData: any[], apiKey: string): T[] {
    return options.filter((opt) => apiData?.some((api) => api[apiKey] === opt.id));
  }

  getHalls = (LocationId: number) => {
    return this.accompanyingCommercialModificationService.getHalls(LocationId);
  };

  protected override onStepChanged(event: {
    id: string;
    index: number;
    direction: 'forward' | 'backward';
  }): void {}

  override saveFail(error: Error): void {}
  override afterSave(model: AccompanyingCommercialModification, dialogRef: MatDialogRef<any, any>): void {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
  }

  override beforeSave(
    model: AccompanyingCommercialModification,
    form: FormGroup
  ): Observable<boolean> | boolean {
    const data = this.mergeAllStepperValues();
    if (data['modification-event-request']) {
      const stepData = data['modification-event-request'];

      this.mapFormGroupToModel(model.summitDate, stepData, () =>
        new SharedSummitEventDates().buildForm()
      );

      this.mapFormGroupToModel(model.summitPlace, stepData, () =>
        new SharedSummitEventPlace().buildForm()
      );
      this.mapFormGroupToModel(model.summitModifyToggle, stepData, () =>
        new SharedsummitModifyToggle().buildForm()
      );
    }

    if (data['modification-event-reason']) {
      Object.assign(model.summitModifyReason, data['modification-event-reason']);
    }

    if (data['modification-order-summary']) {
      // الـ note بتتبعت في جذر الـ payload مش جوه declaration، الباك اند بيقرأها من note.externalMessage
      const { note, ...declaration } = data['modification-order-summary'] as Record<string, any>;
      Object.assign(model.declaration, declaration);
      model.note = note?.externalMessage ? note : undefined;
    }
    debugger;

    const apiAccompanyCommercial = this.activatedRoute.snapshot.data['list']?.summitMainData;
    if (
      apiAccompanyCommercial?.requestNumber &&
      !this.isAccompanyingCommercialModificationRequestNumber
    ) {
      model.requestNumber = apiAccompanyCommercial.requestNumber;
    }

    const updateCommercialModificationModel =
      this.activatedRoute.snapshot.data['list']?.updateSummitModification;
    if (
      updateCommercialModificationModel?.requestNumber &&
      this.isAccompanyingCommercialModificationRequestNumber
    ) {
      model.requestNumber = updateCommercialModificationModel.requestNumber;
      model.id = updateCommercialModificationModel.id;
    }

    model.fkServiceId = SERVICES_ENUM.ACCOMPANYING_COMMERCIAL;
    model.isModificationRequestNumber = false;
    return true;
  }

  // map model to shape of back
  mapFormGroupToModel<T extends object>(
    model: T,
    source: any,
    formBuilderSource: () => Record<string, any>
  ) {
    const keys = Object.keys(formBuilderSource());
    keys.forEach((key) => {
      if (key in source) {
        (model as any)[key] = source[key];
      }
    });
  }

  protected override onSubmitHandler(data: Record<string, unknown>): void {
    console.log('🎯 SUBMIT HANDLER CALLED - accompanying commercial modification completed');
    console.log('Form data received:', data);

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

    this.accompanyingCommercialModificationService.saveDraft(apiModel as any).subscribe({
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
    this.blockSubmitWithoutDeclarations(e, 'modification-order-summary');
  }

  protected override getFinalButtonLabel(): string {
    return 'COMMON.SUBMIT';
  }
}
