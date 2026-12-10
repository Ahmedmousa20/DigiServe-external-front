import { Component, inject, OnInit, ViewChild } from '@angular/core';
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
import { lookup } from 'node:dns';
import { dateToTimeOnlyString, timeStringToDate, toDateTime } from '@core/utils/general-helper';
import { EnumService } from '@shared/models/shared/services/process/process.service';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { ForumService } from '@core/services/features/summit/forum-service';
import { Forum } from '@shared/models/features/summit/forum/forum';
import { createForumSteps } from './forum-steps.config';
import { StepperReturnedForModificationNotesComponent } from '@shared/stepper-returned-for-modification-notes/stepper-returned-for-modification-notes.component';

@Component({
  selector: 'app-forum',
  imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslateModule,
    StepperReturnedForModificationNotesComponent,
  ],
  templateUrl: './forum.component.html',
})
export class ForumComponent extends BaseStepperHostComponent<Forum> implements OnInit {
  override form!: FormGroup<any>;
  override model!: Forum;
  forumModel = new Forum();
  @ViewChild('stepperRef') stepper!: StepperApi;
  forumService = inject(ForumService);
  forum: Forum = new Forum();
  steps: ReturnType<typeof createForumSteps>;
  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;
  targetGroupLookup = [];
  participatingEntitiesLookup = [];
  paymentLookup = [];
  countryLookup = [];
  mediaCoverageLookup = [];
  hallsModel: any = [];
  isDraft = false;
  isEdit = false;
  isCopy = false;
  requestNumber: string = '';
  constructor(
    router: Router,
    private fb: FormBuilder,
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private dialog: MatDialog
  ) {
    super(router);
    // Set workshop-specific configuration
    this.orientation = 'vertical';
    this.autoSaveKey = 'forum-registration';
    // Initialize the forum model and ensure sub-models are created
    this.forum.buildForm(); // This initializes all sub-models
    this.model = this.forum;

    // Initialize steps with forms
    this.steps = createForumSteps(this.fb, this.forum, this.translate);
  }

