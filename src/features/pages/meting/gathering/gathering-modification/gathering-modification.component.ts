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
import { GatheringModification } from '@shared/models/features/meeting/gathering/gathering-modification';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { SharedMeetingEventDates } from '@shared/models/features/meeting/meeting-shared-models/meeting-shared-date';
import { SharedMeetingEventLocation } from '@shared/models/features/meeting/meeting-shared-models/meeting-shared-event-location';
import { SharedMeetingModifyToggle } from '@shared/models/features/meeting/meeting-shared-models/meeting-shared-modify-toggle';
import { createGatheringModificationSteps } from './gathering-modification-steps.config';
import { GatheringModificationService } from '@core/services/features/meeting/gathering-modification';

@Component({
  selector: 'app-gathering-modification',
  imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslateModule,
  ],
  templateUrl: './gathering-modification.component.html',
})
export class GatheringModificationComponent
  extends BaseStepperHostComponent<GatheringModification>
  implements OnInit
{
  override form!: FormGroup<any>;
  override model!: GatheringModification;
  gatheringModificationModel = new GatheringModification();
  @ViewChild('stepperRef') stepper!: StepperApi;

  gatheringModification: GatheringModification = new GatheringModification();
  steps: ReturnType<typeof createGatheringModificationSteps>;
  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;
  targetGroupLookup = [];
  paymentLookup = [];
  mediaCoverageLookup = [];
  hallsModel: any = [];
  isDraft = false;
  isEdit = false;
  isCopy = false;
  isGatheringModificationRequestNumber = false;
  isHitUpdateRoute = false;

  constructor(
    router: Router,
    private fb: FormBuilder,
    private gatheringModificationService: GatheringModificationService,
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private dialog: MatDialog,
    private localStorageService: LocalStorageService
  ) {
    super(router);
    // Set gathering-specific configuration
    this.orientation = 'vertical';
    this.autoSaveKey = 'gathering-modification-registration';
    // Initialize the model and ensure sub-models are created
    this.gatheringModificationModel.buildForm(); // This initializes all sub-models
    this.model = this.gatheringModificationModel;

    // Initialize steps with forms
    this.steps = createGatheringModificationSteps(
      this.fb,
      this.gatheringModificationModel,
      this.translate
    );
  }

  // region draft build
  private syncModelFromStepper(model: GatheringModification): GatheringModification {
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
    if (eventDate) Object.assign(model.meetingDate, eventDate);
    if (eventLocation) Object.assign(model.meetingHostPlaceModel, eventLocation);
    if (orderSummary) Object.assign(model.declaration, orderSummary);

    // preserve id/requestNumber
    const list = this.activatedRoute.snapshot.data['list'];
    const apiModel = (this.isDraft ? list?.draft : list?.meetingMainData) ?? null;

    if (apiModel?.requestNumber) model.requestNumber = apiModel.requestNumber;

    return model;
  }

  private preparePayloadForApi(model: GatheringModification): any {
    const payload: any =
      typeof structuredClone === 'function'
        ? structuredClone(model)
        : JSON.parse(JSON.stringify(model));

    // --- timeFrom/timeTo
    if (payload?.meetingDate) {
      payload.meetingDate.issueAppointment = this.safeTime(model.meetingDate?.issueAppointment);
      payload.meetingDate.dueAppointment = this.safeTime(model.meetingDate?.dueAppointment);
    }

    // attendance mapping
    if (payload?.meetingDate) {
      payload.meetingDate.issueAppointment = this.safeTime(model.meetingDate?.issueAppointment);
      payload.meetingDate.dueAppointment =
        this.safeTime(model.meetingDate?.dueAppointment as unknown as Date) ?? null;
    }

    // informativeAttendance mapping
    const categoryAndAddress = payload?.meetingRequestCategoryAndAddressModel;
    if (categoryAndAddress) {
      // target groups
      const tgs = categoryAndAddress?.meetingTargetGroups;
      if (Array.isArray(tgs)) {
        const hasOther = tgs.some((item: any) => item?.id === 'other');
        if (hasOther) {
          delete categoryAndAddress.meetingTargetGroups;
        } else {
          categoryAndAddress.meetingTargetGroups = tgs.map((item: any) => ({
            fkTargetGroup: item?.id,
          }));
        }
      }
    }
    //  halls
    const place = payload?.meetingHostPlaceModel;
    if (place && Array.isArray(place?.hallIds)) {
      place.hallIds = place.hallIds.map((item: any) => ({
        fkHallId: item?.fkHallId ?? item?.hall?.id ?? item?.id,
      }));
    }

    //  media coverage levels
    const main = payload?.meetingRequestCategoryAndAddressModel;
    // if (payload?.meetingRequestCategoryAndAddressModel) {
    //   payload.meetingRequestCategoryAndAddressModel.service =
    //     payload.meetingRequestCategoryAndAddressModel.service?.id;
    // }

    if (main && Array.isArray(main?.meetingMediaCoverageLevels)) {
      main.meetingMediaCoverageLevels = main.meetingMediaCoverageLevels.map((item: any) => ({
        fkMediaCoverageLevel: item?.id,
      }));
    }
    // if (Array.isArray(payload.meetingRequestDataModel?.meetingTargetGroups)) {
    //   payload.meetingRequestDataModel.meetingTargetGroups = payload.meetingRequestDataModel.meetingTargetGroups.map(
    //     (item: any) => ({
    //       fkTargetGroup: item.id,
    //     })
    //   );
    // }

    // if (payload?.summitSpeakersParticipants) {
    //   payload.summitSpeakersParticipants.summitParticipatingCountries =
    //     payload.summitSpeakersParticipants.summitParticipatingCountries?.map((item: any) => ({
    //       fkCountryId: item.id,
    //     }));
    // }

    // delete
    if (payload && '$$__service_name__$$' in payload) delete payload['$$__service_name__$$'];
    if (payload?.informativeManagerModalDataModel) delete payload.informativeManagerModalDataModel;

    if (payload?.meetingRequestOwnerDataModel) {
      delete payload.meetingRequestOwnerDataModel.mangersData;
    }

    if (payload?.meetingRequestCategoryAndAddressModel) {
      delete payload.meetingRequestCategoryAndAddressModel.service;
    }

    //  if (payload?.meetingRequestCategoryAndAddressModel) {
    //    payload.meetingRequestCategoryAndAddressModel.fkServiceId = SERVICE_TYPE_ENUM.GATHERING;
    //  }

    return payload;
  }

  private safeTime(date?: Date | null): string | null {
    return date ? dateToTimeOnlyString(date) : null;
  }

  protected override onInit(): void {
    this.breadcrumbs = [
      { label: 'INFORMATIVE.MAIN' },
      { label: 'INFORMATIVE_MODIFICATION.EDIT_REQUEST_DATA' },
    ];
    const commercialFromApi = this.activatedRoute.snapshot.data['list']?.meetingMainData ?? null;
    const draftFromApi = this.activatedRoute.snapshot.data['list']?.draft ?? null;
    const copyGatheringFromApi = this.activatedRoute.snapshot.data['list']?.copyGathering ?? null;
    const updateGatheringModificationFromApi =
      this.activatedRoute.snapshot.data['list']?.updateMeetingModification ?? null;
    const listData = this.activatedRoute.snapshot.data['list'];
    this.targetGroupLookup = listData?.targetGroup ?? [];
    this.paymentLookup = listData?.payment ?? [];
    this.mediaCoverageLookup = listData?.levelMediaCoverage ?? [];
    this.isDraft = !!this.activatedRoute.snapshot.paramMap.get('requestNumber');
    this.isEdit = !!this.activatedRoute.snapshot.paramMap.get('gatheringId');
    this.isCopy = !!this.activatedRoute.snapshot.paramMap.get('requestNumberCopy');
    this.isGatheringModificationRequestNumber = !!this.activatedRoute.snapshot.paramMap.get(
      'updateGatheringModificationRequestNumber'
    );

    this.loadCommercial();
    if (this.isDraft && draftFromApi) {
      this.gatheringModificationModel = draftFromApi;
      this.patchFormFromApi(draftFromApi);
      return;
    }
    if (this.isEdit && commercialFromApi) {
      this.gatheringModificationModel = commercialFromApi;
      this.patchFormFromApi(commercialFromApi);
      return;
    }

    if (this.isCopy && copyGatheringFromApi) {
      this.gatheringModificationModel = copyGatheringFromApi;
      delete (this.gatheringModificationModel as any).id;
      delete (this.gatheringModificationModel as any).requestNumber;
      this.patchFormFromApi(copyGatheringFromApi);
      return;
    }
    if (this.isGatheringModificationRequestNumber && updateGatheringModificationFromApi) {
      this.gatheringModificationModel = updateGatheringModificationFromApi;
      this.patchFormFromApi(updateGatheringModificationFromApi);
      return;
    }
  }

  loadCommercial() {
    this.gatheringModificationModel = this.activatedRoute.snapshot.data['list']?.meetingMainData;
  }

  private patchFormFromApi(api: GatheringModification) {
    if (api.meetingDate.issueDateGregorian != null)
      api.meetingDate.issueDateGregorian = toDateTime(api.meetingDate.issueDateGregorian);

    if (api.meetingDate.dueDateGregorian != null)
      api.meetingDate.dueDateGregorian = toDateTime(api.meetingDate.dueDateGregorian);

    if (api.meetingDate.issueAppointment != null)
      api.meetingDate.issueAppointment = timeStringToDate(api.meetingDate.issueAppointment as any);
    if (api.meetingDate.dueAppointment != null)
      api.meetingDate.dueAppointment = timeStringToDate(api.meetingDate.dueAppointment as any);
    if (api.requestNumber != null) api.requestNumber = api.requestNumber;

    if (api.meetingModifyToggle) {
      api.meetingModifyToggle.isDateChanged = api.meetingModifyToggle.isDateChanged;
      api.meetingModifyToggle.isPlaceChanged = api.meetingModifyToggle.isPlaceChanged;
    }

    const locationId = Number(api.meetingHostPlaceModel?.fkLocationId);
    const patchSteps = () => {
      const steps = [
        {
          id: 'modification-event-date',
          data: api.meetingDate,
        },
        {
          id: 'modification-event-location',
          data: api.meetingHostPlaceModel,
        },
        {
          id: 'modification-event-reason',
          data: api.meetingModifyReason,
        },
        {
          id: 'modification-event-request',
          data: {
            ...api.meetingDate,
            ...api.meetingHostPlaceModel,
            ...api.meetingModifyToggle,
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
      api.meetingHostPlaceModel.hallIds = this.mapApiToLookup(
        this.hallsModel,
        api.meetingHostPlaceModel.hallIds ?? [],
        'fkHallId'
      );
      this.localStorageService.set(LOCALSTORAGE_ENUM.HALLS, api.meetingHostPlaceModel.hallIds);
      patchSteps();
    });
  }

  private mapApiToLookup<T extends { id: any }>(options: T[], apiData: any[], apiKey: string): T[] {
    return options.filter((opt) => apiData?.some((api) => api[apiKey] === opt.id));
  }

  getHalls = (LocationId: number) => {
    return this.gatheringModificationService.getHalls(LocationId);
  };

  protected override onStepChanged(event: {
    id: string;
    index: number;
    direction: 'forward' | 'backward';
  }): void {}

  override saveFail(error: Error): void {}
  override afterSave(model: GatheringModification, dialogRef: MatDialogRef<any, any>): void {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
  }

  override beforeSave(
    model: GatheringModification,
    form: FormGroup
  ): Observable<boolean> | boolean {
    const data = this.mergeAllStepperValues();
    if (data['modification-event-request']) {
      const stepData = data['modification-event-request'];

      this.mapFormGroupToModel(model.meetingDate, stepData, () =>
        new SharedMeetingEventDates().buildForm()
      );

      this.mapFormGroupToModel(model.meetingHostPlaceModel, stepData, () =>
        new SharedMeetingEventLocation().buildForm()
      );
      this.mapFormGroupToModel(model.meetingModifyToggle, stepData, () =>
        new SharedMeetingModifyToggle().buildForm()
      );
    }

    if (data['modification-event-reason']) {
      Object.assign(model.meetingModifyReason, data['modification-event-reason']);
    }

    if (data['modification-order-summary']) {
      // الـ note بتتبعت في جذر الـ payload مش جوه declaration، الباك اند بيقرأها من note.externalMessage
      const { note, ...declaration } = data['modification-order-summary'] as Record<string, any>;
      Object.assign(model.declaration, declaration);
      model.note = note?.externalMessage ? note : undefined;
    }
    debugger;

    const apiGathering = this.activatedRoute.snapshot.data['list']?.meetingMainData;
    if (apiGathering?.requestNumber && !this.isGatheringModificationRequestNumber) {
      // model.requestNumber = apiGathering.requestNumber;
    }

    const updateGatheringModificationModel =
      this.activatedRoute.snapshot.data['list']?.updateMeetingModification;
    if (
      updateGatheringModificationModel?.requestNumber &&
      this.isGatheringModificationRequestNumber
    ) {
      model.requestNumber = updateGatheringModificationModel.requestNumber;
      model.id = updateGatheringModificationModel.id;
    }

    if (updateGatheringModificationModel && updateGatheringModificationModel.meetingModifyReason) {
      model.fkParentId = updateGatheringModificationModel.meetingRequestDetails.id;
      this.isHitUpdateRoute = true;
    }
    if (apiGathering) {
      this.isHitUpdateRoute = false;
      model.fkParentId = apiGathering.id;
    }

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
    const result = this.beforeSave(this.model, this.form);

    if (this.isHitUpdateRoute == true) {
      if (result) {
        this.gatheringModificationService.updateGatheringModification(this.model).subscribe({
          next: () => {
            this.alertService.showSuccessMessage({ messages: ['COMMON.UPDATED_SUCCESSFULLY'] });
            this.router.navigate(['/my-orders']);
          },
          error: () => {
            const successObject = { messages: ['COMMON.SOMETHING_WENT_WRONG'] };
            this.alertService.showErrorMessage(successObject);
          },
        });
      }
    } else {
      this.save$.next();
    }
  }

  protected override onSaveDraftHandler(): void {
    this.syncModelFromStepper(this.model);
    const payload = this.preparePayloadForApi(this.model);
    const requestNumber = this.activatedRoute.snapshot.paramMap.get('requestNumber') ?? '';
    const apiModel = {
      requestNumber,
      jsonValue: JSON.stringify(payload),
    };

    this.gatheringModificationService.saveDraft(apiModel as any).subscribe({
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
