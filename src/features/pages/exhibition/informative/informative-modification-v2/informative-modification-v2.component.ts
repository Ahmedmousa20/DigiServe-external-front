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
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { InformativeModificationV2 } from '@shared/models/features/exhibition/informative/informative-modification-v2/informative-modification-v2';
import { createInformativeModificationV2Steps } from './steps.config-informative-modification-v2';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { InformativeEventPlace } from '@shared/models/features/exhibition/informative/forms/informative-event-place';
import { InformativeModifyToggle } from '@shared/models/features/exhibition/informative/informative-modification-v2/forms/informative-modify-toggle';
import { InformativeModificationV2Service } from '@core/services/features/exhibition/informative-modificationV2';
import { MatDialogRef } from '@angular/material/dialog';
import { InformativeDateModificationV2 } from '@shared/models/features/exhibition/informative/informative-modification-v2/forms/informative-date-modification-v2';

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
  templateUrl: './informative-modification-v2.component.html',
})
export class InformativeModificationV2Component
  extends BaseStepperHostComponent<InformativeModificationV2>
  implements OnInit
{
  override form!: FormGroup<any>;
  override model!: InformativeModificationV2;
  informativeModificationModel = new InformativeModificationV2();
  @ViewChild('stepperRef') stepper!: StepperApi;

  informativeModification: InformativeModificationV2 = new InformativeModificationV2();
  steps: ReturnType<typeof createInformativeModificationV2Steps>;
  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;
  targetGroupLookup = [];
  paymentLookup = [];
  mediaCoverageLookup = [];
  hallsModel: any = [];
  isDraft = false;
  isEdit = false;
  isCopy = false;
  isUpdateInformativeModificationRequestNumber = false;

  constructor(
    router: Router,
    private fb: FormBuilder,
    private informativeModificationService: InformativeModificationV2Service,
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private dialog: MatDialog,
    private localStorageService: LocalStorageService
  ) {
    super(router);
    // Set workshop-specific configuration
    this.orientation = 'vertical';
    this.autoSaveKey = 'informative-modification-v2-registration';
    // Initialize the informative model and ensure sub-models are created
    this.informativeModificationModel.buildForm(); // This initializes all sub-models
    this.model = this.informativeModificationModel;

    // Initialize steps with forms
    this.steps = createInformativeModificationV2Steps(
      this.fb,
      this.informativeModificationModel,
      this.translate
    );
  }

  // region draft build
  private syncModelFromStepper(model: InformativeModificationV2): InformativeModificationV2 {
    const eventDate =
      this.getStepById('informative-modification-v2-event-date')?.form?.getRawValue?.() ??
      this.getStepById('informative-modification-v2-event-date')?.form?.value;
    const eventOwner =
      this.getStepById('informative-modification-v2-event-owner-details')?.form?.getRawValue?.() ??
      this.getStepById('informative-modification-v2-event-owner-details')?.form?.value;
    const eventLocation =
      this.getStepById('informative-modification-v2-event-location')?.form?.getRawValue?.() ??
      this.getStepById('informative-modification-v2-event-location')?.form?.value;

    const eventRequest =
      this.getStepById('informative-modification-v2-event-request')?.form?.getRawValue?.() ??
      this.getStepById('informative-modification-v2-event-request')?.form?.value;

    const orderSummary =
      this.getStepById('informative-modification-v2-order-summary')?.form?.getRawValue?.() ??
      this.getStepById('informative-modification-v2-order-summary')?.form?.value;
    if (eventDate) Object.assign(model.informativeDate, eventDate);
    if (eventLocation) Object.assign(model.informativePlace, eventLocation);
    if (orderSummary) Object.assign(model.declaration, orderSummary);

    // preserve id/requestNumber (سواء draft أو edit)
    const list = this.activatedRoute.snapshot.data['list'];
    const apiModel = (this.isDraft ? list?.draft : list?.informative) ?? null;

    if (apiModel?.requestNumber) model.requestNumber = apiModel.requestNumber;
    // if (apiModel?.id) model.id = apiModel.id;

    return model;
  }

  private preparePayloadForApi(model: InformativeModificationV2): any {
    const payload: any =
      typeof structuredClone === 'function'
        ? structuredClone(model)
        : JSON.parse(JSON.stringify(model));

    // --- timeFrom/timeTo
    if (payload?.informativeDate) {
      payload.informativeDate.timeFrom = this.safeTime(model.informativeDate?.timeFrom);
      payload.informativeDate.timeTo = this.safeTime(model.informativeDate?.timeTo);
    }

    // informativeAttendance mapping
    const attendance = payload?.informativeAttendance;
    if (attendance) {
      // paymentValue -> string
      if (attendance.paymentValue != null) {
        attendance.paymentValue = String(attendance.paymentValue);
      }
      // target groups
      const tgs = attendance?.informativeTargetGroups;
      if (Array.isArray(tgs)) {
        const hasOther = tgs.some((item: any) => item?.id === 'other');
        if (hasOther) {
          delete attendance.informativeTargetGroups;
        } else {
          attendance.informativeTargetGroups = tgs.map((item: any) => ({
            fkTargetGroup: item?.id,
          }));
        }
      }
    }
    //  halls
    const place = payload?.informativePlace;
    if (place && Array.isArray(place?.halls)) {
      place.halls = place.halls.map((item: any) => ({
        fkHallId: item?.fkHallId ?? item?.hall?.id ?? item?.id,
      }));
    }

    //  media coverage levels
    const main = payload?.informativeClassificationAndTitle;
    if (payload?.informativeClassificationAndTitle) {
      payload.informativeClassificationAndTitle.service =
        payload.informativeClassificationAndTitle.service?.id;
    }
    // TARGET ENTETIES
    const targetEntities = payload?.informativeParticipantsData;
    if (Array.isArray(targetEntities?.informativeTargetEntities)) {
      targetEntities.informativeTargetEntities = targetEntities.informativeTargetEntities.map(
        (item: any) => ({
          fkTargetEntity: item?.id,
        })
      );
    }

    if (main && Array.isArray(main?.informativeMediaCoverageLevels)) {
      main.informativeMediaCoverageLevels = main.informativeMediaCoverageLevels.map(
        (item: any) => ({
          fkMediaCoverageLevel: item?.id,
        })
      );
    }
    if (Array.isArray(payload.informativeAttendance?.informativeTargetGroups)) {
      payload.informativeAttendance.informativeTargetGroups =
        payload.informativeAttendance.informativeTargetGroups.map((item: any) => ({
          fkTargetGroup: item.id,
        }));
    }

    // delete
    if (payload && '$$__service_name__$$' in payload) delete payload['$$__service_name__$$'];
    if (payload?.informativeManagerModalDataModel) delete payload.informativeManagerModalDataModel;

    if (payload?.informativeEventManager) {
      delete payload.informativeEventManager.mangersData;
    }

    if (payload?.informativeClassificationAndTitle) {
      delete payload.informativeClassificationAndTitle.service;
    }
    delete payload.informativeClassificationAndTitle?.internationalEventDateGregorian;
    delete payload.informativeClassificationAndTitle?.internationalEventDateHijri;
    delete payload.informativeClassificationAndTitle?.internationalVersionNumber;
    delete payload.informativeClassificationAndTitle?.localEventDateGregorian;
    delete payload.informativeClassificationAndTitle?.localEventDateHijri;
    delete payload.informativeClassificationAndTitle?.localVersionNumber;
    delete payload.informativeClassificationAndTitle?.fkcountryId;
    delete payload.informativeClassificationAndTitle?.fkcityId;
    if (payload?.informativeClassificationAndTitle) {
      payload.informativeClassificationAndTitle.fkServiceId = SERVICES_ENUM.INFORMATIVE;
    }

    return payload;
  }
  private safeTime(date?: Date | null): string | null {
    return date ? dateToTimeOnlyString(date) : null;
  }

  protected override onInit(): void {
    this.breadcrumbs = [{ label: 'INFORMATIVE.INTRO_EXHIBITION' }];
    const informativeFromApi = this.activatedRoute.snapshot.data['list']?.informative ?? null;
    const draftFromApi = this.activatedRoute.snapshot.data['list']?.draft ?? null;
    const copyInformativeFromApi =
      this.activatedRoute.snapshot.data['list']?.copyInformative ?? null;
    const updateInformativeModificationV2FromApi =
      this.activatedRoute.snapshot.data['list']?.updateInformativeModification ?? null;
    const listData = this.activatedRoute.snapshot.data['list'];
    this.targetGroupLookup = listData?.targetGroup ?? [];
    this.paymentLookup = listData?.payment ?? [];
    this.mediaCoverageLookup = listData?.levelMediaCoverage ?? [];
    this.isDraft = !!this.activatedRoute.snapshot.paramMap.get('requestNumber');
    this.isEdit = !!this.activatedRoute.snapshot.paramMap.get('informativeId');
    this.isCopy = !!this.activatedRoute.snapshot.paramMap.get('requestNumberCopy');
    this.isUpdateInformativeModificationRequestNumber = !!this.activatedRoute.snapshot.paramMap.get(
      'updateInformativeModificationRequestNumber'
    );

    this.loadInformative();
    // The portal calendar is switched off for modification requests.
    // Only a modification returned for completion of requirements comes back with
    // calendar documents of its own; every other visit starts without any, which
    // also clears whatever an abandoned visit left behind.
    // this.calendarAttachments.restoreFromRequest(
    //   this.getStepById('informative-modification-v2-order-summary')?.form,
    //   'addedToElectronicPortalCalendar',
    //   this.isUpdateInformativeModificationRequestNumber && updateInformativeModificationV2FromApi
    //     ? {
    //         requestNumber: updateInformativeModificationV2FromApi.requestNumber,
    //         termsAndConditionsAgreement: updateInformativeModificationV2FromApi.declaration,
    //       }
    //     : null
    // );
    if (this.isDraft && draftFromApi) {
      this.informativeModificationModel = draftFromApi;
      this.patchFormFromApi(draftFromApi);
      return;
    }
    if (this.isEdit && informativeFromApi) {
      this.informativeModificationModel = informativeFromApi;
      this.patchFormFromApi(informativeFromApi);
      return;
    }

    if (this.isCopy && copyInformativeFromApi) {
      this.informativeModificationModel = copyInformativeFromApi;
      delete (this.informativeModificationModel as any).id;
      delete (this.informativeModificationModel as any).requestNumber;
      this.patchFormFromApi(copyInformativeFromApi);
      return;
    }
    if (
      this.isUpdateInformativeModificationRequestNumber &&
      updateInformativeModificationV2FromApi
    ) {
      this.informativeModificationModel = updateInformativeModificationV2FromApi;
      this.patchFormFromApi(updateInformativeModificationV2FromApi);
      return;
    }
  }
  loadInformative() {
    this.informativeModificationModel = this.activatedRoute.snapshot.data['list']?.informative;
  }
  private patchFormFromApi(api: InformativeModificationV2) {
    debugger;
    if (api.informativeDate.issueDateGregorian != null)
      api.informativeDate.issueDateGregorian = toDateTime(api.informativeDate.issueDateGregorian);
    if (api.informativeDate.dueDateGregorian != null)
      api.informativeDate.dueDateGregorian = toDateTime(api.informativeDate.dueDateGregorian);
    if (api.informativeDate.timeFrom != null)
      api.informativeDate.timeFrom = timeStringToDate(api.informativeDate.timeFrom as any);
    if (api.informativeDate.timeTo != null)
      api.informativeDate.timeTo = timeStringToDate(api.informativeDate.timeTo as any);
    if (api.requestNumber != null) api.requestNumber = api.requestNumber;

    if (api.informativeModifyToggle) {
      api.informativeModifyToggle.isDateChanged = api.informativeModifyToggle.isDateChanged;
      api.informativeModifyToggle.isPlaceChanged = api.informativeModifyToggle.isPlaceChanged;
    }
    const locationId = Number(api.informativePlace?.fkLocationId);
    const patchSteps = () => {
      const steps = [
        {
          id: 'informative-modification-v2-event-date',
          data: api.informativeDate,
        },
        {
          id: 'informative-modification-v2-event-location',
          data: api.informativePlace,
        },
        {
          id: 'informative-modification-v2-event-reason',
          data: api.informativeModifyReason,
        },
        {
          id: 'informative-modification-v2-event-request',
          data: {
            ...api.informativeDate,
            ...api.informativePlace,
            ...api.informativeModifyToggle,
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
      api.informativePlace.halls = this.mapApiToLookup(
        this.hallsModel,
        api.informativePlace.halls ?? [],
        'fkHallId'
      );
      this.localStorageService.set(LOCALSTORAGE_ENUM.HALLS, api.informativePlace.halls);
      patchSteps();
    });
  }
  private mapApiToLookup<T extends { id: any }>(options: T[], apiData: any[], apiKey: string): T[] {
    return options.filter((opt) => apiData?.some((api) => api[apiKey] === opt.id));
  }
  getHalls = (LocationId: number) => {
    return this.informativeModificationService.getHalls(LocationId);
  };

  protected override onStepChanged(event: {
    id: string;
    index: number;
    direction: 'forward' | 'backward';
  }): void {}

  override saveFail(error: Error): void {}
  override afterSave(model: InformativeModificationV2, dialogRef: MatDialogRef<any, any>): void {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
    // setTimeout(() => {
    //   this.router.navigate(['/my-orders']);
    // }, 1000);
  }
  override beforeSave(
    model: InformativeModificationV2,
    form: FormGroup
  ): Observable<boolean> | boolean {
    const data = this.mergeAllStepperValues();

    if (data['informative-modification-v2-event-request']) {
      const stepData = data['informative-modification-v2-event-request'];
      this.mapFormGroupToModel(model.informativeDate, stepData, () =>
        new InformativeDateModificationV2().buildForm()
      );

      this.mapFormGroupToModel(model.informativePlace, stepData, () =>
        new InformativeEventPlace().buildForm()
      );
      this.mapFormGroupToModel(model.informativeModifyToggle, stepData, () =>
        new InformativeModifyToggle().buildForm()
      );
    }

    if (data['informative-modification-v2-event-reason']) {
      Object.assign(
        model.informativeModifyReason,
        data['informative-modification-v2-event-reason']
      );
    }

    if (data['informative-modification-v2-order-summary']) {
      // الـ note بتتبعت في جذر الـ payload مش جوه declaration، الباك اند بيقرأها من note.externalMessage
      const { note, ...declaration } = data['informative-modification-v2-order-summary'] as Record<string, any>;
      Object.assign(model.declaration, declaration);
      model.note = note?.externalMessage ? note : undefined;
    }

    const apiInformative = this.activatedRoute.snapshot.data['list']?.informative;
    if (apiInformative?.requestNumber && !this.isUpdateInformativeModificationRequestNumber) {
      model.requestNumber = apiInformative.requestNumber;
    }

    const updateInformativeModificationV2 =
      this.activatedRoute.snapshot.data['list']?.updateInformativeModification;
    if (
      updateInformativeModificationV2?.requestNumber &&
      this.isUpdateInformativeModificationRequestNumber
    ) {
      model.requestNumber = updateInformativeModificationV2.requestNumber;
      model.id = updateInformativeModificationV2.id;
    }

    // if (apiInformative?.id) {
    //   model.id = apiInformative.id;
    // }

    model.fkServiceId = SERVICES_ENUM.INFORMATIVE;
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

    this.informativeModificationService.saveDraft(apiModel as any).subscribe({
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
    this.blockSubmitWithoutDeclarations(e, 'informative-modification-v2-order-summary');
  }

  protected override getFinalButtonLabel(): string {
    return 'COMMON.SUBMIT';
  }
}
