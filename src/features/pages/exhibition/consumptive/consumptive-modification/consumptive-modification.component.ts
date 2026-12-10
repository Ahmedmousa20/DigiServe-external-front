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
import {
  dateToTimeOnlyString,
  setRequiredForControls,
  timeStringToDate,
  toDateTime,
} from '@core/utils/general-helper';
import { EnumService } from '@shared/models/shared/services/process/process.service';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { GenericSummaryModalComponent } from '@shared/generic-summary-modal/generic-summary-modal.component';
import { Commercial } from '@shared/models/features/exhibition/commercial/commercial';
import { CommercialService } from '@core/services/features/exhibition/commercial-service';
import { CommercialModification } from '@shared/models/features/exhibition/commercial/commercial-modification/commercial-modification';
import { CommercialModificationService } from '@core/services/features/exhibition/commercial-modification-service';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { CommercialEventDate } from '@shared/models/features/exhibition/commercial/forms/commercial-event-date';
import { CommercialEventPlace } from '@shared/models/features/exhibition/commercial/forms/commercial-event-place';
import { CommercialModifyToggle } from '@shared/models/features/exhibition/commercial/commercial-modification/forms/commercial-modify-toggle';
import { ConsumptiveModification } from '@shared/models/features/exhibition/consumptive/consumptive-modification/consumptive-modification';
import { createConsumptiveModificationSteps } from './steps.config-consumptive-modification';
import { ConsumptiveModificationService } from '@core/services/features/exhibition/consumptive-modification-service';
import { ConsumptiveEventDate } from '@shared/models/features/exhibition/consumptive/forms/consumptive-event-date';
import { ConsumptiveEventPlace } from '@shared/models/features/exhibition/consumptive/forms/consumptive-event-place';
import { ConsumptiveModifyToggle } from '@shared/models/features/exhibition/consumptive/consumptive-modification/forms/consumptive-modify-toggle';

