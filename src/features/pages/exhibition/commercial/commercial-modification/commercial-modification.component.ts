import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { ChangeDetectorRef, Component, inject, OnInit, ViewChild } from '@angular/core';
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
import { Commercial } from '@shared/models/features/exhibition/commercial/commercial';
import { CommercialService } from '@core/services/features/exhibition/commercial-service';
import { CommercialModification } from '@shared/models/features/exhibition/commercial/commercial-modification/commercial-modification';
import { createCommercialModificationSteps } from './steps.config-commercial-modification';
import { CommercialModificationService } from '@core/services/features/exhibition/commercial-modification-service';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { CommercialEventDate } from '@shared/models/features/exhibition/commercial/forms/commercial-event-date';
import { CommercialEventPlace } from '@shared/models/features/exhibition/commercial/forms/commercial-event-place';
import { CommercialModifyToggle } from '@shared/models/features/exhibition/commercial/commercial-modification/forms/commercial-modify-toggle';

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
  templateUrl: './commercial-modification.component.html',
})
export class CommercialModificationComponent
  extends BaseStepperHostComponent<CommercialModification>
  implements OnInit
{
  override form!: FormGroup<any>;
  override model!: CommercialModification;
  commercialModificationModel = new CommercialModification();
  @ViewChild('stepperRef') stepper!: StepperApi;

  commercialModification: CommercialModification = new CommercialModification();
  steps: ReturnType<typeof createCommercialModificationSteps>;
  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;
  targetGroupLookup = [];
  paymentLookup = [];
  mediaCoverageLookup = [];
  hallsModel: any = [];
  isDraft = false;
  isEdit = false;
  isCopy = false;
  isUpdateCommercialModificationRequestNumber = false;

  constructor(
    router: Router,
    private fb: FormBuilder,
    private commercialModificationService: CommercialModificationService,
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private dialog: MatDialog,
    private localStorageService: LocalStorageService,
    private cd: ChangeDetectorRef
  ) {
    super(router);
    // Set workshop-specific configuration
    this.orientation = 'vertical';
    this.autoSaveKey = 'commercial-modification-registration';
    // Initialize the informative model and ensure sub-models are created
    this.commercialModificationModel.buildForm(); // This initializes all sub-models
    this.model = this.commercialModificationModel;

    // Initialize steps with forms
    this.steps = createCommercialModificationSteps(
      this.fb,
      this.commercialModificationModel,
      this.translate
    );
  }

  // region draft build
  private syncModelFromStepper(model: CommercialModification): CommercialModification {
    const eventDate =
      this.getStepById('commercial-modification-event-date')?.form?.getRawValue?.() ??
      this.getStepById('commercial-modification-event-date')?.form?.value;
    const eventOwner =
      this.getStepById('commercial-modification-event-owner-details')?.form?.getRawValue?.() ??
      this.getStepById('commercial-modification-event-owner-details')?.form?.value;
    const eventLocation =
      this.getStepById('commercial-modification-event-location')?.form?.getRawValue?.() ??
      this.getStepById('commercial-modification-event-location')?.form?.value;

    const eventRequest =
      this.getStepById('commercial-modification-event-request')?.form?.getRawValue?.() ??
      this.getStepById('commercial-modification-event-request')?.form?.value;

    const orderSummary =
      this.getStepById('commercial-modification-order-summary')?.form?.getRawValue?.() ??
      this.getStepById('commercial-modification-order-summary')?.form?.value;
    if (eventDate) Object.assign(model.commercialDate, eventDate);
    if (eventLocation) Object.assign(model.commercialPlace, eventLocation);
    if (orderSummary) Object.assign(model.declaration, orderSummary);

    // preserve id/requestNumber (سواء draft أو edit)
    const list = this.activatedRoute.snapshot.data['list'];
    const apiModel = (this.isDraft ? list?.draft : list?.commercial) ?? null;

    if (apiModel?.requestNumber) model.requestNumber = apiModel.requestNumber;
    // if (apiModel?.id) model.id = apiModel.id;

    return model;
  }

  private preparePayloadForApi(model: CommercialModification): any {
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
    // TARGET ENTETIES
    const targetEntities = payload?.commercialParticipantsData;
    if (Array.isArray(targetEntities?.commercialTargetEntities)) {
      targetEntities.commercialTargetEntities = targetEntities.commercialTargetEntities.map(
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
      payload.commercialClassificationAndTitle.fkServiceId = SERVICES_ENUM.COMMERCIAL;
    }

    return payload;
  }
  private safeTime(date?: Date | null): string | null {
    return date ? dateToTimeOnlyString(date) : null;
  }

  protected override onInit(): void {
    this.breadcrumbs = [{ label: 'COMMERCIAL.COMMERCIAL_EVENT' }];
    const commercialFromApi = this.activatedRoute.snapshot.data['list']?.commercial ?? null;
    const draftFromApi = this.activatedRoute.snapshot.data['list']?.draft ?? null;
    const copyCommercialFromApi = this.activatedRoute.snapshot.data['list']?.copyCommercial ?? null;
    const updateCommercialModificationFromApi =
      this.activatedRoute.snapshot.data['list']?.updateCommercialModification ?? null;
    const listData = this.activatedRoute.snapshot.data['list'];
    this.targetGroupLookup = listData?.targetGroup ?? [];
    this.paymentLookup = listData?.payment ?? [];
    this.mediaCoverageLookup = listData?.levelMediaCoverage ?? [];
    this.isDraft = !!this.activatedRoute.snapshot.paramMap.get('requestNumber');
    this.isEdit = !!this.activatedRoute.snapshot.paramMap.get('commercialId');
    this.isCopy = !!this.activatedRoute.snapshot.paramMap.get('requestNumberCopy');
    this.isUpdateCommercialModificationRequestNumber = !!this.activatedRoute.snapshot.paramMap.get(
      'updateCommercialModificationRequestNumber'
    );

    this.loadCommercial();
    // The portal calendar is switched off for modification requests.
    // Only a modification returned for completion of requirements comes back with
    // calendar documents of its own; every other visit starts without any, which
    // also clears whatever an abandoned visit left behind.
    // this.calendarAttachments.restoreFromRequest(
    //   this.getStepById('commercial-modification-order-summary')?.form,
    //   'addedToElectronicPortalCalendar',
    //   this.isUpdateCommercialModificationRequestNumber && updateCommercialModificationFromApi
    //     ? {
    //         requestNumber: updateCommercialModificationFromApi.requestNumber,
    //         termsAndConditionsAgreement: updateCommercialModificationFromApi.declaration,
    //       }
    //     : null
    // );
    if (this.isDraft && draftFromApi) {
      this.commercialModificationModel = draftFromApi;
      this.patchFormFromApi(draftFromApi);
      return;
    }
    if (this.isEdit && commercialFromApi) {
      this.commercialModificationModel = commercialFromApi;
      this.patchFormFromApi(commercialFromApi);
      return;
    }

    if (this.isCopy && copyCommercialFromApi) {
      this.commercialModificationModel = copyCommercialFromApi;
      delete (this.commercialModificationModel as any).id;
      delete (this.commercialModificationModel as any).requestNumber;
      this.patchFormFromApi(copyCommercialFromApi);
      return;
    }
    if (this.isUpdateCommercialModificationRequestNumber && updateCommercialModificationFromApi) {
      this.commercialModificationModel = updateCommercialModificationFromApi;
      this.patchFormFromApi(updateCommercialModificationFromApi);
      return;
    }
  }
  loadCommercial() {
    this.commercialModificationModel = this.activatedRoute.snapshot.data['list']?.commercial;
  }
  private patchFormFromApi(api: CommercialModification) {
    if (api.commercialDate.issueDateGregorian != null) {
      api.commercialDate.issueDateGregorian = toDateTime(api.commercialDate.issueDateGregorian);
    }

    if (api.commercialDate.dueDateGregorian != null) {
      api.commercialDate.dueDateGregorian = toDateTime(api.commercialDate.dueDateGregorian);
    }

    if (api.commercialDate.timeFrom != null) {
      api.commercialDate.timeFrom = timeStringToDate(api.commercialDate.timeFrom as any);
    }

    if (api.commercialDate.timeTo != null) {
      api.commercialDate.timeTo = timeStringToDate(api.commercialDate.timeTo as any);
    }
    if (api.commercialModifyToggle) {
      api.commercialModifyToggle.isDateChanged = api.commercialModifyToggle.isDateChanged;
      api.commercialModifyToggle.isPlaceChanged = api.commercialModifyToggle.isPlaceChanged;
    }

    const locationId = Number(api.commercialPlace?.fkLocationId);

    const patchSteps = () => {
      const steps = [
        {
          id: 'commercial-modification-event-date',
          data: api.commercialDate,
        },
        {
          id: 'commercial-modification-event-location',
          data: api.commercialPlace,
        },
        {
          id: 'commercial-modification-event-reason',
          data: api.commercialModifyReason,
        },
        {
          id: 'commercial-modification-event-request',
          data: {
            ...api.commercialDate,
            ...api.commercialPlace,
            ...api.commercialModifyToggle,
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

      api.commercialPlace.halls = this.mapApiToLookup(
        this.hallsModel,
        api.commercialPlace.halls ?? [],
        'fkHallId'
      );

      this.localStorageService.set(LOCALSTORAGE_ENUM.HALLS, api.commercialPlace.halls);

      patchSteps();
    });
  }
  private mapApiToLookup<T extends { id: any }>(options: T[], apiData: any[], apiKey: string): T[] {
    return options.filter((opt) => apiData?.some((api) => api[apiKey] === opt.id));
  }
  getHalls = (LocationId: number) => {
    return this.commercialModificationService.getHalls(LocationId);
  };

  protected override onStepChanged(event: {
    id: string;
    index: number;
    direction: 'forward' | 'backward';
  }): void {}

  override saveFail(error: Error): void {}
  override afterSave(model: CommercialModification, dialogRef: MatDialogRef<any, any>): void {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
    // setTimeout(() => {
    //   this.router.navigate(['/my-orders']);
    // }, 1000);
  }
  override beforeSave(
    model: CommercialModification,
    form: FormGroup
  ): Observable<boolean> | boolean {
    const data = this.mergeAllStepperValues();

    if (data['commercial-modification-event-request']) {
      debugger;
      const stepData = data['commercial-modification-event-request'];
      // Object.assign(model.commercialDate, {
      //   ...stepData.commercialDate,
      // });
      // Object.assign(model.commercialPlace, stepData.commercialPlace);
      // Object.assign(model.commercialModifyToggle, stepData.commercialModifyToggle);

      this.mapFormGroupToModel(model.commercialDate, stepData, () =>
        new CommercialEventDate().buildForm()
      );

      this.mapFormGroupToModel(model.commercialPlace, stepData, () =>
        new CommercialEventPlace().buildForm()
      );
      this.mapFormGroupToModel(model.commercialModifyToggle, stepData, () =>
        new CommercialModifyToggle().buildForm()
      );
    }

    if (data['commercial-modification-event-reason']) {
      Object.assign(model.commercialModifyReason, data['commercial-modification-event-reason']);
    }

    if (data['commercial-modification-order-summary']) {
      // الـ note بتتبعت في جذر الـ payload مش جوه declaration، الباك اند بيقرأها من note.externalMessage
      const { note, ...declaration } = data['commercial-modification-order-summary'] as Record<string, any>;
      Object.assign(model.declaration, declaration);
      model.note = note?.externalMessage ? note : undefined;
    }

    const apiCommercial = this.activatedRoute.snapshot.data['list']?.commercial;
    if (apiCommercial?.requestNumber && !this.isUpdateCommercialModificationRequestNumber) {
      model.requestNumber = apiCommercial.requestNumber;
    }

    const updateCommercialModification =
      this.activatedRoute.snapshot.data['list']?.updateCommercialModification;
    if (
      updateCommercialModification?.requestNumber &&
      this.isUpdateCommercialModificationRequestNumber
    ) {
      model.requestNumber = updateCommercialModification.requestNumber;
      model.id = updateCommercialModification.id;
    }

    // if (apiCommercial?.id) {
    //   model.id = apiCommercial.id;
    // }

    model.fkServiceId = SERVICES_ENUM.COMMERCIAL;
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

    this.commercialModificationService.saveDraft(apiModel as any).subscribe({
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
    this.blockSubmitWithoutDeclarations(e, 'commercial-modification-order-summary');
  }

  protected override getFinalButtonLabel(): string {
    return 'COMMON.SUBMIT';
  }
}
