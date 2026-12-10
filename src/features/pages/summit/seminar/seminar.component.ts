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
import { Seminar } from '@shared/models/features/summit/seminar/seminar';
import { ButtonModule } from 'primeng/button';
import { createSeminarSteps } from './seminar-steps.config';
import { SeminarService } from '@core/services/features/summit/seminar.service';
import { MenuItem } from 'primeng/api';
import { MatDialog } from '@angular/material/dialog';
import { dateToTimeOnlyString, timeStringToDate, toDateTime } from '@core/utils/general-helper';
import { MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { StepperReturnedForModificationNotesComponent } from '@shared/stepper-returned-for-modification-notes/stepper-returned-for-modification-notes.component';

@Component({
  selector: 'app-seminar',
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
  templateUrl: './seminar.component.html',
})
export class SeminarComponent extends BaseStepperHostComponent<Seminar> implements OnInit {
  override form!: FormGroup<any>;
  override model!: Seminar;
  seminarModel = new Seminar();
  @ViewChild('stepperRef') stepper!: StepperApi;

  seminar: Seminar = new Seminar();
  steps: ReturnType<typeof createSeminarSteps>;
  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;
  targetGroupLookup = [];
  participatingEntitiesLookup = [];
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
    private seminarService: SeminarService,
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private dialog: MatDialog
  ) {
    super(router);
    // Set workshop-specific configuration
    this.orientation = 'vertical';
    this.autoSaveKey = 'seminar-registration';
    // Initialize the informative model and ensure sub-models are created
    this.seminar.buildForm(); // This initializes all sub-models
    this.model = this.seminar;

    // Initialize steps with forms
    this.steps = createSeminarSteps(this.fb, this.seminar, this.translate);
  }

  // region draft build
  private syncModelFromStepper(model: Seminar): Seminar {
    const eventDetails =
      this.getStepById('event-details')?.form?.getRawValue?.() ??
      this.getStepById('event-details')?.form?.value;

    const eventAttendance =
      this.getStepById('event-attendance')?.form?.getRawValue?.() ??
      this.getStepById('event-attendance')?.form?.value;

    const eventDate =
      this.getStepById('event-date')?.form?.getRawValue?.() ??
      this.getStepById('event-date')?.form?.value;

    const eventOwner =
      this.getStepById('event-owner-details')?.form?.getRawValue?.() ??
      this.getStepById('event-owner-details')?.form?.value;

    const eventLocation =
      this.getStepById('event-location')?.form?.getRawValue?.() ??
      this.getStepById('event-location')?.form?.value;

    const eventParticipants =
      this.getStepById('event-participantion')?.form?.getRawValue?.() ??
      this.getStepById('event-participantion')?.form?.value;

    const eventSpeakers =
      this.getStepById('event-speakers')?.form?.getRawValue?.() ??
      this.getStepById('event-speakers')?.form?.value;

    const attachments =
      this.getStepById('attachments')?.form?.getRawValue?.() ??
      this.getStepById('attachments')?.form?.value;

    const orderSummary =
      this.getStepById('order-summary')?.form?.getRawValue?.() ??
      this.getStepById('order-summary')?.form?.value;

    if (eventDetails) Object.assign(model.summitClassificationAndTitle, eventDetails);
    if (eventAttendance) Object.assign(model.summitAttendance, eventAttendance);
    if (eventDate) Object.assign(model.summitDate, eventDate);
    if (eventOwner) Object.assign(model.summitOwnerAndStaff, eventOwner);
    if (eventLocation) Object.assign(model.summitPlace, eventLocation);
    if (eventParticipants) Object.assign(model.seminarParticipantsData, eventParticipants);
    if (eventSpeakers) Object.assign(model.summitSpeakersParticipants, eventSpeakers);
    if (attachments) Object.assign(model.serviceAttachmentModel, attachments);
    if (orderSummary) Object.assign(model.termsAndConditionsAgreement, orderSummary);

    // preserve id/requestNumber (سواء draft أو edit)
    const list = this.activatedRoute.snapshot.data['list'];
    const apiModel = (this.isDraft ? list?.draft : list?.summitMainData) ?? null;

    if (apiModel?.requestNumber) model.requestNumber = apiModel.requestNumber;
    if (apiModel?.id) model.id = apiModel.id;

    return model;
  }

  private preparePayloadForApi(model: Seminar): any {
    const payload: any =
      typeof structuredClone === 'function'
        ? structuredClone(model)
        : JSON.parse(JSON.stringify(model));

    // --- timeFrom/timeTo
    if (payload?.summitDate) {
      payload.summitDate.timeFrom = this.safeTime(model.summitDate?.timeFrom);
      payload.summitDate.timeTo = this.safeTime(model.summitDate?.timeTo);
    }

    // informativeAttendance mapping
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
    const place = payload?.consumptivePlace;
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
    // TARGET ENTETIES
    const targetEntities = payload?.seminarParticipantsData;
    if (Array.isArray(targetEntities?.summitTargetEntities)) {
      const hasOther = targetEntities.summitTargetEntities.some(
        (item: any) => item?.id === 'other'
      );
      if (hasOther) {
        delete attendance.summitTargetEntities;
      } else {
        targetEntities.summitTargetEntities = targetEntities.summitTargetEntities.map(
          (item: any) => ({
            fkTargetEntity: item?.id,
          })
        );
      }
    }

    if (main && Array.isArray(main?.summitMediaCoverageLevels)) {
      main.summitMediaCoverageLevels = main.summitMediaCoverageLevels.map((item: any) => ({
        fkMediaCoverageLevel: item?.id,
      }));
    }

    if (payload?.summitSpeakersParticipants) {
      payload.summitSpeakersParticipants.summitParticipatingCountries =
        payload.summitSpeakersParticipants.summitParticipatingCountries?.map((item: any) => ({
          fkCountryId: item.id,
        }));
    }

    // delete
    if (payload && '$$__service_name__$$' in payload) delete payload['$$__service_name__$$'];
    if (payload?.informativeManagerModalDataModel) delete payload.informativeManagerModalDataModel;

    if (payload?.summitOwnerAndStaff) {
      delete payload.summitOwnerAndStaff.mangersData;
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
      payload.summitClassificationAndTitle.fkServiceId = SERVICES_ENUM.SEMINAR;
    }

    return payload;
  }
  private safeTime(date?: Date | null): string | null {
    return date ? dateToTimeOnlyString(date) : null;
  }

  protected override onInit(): void {
    this.breadcrumbs = [{ label: 'INFORMATIVE.MAIN' }, { label: 'SEMINAR.TITLE' }];
    let seminarFromApi = this.activatedRoute.snapshot.data['list']?.summitMainData ?? null;

    const draftFromApi = this.activatedRoute.snapshot.data['list']?.draft ?? null;
    const copySeminarFromApi = this.activatedRoute.snapshot.data['list']?.copySeminar ?? null;
    const listData = this.activatedRoute.snapshot.data['list'];
    this.targetGroupLookup = listData?.targetGroup ?? [];
    this.participatingEntitiesLookup = listData?.participatingEntities ?? [];
    this.paymentLookup = listData?.payment ?? [];
    this.countryLookup = listData?.country ?? [];
    this.mediaCoverageLookup = listData?.levelMediaCoverage ?? [];
    this.isDraft = !!this.activatedRoute.snapshot.paramMap.get('requestNumber');
    this.isEdit = !!this.activatedRoute.snapshot.paramMap.get('seminarId');
    this.requestNumber = this.activatedRoute.snapshot.params['seminarId'] || '';
    this.isCopy = !!this.activatedRoute.snapshot.paramMap.get('requestNumberCopy');
    this.loadConsumptive();
    if (this.isDraft && draftFromApi) {
      this.seminarModel = draftFromApi;
      this.patchFormFromApi(draftFromApi);
      return;
    }

    if (this.isEdit && seminarFromApi) {
      this.seminarModel = seminarFromApi;
      this.patchFormFromApi(seminarFromApi);
      return;
    }

    if (this.isCopy && copySeminarFromApi) {
      this.seminarModel = copySeminarFromApi;
      delete (this.seminarModel as any).id;
      delete (this.seminarModel as any).requestNumber;
      this.patchFormFromApi(copySeminarFromApi);
      return;
    }
  }
  loadConsumptive() {
    this.seminarModel = this.activatedRoute.snapshot.data['list']?.summitMainData;
  }
  private patchFormFromApi(api: Seminar) {
    if (api.summitDate.issueDateGregorian != null)
      api.summitDate.issueDateGregorian = toDateTime(api.summitDate.issueDateGregorian);
    if (api.summitDate.dueDateGregorian != null)
      api.summitDate.dueDateGregorian = toDateTime(api.summitDate.dueDateGregorian);
    if (api.summitDate.timeFrom != null)
      api.summitDate.timeFrom = timeStringToDate(api.summitDate.timeFrom as any);
    if (api.summitDate.timeTo != null)
      api.summitDate.timeTo = timeStringToDate(api.summitDate.timeTo as any);
    if (api.requestNumber != null) api.requestNumber = api.requestNumber;

    const steps = [
      { id: 'event-details', data: api.summitClassificationAndTitle },
      { id: 'event-attendance', data: api.summitAttendance },
      { id: 'event-date', data: api.summitDate },
      { id: 'event-owner-details', data: api.summitOwnerAndStaff },
      { id: 'event-location', data: api.summitPlace },
      { id: 'event-participantion', data: api.seminarParticipantsData },
      { id: 'event-speakers', data: api.summitSpeakersParticipants },
      { id: 'attachments', data: api.serviceAttachmentModel },
    ];

    steps.forEach((step) => {
      this.getStepById(step.id)?.form?.patchValue(step.data, { emitEvent: false });
    });

    // The summary is deliberately left out of the loop above so the applicant
    // re-confirms the consents, but the portal calendar state has to come back.
    this.calendarAttachments.restoreFromRequest(
      this.getStepById('order-summary')?.form,
      'addedToElectronicPortalCalendar',
      api
    );
    // target entites other
    const targetGroupsOther = (api.seminarParticipantsData?.otherTargetEntity ?? [])
      .toString()
      .trim();
    if (targetGroupsOther) {
      api.seminarParticipantsData.summitTargetEntities = [
        { id: 'other', lookupAr: 'other', lookupEn: 'other', value: 'other' },
      ];
    } else {
      api.seminarParticipantsData.summitTargetEntities = this.mapApiToLookup(
        this.participatingEntitiesLookup,
        api.seminarParticipantsData.summitTargetEntities ?? [],
        'fkTargetEntity'
      );
    }
    //-------

    // consumptiveTargetGroups
    const otherTargetGroups = (api.summitAttendance?.groupName ?? []).toString().trim();
    if (otherTargetGroups) {
      api.summitAttendance.summitTargetGroups = [
        { id: 'other', lookupAr: 'other', lookupEn: 'other', value: 'other' },
      ];
    } else {
      api.summitAttendance.summitTargetGroups = this.mapApiToLookup(
        this.targetGroupLookup,
        api.summitAttendance.summitTargetGroups ?? [],
        'fkTargetGroup'
      );
    }

    // halls (a temporary location has no location id, so no halls to load)
    const locationId = Number(api.summitPlace?.fkLocationId);
    if (locationId) {
      this.getHalls(locationId).subscribe((halls: any) => {
        this.hallsModel = halls;

        api.summitPlace.halls = this.mapApiToLookup(
          this.hallsModel,
          api.summitPlace.halls ?? [],
          'fkHallId'
        );

        this.getStepById('event-location')?.form?.patchValue(api.summitPlace, {
          emitEvent: false,
        });
      });
    }
    // consumptiveMediaCoverageLevels
    api.summitClassificationAndTitle.summitMediaCoverageLevels = this.mapApiToLookup(
      this.mediaCoverageLookup,
      api.summitClassificationAndTitle.summitMediaCoverageLevels ?? [],
      'fkMediaCoverageLevel'
    );

    if (api.summitSpeakersParticipants !== null) {
      api.summitSpeakersParticipants.summitParticipatingCountries = this.mapApiToLookup(
        this.countryLookup,
        api.summitSpeakersParticipants.summitParticipatingCountries ?? [],
        'fkCountryId'
      );
    }
    this.getStepById('event-details')?.form?.patchValue(api.summitClassificationAndTitle, {
      emitEvent: false,
    });
    this.getStepById('event-attendance')?.form?.patchValue(api.summitAttendance, {
      emitEvent: false,
    });
    this.getStepById('event-participantion')?.form?.patchValue(api.seminarParticipantsData, {
      emitEvent: false,
    });
    this.getStepById('event-speakers')?.form?.patchValue(api.summitSpeakersParticipants, {
      emitEvent: false,
    });
  }
  private mapApiToLookup<T extends { id: any }>(options: T[], apiData: any[], apiKey: string): T[] {
    return options.filter((opt) => apiData?.some((api) => api[apiKey] === opt.id));
  }
  getHalls = (LocationId: number) => {
    return this.seminarService.getHalls(LocationId);
  };

  protected override onStepChanged(event: {
    id: string;
    index: number;
    direction: 'forward' | 'backward';
  }): void {}

  override saveFail(error: Error): void {}
  override afterSave(model: Seminar, dialogRef: MatDialogRef<any, any>): void {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
  }
  override beforeSave(model: Seminar, form: FormGroup): Observable<boolean> | boolean {
    const seminarData = this.mergeAllStepperValues();
    if (seminarData['event-details']) {
      Object.assign(model.summitClassificationAndTitle, seminarData['event-details']);
    }
    if (seminarData['event-attendance']) {
      Object.assign(model.summitAttendance, seminarData['event-attendance']);
    }
    if (seminarData['event-date']) {
      Object.assign(model.summitDate, seminarData['event-date']);
    }
    if (seminarData['event-owner-details']) {
      Object.assign(model.summitOwnerAndStaff, seminarData['event-owner-details']);
    }
    if (seminarData['event-location']) {
      Object.assign(model.summitPlace, seminarData['event-location']);
    }
    if (seminarData['event-participantion']) {
      Object.assign(model.seminarParticipantsData, seminarData['event-participantion']);
    }
    if (seminarData['event-speakers']) {
      Object.assign(model.summitSpeakersParticipants, seminarData['event-speakers']);
    }
    if (seminarData['attachments']) {
      Object.assign(model.serviceAttachmentModel, seminarData['attachments']);
    }
    if (seminarData['order-summary']) {
      Object.assign(model.termsAndConditionsAgreement, seminarData['order-summary']);
    }
    const apiSeminar = this.activatedRoute.snapshot.data['list']?.summitMainData;
    if (apiSeminar?.requestNumber) {
      model.requestNumber = apiSeminar.requestNumber;
    }

    if (apiSeminar?.id) {
      model.id = apiSeminar.id;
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

    this.seminarService.saveDraft(apiModel as any).subscribe({
      next: () => {
        this.openSucessDraftModal();
      },
      error: (err: any) => console.error('Save draft failed:', err),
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
      orderSummaryForm?.markAllAsTouched();
      orderSummaryForm?.updateValueAndValidity({ emitEvent: true });
      return;
    }
  }

  protected override getFinalButtonLabel(): string {
    return 'COMMON.SUBMIT';
  }
}