@Component({
  selector: 'app-informative',
  imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslateModule,
  ],
  templateUrl: './consumptive-modification.component.html',
})
export class ConsumptiveModificationComponent
  extends BaseStepperHostComponent<ConsumptiveModification>
  implements OnInit
{
  override form!: FormGroup<any>;
  override model!: ConsumptiveModification;
  consumptiveModificationModel = new ConsumptiveModification();
  @ViewChild('stepperRef') stepper!: StepperApi;

  consumptiveModification: ConsumptiveModification = new ConsumptiveModification();
  steps: ReturnType<typeof createConsumptiveModificationSteps>;
  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;
  targetGroupLookup = [];
  paymentLookup = [];
  mediaCoverageLookup = [];
  hallsModel: any = [];
  isDraft = false;
  isEdit = false;
  isCopy = false;
  isUpdateConsumptiveModificationRequestNumber = false;

  constructor(
    router: Router,
    private fb: FormBuilder,
    private consumptiveModificationService: ConsumptiveModificationService,
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private dialog: MatDialog,
    private localStorageService: LocalStorageService
  ) {
    super(router);
    // Set workshop-specific configuration
    this.orientation = 'vertical';
    this.autoSaveKey = 'consumptive-modification-registration';
    // Initialize the informative model and ensure sub-models are created
    this.consumptiveModificationModel.buildForm(); // This initializes all sub-models
    this.model = this.consumptiveModificationModel;

    // Initialize steps with forms
    this.steps = createConsumptiveModificationSteps(
      this.fb,
      this.consumptiveModificationModel,
      this.translate
    );
  }

  // region draft build
  private syncModelFromStepper(model: ConsumptiveModification): ConsumptiveModification {
    const eventDate =
      this.getStepById('consumptive-modification-event-date')?.form?.getRawValue?.() ??
      this.getStepById('consumptive-modification-event-date')?.form?.value;
    const eventOwner =
      this.getStepById('consumptive-modification-event-owner-details')?.form?.getRawValue?.() ??
      this.getStepById('consumptive-modification-event-owner-details')?.form?.value;
    const eventLocation =
      this.getStepById('consumptive-modification-event-location')?.form?.getRawValue?.() ??
      this.getStepById('consumptive-modification-event-location')?.form?.value;

    const eventRequest =
      this.getStepById('consumptive-modification-event-request')?.form?.getRawValue?.() ??
      this.getStepById('consumptive-modification-event-request')?.form?.value;

    const orderSummary =
      this.getStepById('consumptive-modification-order-summary')?.form?.getRawValue?.() ??
      this.getStepById('consumptive-modification-order-summary')?.form?.value;
    if (eventDate) Object.assign(model.consumptiveDate, eventDate);
    if (eventLocation) Object.assign(model.consumptivePlace, eventLocation);
    if (orderSummary) Object.assign(model.declaration, orderSummary);

    // preserve id/requestNumber (سواء draft أو edit)
    const list = this.activatedRoute.snapshot.data['list'];
    const apiModel = (this.isDraft ? list?.draft : list?.commercial) ?? null;

    if (apiModel?.requestNumber) model.requestNumber = apiModel.requestNumber;
    // if (apiModel?.id) model.id = apiModel.id;

    return model;
  }

  private preparePayloadForApi(model: ConsumptiveModification): any {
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
      // paymentValue -> string
      if (attendance.paymentValue != null) {
        attendance.paymentValue = String(attendance.paymentValue);
      }
      // target groups
      const tgs = attendance?.consumptiveTargetGroups;
      if (Array.isArray(tgs)) {
        const hasOther = tgs.some((item: any) => item?.id === 'other');
        if (hasOther) {
          delete attendance.consumptiveTargetGroups;
        } else {
          attendance.consumptiveTargetGroups = tgs.map((item: any) => ({
            fkTargetGroup: item?.id,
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
      targetEntities.consumptiveTargetEntities = targetEntities.consumptiveTargetEntities.map(
        (item: any) => ({
          fkTargetEntity: item?.id,
        })
      );
    }

    if (main && Array.isArray(main?.commercialMediaCoverageLevels)) {
      main.commercialMediaCoverageLevels = main.commercialMediaCoverageLevels.map((item: any) => ({
        fkMediaCoverageLevel: item?.id,
      }));
    }
    if (Array.isArray(payload.commercialAttendance?.commercialTargetGroups)) {
      payload.commercialAttendance.commercialTargetGroups =
        payload.commercialAttendance.commercialTargetGroups.map((item: any) => ({
          fkTargetGroup: item.id,
        }));
    }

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
      payload.commercialClassificationAndTitle.fkServiceId = SERVICES_ENUM.CONSUMPTIVE;
    }

    return payload;
  }
  private safeTime(date?: Date | null): string | null {
    return date ? dateToTimeOnlyString(date) : null;
  }

  protected override onInit(): void {
    this.breadcrumbs = [{ label: 'INFORMATIVE.MAIN' }, { label: 'CONSUPMTION.CONSUMPTION_EVENT' }];
    const consumptiveFromApi = this.activatedRoute.snapshot.data['list']?.consumptive ?? null;
    const draftFromApi = this.activatedRoute.snapshot.data['list']?.draft ?? null;
    const copyConsumptiveFromApi =
      this.activatedRoute.snapshot.data['list']?.copyConsumptive ?? null;
    const updateConsumptiveModificationFromApi =
      this.activatedRoute.snapshot.data['list']?.updateConsumptiveModification ?? null;
    const listData = this.activatedRoute.snapshot.data['list'];
    this.targetGroupLookup = listData?.targetGroup ?? [];
    this.paymentLookup = listData?.payment ?? [];
    this.mediaCoverageLookup = listData?.levelMediaCoverage ?? [];
    this.isDraft = !!this.activatedRoute.snapshot.paramMap.get('requestNumber');
    this.isEdit = !!this.activatedRoute.snapshot.paramMap.get('consumptiveId');
    this.isCopy = !!this.activatedRoute.snapshot.paramMap.get('requestNumberCopy');
    this.isUpdateConsumptiveModificationRequestNumber = !!this.activatedRoute.snapshot.paramMap.get(
      'updateConsumptiveModificationRequestNumber'
    );

    this.loadConsumptive();
    // The portal calendar is switched off for modification requests.
    // Only a modification returned for completion of requirements comes back with
    // calendar documents of its own; every other visit starts without any, which
    // also clears whatever an abandoned visit left behind.
    // this.calendarAttachments.restoreFromRequest(
    //   this.getStepById('consumptive-modification-order-summary')?.form,
    //   'addedToElectronicPortalCalendar',
    //   this.isUpdateConsumptiveModificationRequestNumber && updateConsumptiveModificationFromApi
    //     ? {
    //         requestNumber: updateConsumptiveModificationFromApi.requestNumber,
    //         termsAndConditionsAgreement: updateConsumptiveModificationFromApi.declaration,
    //       }
    //     : null
    // );
    if (this.isDraft && draftFromApi) {
      this.consumptiveModificationModel = draftFromApi;
      this.patchFormFromApi(draftFromApi);
      return;
    }
    if (this.isEdit && consumptiveFromApi) {
      this.consumptiveModificationModel = consumptiveFromApi;
      this.patchFormFromApi(consumptiveFromApi);
      return;
    }

    if (this.isCopy && copyConsumptiveFromApi) {
      this.consumptiveModificationModel = copyConsumptiveFromApi;
      delete (this.consumptiveModificationModel as any).id;
      delete (this.consumptiveModificationModel as any).requestNumber;
      this.patchFormFromApi(copyConsumptiveFromApi);
      return;
    }
    if (this.isUpdateConsumptiveModificationRequestNumber && updateConsumptiveModificationFromApi) {
      this.consumptiveModificationModel = updateConsumptiveModificationFromApi;
      this.patchFormFromApi(updateConsumptiveModificationFromApi);
      return;
    }
  }
  loadConsumptive() {
    this.consumptiveModificationModel = this.activatedRoute.snapshot.data['list']?.consumptive;
  }
  private patchFormFromApi(api: ConsumptiveModification) {
    if (api.consumptiveDate.issueDateGregorian != null)
      api.consumptiveDate.issueDateGregorian = toDateTime(api.consumptiveDate.issueDateGregorian);
    if (api.consumptiveDate.dueDateGregorian != null)
      api.consumptiveDate.dueDateGregorian = toDateTime(api.consumptiveDate.dueDateGregorian);
    if (api.consumptiveDate.timeFrom != null)
      api.consumptiveDate.timeFrom = timeStringToDate(api.consumptiveDate.timeFrom as any);
    if (api.consumptiveDate.timeTo != null)
      api.consumptiveDate.timeTo = timeStringToDate(api.consumptiveDate.timeTo as any);
    if (api.requestNumber != null) api.requestNumber = api.requestNumber;

    if (api.consumptiveModifyToggle) {
      api.consumptiveModifyToggle.isDateChanged = api.consumptiveModifyToggle.isDateChanged;
      api.consumptiveModifyToggle.isPlaceChanged = api.consumptiveModifyToggle.isPlaceChanged;
    }

    // the modification API may return null doc ids on consumptivePlace while the
    // original request (consumptiveDetails) still holds them (e.g. when only the
    // date was changed) — fall back to the original's files so they show in the UI
    const details = (api as any).consumptiveDetails;
    if (api.consumptivePlace && details) {
      const docIdKeys = [
        'siteOwnerApprovalDocId',
        'municipalLicenseDocId',
        'eventLayoutDocId',
        'bokkEventLocationDocId',
        'generalEventPlanDocId',
      ];
      docIdKeys.forEach((key) => {
        if (!(api.consumptivePlace as any)[key] && details[key]) {
          (api.consumptivePlace as any)[key] = details[key];
        }
      });
    }

    const locationId = Number(api.consumptivePlace?.fkLocationId);

    const patchSteps = () => {
      const steps = [
        {
          id: 'consumptive-modification-event-date',
          data: api.consumptiveDate,
        },
        {
          id: 'consumptive-modification-event-location',
          data: api.consumptivePlace,
        },
        {
          id: 'consumptive-modification-event-reason',
          data: api.consumptiveModifyReason,
        },
        {
          id: 'consumptive-modification-event-request',
          data: {
            ...api.consumptiveDate,
            ...api.consumptivePlace,
            ...api.consumptiveModifyToggle,
          },
        },
      ];

      steps.forEach((step) => {
        const stepForm = this.getStepById(step.id)?.form;
        stepForm?.patchValue(step.data, {
          emitEvent: false,
        });

        if (step.id === 'consumptive-modification-event-request' && stepForm) {
          this.syncEventRequestDateValidators(stepForm);
        }
      });
    };
    if (!locationId) {
      patchSteps();
      return;
    }
    this.getHalls(locationId).subscribe((halls: any) => {
      this.hallsModel = halls ?? [];
      api.consumptivePlace.halls = this.mapApiToLookup(
        this.hallsModel,
        api.consumptivePlace.halls ?? [],
        'fkHallId'
      );
      this.localStorageService.set(LOCALSTORAGE_ENUM.HALLS, api.consumptivePlace.halls);
      patchSteps();
    });
  }

  private syncEventRequestDateValidators(form: FormGroup): void {
    const normalDatesRequired =
      !!form.get('isDateChanged')?.value && !form.get('isEventHeldOnSeparateDays')?.value;

    setRequiredForControls(
      [
        form.get('issueDateGregorian'),
        form.get('dueDateGregorian'),
        form.get('issueDateHijri'),
        form.get('dueDateHijri'),
      ],
      normalDatesRequired
    );
    form.updateValueAndValidity({ emitEvent: false });
  }

  private mapApiToLookup<T extends { id: any }>(options: T[], apiData: any[], apiKey: string): T[] {
    return options.filter((opt) => apiData?.some((api) => api[apiKey] === opt.id));
  }
  getHalls = (LocationId: number) => {
    return this.consumptiveModificationService.getHalls(LocationId);
  };

  protected override onStepChanged(event: {
    id: string;
    index: number;
    direction: 'forward' | 'backward';
  }): void {}

  override saveFail(error: Error): void {}
  override afterSave(model: ConsumptiveModification, dialogRef: MatDialogRef<any, any>): void {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
    // setTimeout(() => {
    //   this.router.navigate(['/my-orders']);
    // }, 1000);
  }
  override beforeSave(
    model: ConsumptiveModification,
    form: FormGroup
  ): Observable<boolean> | boolean {
    const data = this.mergeAllStepperValues();

    if (data['consumptive-modification-event-request']) {
      const stepData = data['consumptive-modification-event-request'];
      // Object.assign(model.commercialDate, {
      //   ...stepData.commercialDate,
      // });
      // Object.assign(model.commercialPlace, stepData.commercialPlace);
      // Object.assign(model.commercialModifyToggle, stepData.commercialModifyToggle);

      this.mapFormGroupToModel(model.consumptiveDate, stepData, () =>
        new ConsumptiveEventDate().buildForm()
      );

      this.mapFormGroupToModel(model.consumptivePlace, stepData, () =>
        new ConsumptiveEventPlace().buildForm()
      );
      this.mapFormGroupToModel(model.consumptiveModifyToggle, stepData, () =>
        new ConsumptiveModifyToggle().buildForm()
      );
    }

    if (data['consumptive-modification-event-reason']) {
      Object.assign(model.consumptiveModifyReason, data['consumptive-modification-event-reason']);
    }

    if (data['consumptive-modification-order-summary']) {
      // الـ note بتتبعت في جذر الـ payload مش جوه declaration، الباك اند بيقرأها من note.externalMessage
      const { note, ...declaration } = data['consumptive-modification-order-summary'] as Record<string, any>;
      Object.assign(model.declaration, declaration);
      model.note = note?.externalMessage ? note : undefined;
    }

    const apiConsumptive = this.activatedRoute.snapshot.data['list']?.consumptive;
    if (apiConsumptive?.requestNumber && !this.isUpdateConsumptiveModificationRequestNumber) {
      model.requestNumber = apiConsumptive.requestNumber;
    }

    const updateConsumptiveModification =
      this.activatedRoute.snapshot.data['list']?.updateConsumptiveModification;
    if (
      updateConsumptiveModification?.requestNumber &&
      this.isUpdateConsumptiveModificationRequestNumber
    ) {
      model.requestNumber = updateConsumptiveModification.requestNumber;
      model.id = updateConsumptiveModification.id;
    }

    // if (apiCommercial?.id) {
    //   model.id = apiCommercial.id;
    // }

    model.fkServiceId = SERVICES_ENUM.CONSUMPTIVE;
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

    this.consumptiveModificationService.saveDraft(apiModel as any).subscribe({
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
    this.blockSubmitWithoutDeclarations(e, 'consumptive-modification-order-summary');
  }

  protected override getFinalButtonLabel(): string {
    return 'COMMON.SUBMIT';
  }
}