  // region draft build
  private syncModelFromStepper(model: Forum): Forum {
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

    const eventPreview =
      this.getStepById('event-participantion')?.form?.getRawValue?.() ??
      this.getStepById('event-participantion')?.form?.value;

    const eventSpeakers =
      this.getStepById('event-speakers')?.form?.getRawValue?.() ??
      this.getStepById('event-speakers')?.form?.value;

    const attachments =
      this.getStepById('event-attachments')?.form?.getRawValue?.() ??
      this.getStepById('event-attachments')?.form?.value;

    const orderSummary =
      this.getStepById('order-summary')?.form?.getRawValue?.() ??
      this.getStepById('order-summary')?.form?.value;

    if (eventDetails) Object.assign(model.summitClassificationAndTitle, eventDetails);
    if (eventAttendance) Object.assign(model.summitAttendance, eventAttendance);
    if (eventDate) Object.assign(model.summitDate, eventDate);
    if (eventOwner) Object.assign(model.summitOwnerAndStaff, eventOwner);
    if (eventLocation) Object.assign(model.summitPlace, eventLocation);
    if (eventPreview) Object.assign(model.forumParticipantsData, eventPreview);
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

  private preparePayloadForApi(model: Forum): any {
    const payload: any =
      typeof structuredClone === 'function'
        ? structuredClone(model)
        : JSON.parse(JSON.stringify(model));

    // --- timeFrom/timeTo
    if (payload?.summitDate) {
      payload.summitDate.timeFrom = this.safeTime(model.summitDate?.timeFrom);
      payload.summitDate.timeTo = this.safeTime(model.summitDate?.timeTo);
    }

    // forumAttendance mapping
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
    // TARGET ENTETIES
    const ForumParticipantsData = payload?.forumParticipantsData;

    if (Array.isArray(ForumParticipantsData?.summitTargetEntities)) {
      const hasOther = ForumParticipantsData.summitTargetEntities.some(
        (item: any) => item?.id === 'other'
      );
      if (hasOther) {
        delete attendance.summitTargetEntities;
      } else {
        ForumParticipantsData.summitTargetEntities = ForumParticipantsData.summitTargetEntities.map(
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
    if (payload?.forumManagerModalDataModel) delete payload.forumManagerModalDataModel;

    if (payload?.forumEventManager) {
      delete payload.forumEventManager.mangersData;
    }

    if (payload?.forumClassificationAndTitle) {
      delete payload.forumClassificationAndTitle.service;
    }
    delete payload.forumClassificationAndTitle?.internationalEventDateGregorian;
    delete payload.forumClassificationAndTitle?.internationalEventDateHijri;
    delete payload.forumClassificationAndTitle?.internationalVersionNumber;
    delete payload.forumClassificationAndTitle?.localEventDateGregorian;
    delete payload.forumClassificationAndTitle?.localEventDateHijri;
    delete payload.forumClassificationAndTitle?.localVersionNumber;
    delete payload.forumClassificationAndTitle?.fkcountryId;
    delete payload.forumClassificationAndTitle?.fkcityId;
    if (payload?.forumClassificationAndTitle) {
      payload.forumClassificationAndTitle.fkServiceId = SERVICE_TYPE_ENUM.FORUM;
    }

    return payload;
  }
  private safeTime(date?: Date | null): string | null {
    return date ? dateToTimeOnlyString(date) : null;
  }

  protected override onInit(): void {
    this.breadcrumbs = [{ label: 'COMMON.HOME' }, { label: 'FORUM.TITLE' }];
    const forumFromApi = this.activatedRoute.snapshot.data['list']?.summitMainData ?? null;
    const draftFromApi = this.activatedRoute.snapshot.data['list']?.draft ?? null;
    const copyForumFromApi = this.activatedRoute.snapshot.data['list']?.copyForum ?? null;
    const listData = this.activatedRoute.snapshot.data['list'];
    this.targetGroupLookup = listData?.targetGroup ?? [];
    this.participatingEntitiesLookup = listData?.participatingEntities ?? [];
    this.paymentLookup = listData?.payment ?? [];
    this.countryLookup = listData?.country ?? [];
    this.mediaCoverageLookup = listData?.levelMediaCoverage ?? [];
    this.isDraft = !!this.activatedRoute.snapshot.paramMap.get('requestNumber');
    this.isEdit = !!this.activatedRoute.snapshot.paramMap.get('forumId');
    this.requestNumber = this.activatedRoute.snapshot.params['forumId'] || '';
    this.isCopy = !!this.activatedRoute.snapshot.paramMap.get('requestNumberCopy');
    this.loadForum();
    if (this.isDraft && draftFromApi) {
      this.forumModel = draftFromApi;
      this.patchFormFromApi(draftFromApi);
      return;
    }

    if (this.isEdit && forumFromApi) {
      this.forumModel = forumFromApi;
      this.patchFormFromApi(forumFromApi);
      return;
    }

    if (this.isCopy && copyForumFromApi) {
      this.forumModel = copyForumFromApi;
      delete (this.forumModel as any).id;
      delete (this.forumModel as any).requestNumber;
      // this.ForumModel.ForumClassificationAndTitle.productServiceType =
      //  this.ForumModel.ForumClassificationAndTitle.productServiceType.map(({ id, ...rest }) => rest);
      this.patchFormFromApi(copyForumFromApi);
      return;
    }
  }
  loadForum() {
    this.forumModel = this.activatedRoute.snapshot.data['list']?.summitMainData;
  }
  private patchFormFromApi(api: Forum) {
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
      { id: 'event-participantion', data: api.forumParticipantsData },
      { id: 'event-speakers', data: api.summitSpeakersParticipants },
      { id: 'attachments', data: api.serviceAttachmentModel },
      // { id: 'order-summary', data: api.termsAndConditionsAgreement },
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
    const targetGroupsOther = (api.forumParticipantsData?.otherTargetEntity ?? [])
      .toString()
      .trim();
    if (targetGroupsOther) {
      api.forumParticipantsData.summitTargetEntities = [
        { id: 'other', lookupAr: 'other', lookupEn: 'other', value: 'other' },
      ];
    } else {
      api.forumParticipantsData.summitTargetEntities = this.mapApiToLookup(
        this.participatingEntitiesLookup,
        api.forumParticipantsData.summitTargetEntities ?? [],
        'fkTargetEntity'
      );
    }
    //-------

    // summitTargetGroups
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

    // ForumMediaCoverageLevels
    api.summitClassificationAndTitle.summitMediaCoverageLevels = this.mapApiToLookup(
      this.mediaCoverageLookup,
      api.summitClassificationAndTitle.summitMediaCoverageLevels ?? [],
      'fkMediaCoverageLevel'
    );

    api.summitSpeakersParticipants.summitParticipatingCountries = this.mapApiToLookup(
      this.countryLookup,
      api.summitSpeakersParticipants.summitParticipatingCountries ?? [],
      'fkCountryId'
    );

    this.getStepById('event-details')?.form?.patchValue(api.summitClassificationAndTitle, {
      emitEvent: false,
    });
    this.getStepById('event-attendance')?.form?.patchValue(api.summitAttendance, {
      emitEvent: false,
    });
    this.getStepById('event-participantion')?.form?.patchValue(api.forumParticipantsData, {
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
    return this.forumService.getHalls(LocationId);
  };

  protected override onStepChanged(event: {
    id: string;
    index: number;
    direction: 'forward' | 'backward';
  }): void {}

  override saveFail(error: Error): void {}
  override afterSave(model: Forum, dialogRef: MatDialogRef<any, any>): void {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
    // setTimeout(() => {
    //   this.router.navigate(['/my-orders']);
    // }, 1000);
  }
  override beforeSave(model: Forum, form: FormGroup): Observable<boolean> | boolean {
    const forumData = this.mergeAllStepperValues();
    if (forumData['event-details']) {
      Object.assign(model.summitClassificationAndTitle, forumData['event-details']);
    }
    if (forumData['event-attendance']) {
      Object.assign(model.summitAttendance, forumData['event-attendance']);
    }
    if (forumData['event-date']) {
      Object.assign(model.summitDate, forumData['event-date']);
    }
    if (forumData['event-owner-details']) {
      Object.assign(model.summitOwnerAndStaff, forumData['event-owner-details']);
    }
    if (forumData['event-location']) {
      Object.assign(model.summitPlace, forumData['event-location']);
    }
    if (forumData['event-participantion']) {
      Object.assign(model.forumParticipantsData, forumData['event-participantion']);
    }
    if (forumData['event-speakers']) {
      Object.assign(model.summitSpeakersParticipants, forumData['event-speakers']);
    }
    if (forumData['event-attachments']) {
      Object.assign(model.serviceAttachmentModel, forumData['event-attachments']);
    }
    if (forumData['order-summary']) {
      Object.assign(model.termsAndConditionsAgreement, forumData['order-summary']);
    }
    const apiForum: Forum = this.activatedRoute.snapshot.data['list']?.summitMainData;
    if (apiForum?.requestNumber) {
      model.requestNumber = apiForum.requestNumber;
    }

    if (apiForum?.id) {
      model.id = apiForum.id;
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
    console.log('🎯 SUBMIT HANDLER CALLED - forum registration completed');
    console.log('Form data received:', data);

    this.save$.next();
  }

  protected override onSaveDraftHandler(): void {
    this.syncModelFromStepper(this.model);
    this.model.summitClassificationAndTitle.fkServiceId = SERVICE_TYPE_ENUM.FORUM;
    const payload = this.preparePayloadForApi(this.model);
    const requestNumber = this.activatedRoute.snapshot.paramMap.get('requestNumber') ?? '';
    const apiModel = {
      requestNumber,
      jsonValue: JSON.stringify(payload),
    };

    this.forumService.saveDraft(apiModel as any).subscribe({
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
        title: 'CONFERENCE.SORRY',
        message: 'CONFERENCE.TERMS_APPROVAL_REQUIRED',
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
    return this.translateService?.instant('CONSUPMTION.SAVE_AND_SEND');
  }
}
