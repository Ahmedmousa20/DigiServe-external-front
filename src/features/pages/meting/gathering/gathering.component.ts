import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Breadcrumb } from 'primeng/breadcrumb';
import { ConfigStepperComponent, StepDefinition, StepperApi } from '@shared/components/stepper';
import { StepperFooterComponent } from '@shared/components/stepper';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { BaseStepperHostComponent } from '@shared/components/stepper';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { MenuItem } from 'primeng/api';
import { MatDialog } from '@angular/material/dialog';
import { dateToTimeOnlyString, timeStringToDate, toDateTime } from '@core/utils/general-helper';
import { MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { Gathering } from '@shared/models/features/meeting/gathering/gathering';
import { APPLICATION_SERVICES_ENUM } from '@core/enums/application-services';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { createGatheringSteps } from './gathering-steps.config';
import { GatheringService } from '@core/services/features/meeting/gathering';
import { StepperReturnedForModificationNotesComponent } from '@shared/stepper-returned-for-modification-notes/stepper-returned-for-modification-notes.component';

@Component({
  selector: 'app-gathering',
  standalone: true,
  imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslateModule,
    StepperReturnedForModificationNotesComponent,
  ],
  templateUrl: './gathering.component.html',
})
export class GatheringComponent extends BaseStepperHostComponent<Gathering> implements OnInit {
  override form!: FormGroup<any>;
  override model!: Gathering;
  gatheringModel = new Gathering();
  @ViewChild('stepperRef') stepper!: StepperApi;

  gathering: Gathering = new Gathering();
  steps: ReturnType<typeof createGatheringSteps>;
  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;
  targetGroupLookup = [];
  paymentLookup = [];
  mediaCoverageLookup = [];
  countryLookup = [];
  hallsModel: any = [];
  isDraft = false;
  isEdit = false;
  isCopy = false;
  requestNumber: string = '';

  constructor(
    router: Router,
    private fb: FormBuilder,
    private gatheringService: GatheringService,
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private dialog: MatDialog
  ) {
    super(router);
    // Set gathering-specific configuration
    this.orientation = 'vertical';
    this.autoSaveKey = 'gathering-registration';
    // Initialize the informative model and ensure sub-models are created
    this.gathering.buildForm(); // This initializes all sub-models
    this.model = this.gathering;

    // Initialize steps with forms
    this.steps = createGatheringSteps(this.fb, this.gathering, this.translate);
  }

  // region draft build
  private syncModelFromStepper(model: Gathering): Gathering {
    const eventDetails =
      this.getStepById('event-details')?.form?.getRawValue?.() ??
      this.getStepById('event-details')?.form?.value;

    const eventNames =
      this.getStepById('event-names')?.form?.getRawValue?.() ??
      this.getStepById('event-names')?.form?.value;

    const eventOwner =
      this.getStepById('event-owner-details')?.form?.getRawValue?.() ??
      this.getStepById('event-owner-details')?.form?.value;

    const eventLocation =
      this.getStepById('event-location')?.form?.getRawValue?.() ??
      this.getStepById('event-location')?.form?.value;

    const attachments =
      this.getStepById('attachments')?.form?.getRawValue?.() ??
      this.getStepById('attachments')?.form?.value;

    const orderSummary =
      this.getStepById('order-summary')?.form?.getRawValue?.() ??
      this.getStepById('order-summary')?.form?.value;

    if (eventDetails) Object.assign(model.meetingRequestCategoryAndAddressModel, eventDetails);
    if (eventNames) Object.assign(model.meetingRequestDataModel, eventNames);
    if (eventOwner) Object.assign(model.meetingRequestOwnerDataModel, eventOwner);
    if (eventLocation) Object.assign(model.meetingHostPlaceModel, eventLocation);
    if (attachments) Object.assign(model.serviceAttachmentModel, attachments);
    if (orderSummary) Object.assign(model.meetingRequestApprovalModel, orderSummary);

    // preserve id/requestNumber (سواء draft أو edit)
    const list = this.activatedRoute.snapshot.data['list'];
    const apiModel = (this.isDraft ? list?.draft : list?.meetingMainData) ?? null;

    if (apiModel?.requestNumber) model.requestNumber = apiModel.requestNumber;
    if (apiModel?.id) model.id = apiModel.id;

    return model;
  }

  private preparePayloadForApi(model: Gathering): any {
    const payload: any =
      typeof structuredClone === 'function'
        ? structuredClone(model)
        : JSON.parse(JSON.stringify(model));

    // --- timeFrom/timeTo
    if (payload?.meetingRequestCategoryAndAddressModel) {
      payload.meetingRequestCategoryAndAddressModel.issueAppointment = this.safeTime(
        model.meetingRequestCategoryAndAddressModel?.issueAppointment
      );
      payload.meetingRequestCategoryAndAddressModel.dueAppointment =
        this.safeTime(
          model.meetingRequestCategoryAndAddressModel?.dueAppointment as unknown as Date
        ) ?? null;
    }

    // informativeAttendance mapping
    const categoryAndAddress = payload?.meetingRequestCategoryAndAddressModel;
    if (categoryAndAddress) {
      if (payload.meetingRequestCategoryAndAddressModel.fkActiveParticipantId == 'other') {
        payload.meetingRequestCategoryAndAddressModel.fkActiveParticipantId = null;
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

    if (main && Array.isArray(main?.meetingMediaCoverageLevels)) {
      main.meetingMediaCoverageLevels = main.meetingMediaCoverageLevels.map((item: any) => ({
        fkMediaCoverageLevel: item?.id,
      }));
    }

    // delete
    if (payload && '$$__service_name__$$' in payload) delete payload['$$__service_name__$$'];
    if (payload?.informativeManagerModalDataModel) delete payload.informativeManagerModalDataModel;

    if (payload?.meetingRequestOwnerDataModel) {
      delete payload.meetingRequestOwnerDataModel.mangersData;
    }

    if (payload?.meetingRequestCategoryAndAddressModel) {
      delete payload.meetingRequestCategoryAndAddressModel.service;
    }
    if (payload?.meetingHostPlaceModel) {
      delete payload.meetingHostPlaceModel.eventVenueSpace;
    }

    if (payload?.meetingRequestCategoryAndAddressModel) {
      payload.meetingRequestCategoryAndAddressModel.fkServiceId = SERVICE_TYPE_ENUM.GATHERING;
    }

    return payload;
  }
  private safeTime(date?: Date | null): string | null {
    return date ? dateToTimeOnlyString(date) : null;
  }

  protected override onInit(): void {
    this.breadcrumbs = [{ label: 'INFORMATIVE.MAIN' }, { label: 'GATHERING.BREADCRUMB_GATHERING' }];
    let seminarFromApi = this.activatedRoute.snapshot.data['list']?.meetingMainData ?? null;

    const draftFromApi = this.activatedRoute.snapshot.data['list']?.draft ?? null;
    const copyGatheringFromApi = this.activatedRoute.snapshot.data['list']?.copyGathering ?? null;
    const listData = this.activatedRoute.snapshot.data['list'];
    this.targetGroupLookup = listData?.targetGroup ?? [];
    this.paymentLookup = listData?.payment ?? [];
    this.countryLookup = listData?.country ?? [];
    this.mediaCoverageLookup = listData?.levelMediaCoverage ?? [];
    this.isDraft = !!this.activatedRoute.snapshot.paramMap.get('requestNumber');
    this.isEdit = !!this.activatedRoute.snapshot.paramMap.get('gatheringId');
    this.requestNumber = this.activatedRoute.snapshot.params['gatheringId'] || '';

    this.isCopy = !!this.activatedRoute.snapshot.paramMap.get('requestNumberCopy');
    this.loadConsumptive();
    if (this.isDraft && draftFromApi) {
      this.gatheringModel = draftFromApi;
      this.patchFormFromApi(draftFromApi);
      return;
    }

    if (this.isEdit && seminarFromApi) {
      this.gatheringModel = seminarFromApi;
      this.patchFormFromApi(seminarFromApi);
      return;
    }

    if (this.isCopy && copyGatheringFromApi) {
      this.gatheringModel = copyGatheringFromApi;
      delete (this.gatheringModel as any).id;
      delete (this.gatheringModel as any).requestNumber;
      this.patchFormFromApi(copyGatheringFromApi);
      return;
    }
  }
  loadConsumptive() {
    this.gatheringModel = this.activatedRoute.snapshot.data['list']?.meetingMainData;
  }
  private patchFormFromApi(api: Gathering) {
    if (api.meetingRequestCategoryAndAddressModel.issueDateGregorian != null)
      api.meetingRequestCategoryAndAddressModel.issueDateGregorian = toDateTime(
        api.meetingRequestCategoryAndAddressModel.issueDateGregorian
      );
    if (api.meetingRequestCategoryAndAddressModel.dueDateGregorian != null)
      api.meetingRequestCategoryAndAddressModel.dueDateGregorian = toDateTime(
        api.meetingRequestCategoryAndAddressModel.dueDateGregorian
      );
    if (api.meetingRequestCategoryAndAddressModel.issueAppointment != null)
      api.meetingRequestCategoryAndAddressModel.issueAppointment = timeStringToDate(
        api.meetingRequestCategoryAndAddressModel.issueAppointment as any
      );
    if (api.meetingRequestCategoryAndAddressModel.dueAppointment != null)
      api.meetingRequestCategoryAndAddressModel.dueAppointment = timeStringToDate(
        api.meetingRequestCategoryAndAddressModel.dueAppointment as any
      );
    if (api.requestNumber != null) api.requestNumber = api.requestNumber;

    const steps = [
      { id: 'event-details', data: api.meetingRequestCategoryAndAddressModel },
      { id: 'event-names', data: api.meetingRequestDataModel },
      { id: 'event-owner-details', data: api.meetingRequestOwnerDataModel },
      { id: 'event-location', data: api.meetingHostPlaceModel },
      { id: 'attachments', data: api.serviceAttachmentModel },
    ];

    steps.forEach((step) => {
      this.getStepById(step.id)?.form?.patchValue(step.data, { emitEvent: false });
    });
    // halls
    this.getHalls(Number(api.meetingHostPlaceModel.fkLocationId)).subscribe((halls: any) => {
      this.hallsModel = halls;

      api.meetingHostPlaceModel.hallIds = this.mapApiToLookup(
        this.hallsModel,
        api.meetingHostPlaceModel.hallIds ?? [],
        'fkHallId'
      );

      this.getStepById('event-location')?.form?.patchValue(api.meetingHostPlaceModel, {
        emitEvent: false,
      });
    });
    // consumptiveMediaCoverageLevels
    api.meetingRequestCategoryAndAddressModel.meetingMediaCoverageLevels = this.mapApiToLookup(
      this.mediaCoverageLookup,
      api.meetingRequestCategoryAndAddressModel.meetingMediaCoverageLevels ?? [],
      'fkMediaCoverageLevel'
    );
    if (api.meetingRequestCategoryAndAddressModel.activeParticipantName !== null) {
      (api.meetingRequestCategoryAndAddressModel.fkActiveParticipantId as any) = 'other';
    }

    this.getStepById('event-details')?.form?.patchValue(api.meetingRequestCategoryAndAddressModel, {
      emitEvent: false,
    });
    this.getStepById('event-names')?.form?.patchValue(api.meetingRequestDataModel, {
      emitEvent: false,
    });
    this.getStepById('event-owner-details')?.form?.patchValue(api.meetingRequestOwnerDataModel, {
      emitEvent: false,
    });
  }
  private mapApiToLookup<T extends { id: any }>(options: T[], apiData: any[], apiKey: string): T[] {
    return options.filter((opt) => apiData?.some((api) => api[apiKey] === opt.id));
  }
  getHalls = (LocationId: number) => {
    return this.gatheringService.getHalls(LocationId);
  };

  protected override onStepChanged(event: {
    id: string;
    index: number;
    direction: 'forward' | 'backward';
  }): void {}

  override saveFail(error: Error): void {}
  override afterSave(model: Gathering, dialogRef: MatDialogRef<any, any>): void {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
  }
  override beforeSave(model: Gathering, form: FormGroup): Observable<boolean> | boolean {
    const gatheringData = this.mergeAllStepperValues();
    if (gatheringData['event-details']) {
      Object.assign(model.meetingRequestCategoryAndAddressModel, gatheringData['event-details']);
    }
    if (gatheringData['event-names']) {
      Object.assign(model.meetingRequestDataModel, gatheringData['event-names']);
    }
    if (gatheringData['event-owner-details']) {
      Object.assign(model.meetingRequestOwnerDataModel, gatheringData['event-owner-details']);
    }
    if (gatheringData['event-location']) {
      Object.assign(model.meetingHostPlaceModel, gatheringData['event-location']);
    }
    if (gatheringData['attachments']) {
      Object.assign(model.serviceAttachmentModel, gatheringData['attachments']);
    }
    if (gatheringData['order-summary']) {
      Object.assign(model.meetingRequestApprovalModel, gatheringData['order-summary']);
    }
    const apiGathering = this.activatedRoute.snapshot.data['list']?.meetingMainData;
    if (apiGathering?.requestNumber) {
      model.requestNumber = apiGathering.requestNumber;
    }

    if (apiGathering?.id) {
      model.id = apiGathering.id;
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

    this.gatheringService.saveDraft(apiModel as any).subscribe({
      next: () => {
        this.openSucessDraftModal();
      },
      error: (err: any) => console.error('Save draft failed:', err),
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
    if (e.nextStep !== null) return;
    const orderSummaryForm = this.getStepById('order-summary')?.form;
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
