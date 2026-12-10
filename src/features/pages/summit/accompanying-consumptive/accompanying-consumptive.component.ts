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
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { GenericSummaryModalComponent } from '@shared/generic-summary-modal/generic-summary-modal.component';
import { createAccompanyingConsumptiveSteps } from './accompanying-consumptive-steps.config';
import { Consumptive } from '@shared/models/features/exhibition/consumptive/consumptive';
import { ConsumptiveService } from '@core/services/features/exhibition/consumptive-service';
import { AccompanyingConsumptive } from '@shared/models/features/summit/accompanying-consumptive/accompanying-consumptive';
import { AccompanyingConsumptiveResolverData } from '@core/resolvers/summit/accompanying-consumptive/accompanying-consumptive.resolver';
import { AccompanyingConsumptiveService } from '@core/services/features/summit/accompanying-consumptive.service';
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
  templateUrl: './accompanying-consumptive.component.html',
})
export class AccompanyingConsumptiveComponent
  extends BaseStepperHostComponent<AccompanyingConsumptive>
  implements OnInit
{
  override form!: FormGroup<any>;
  override model!: AccompanyingConsumptive;
  accompanyingConsumptiveModel = new AccompanyingConsumptive();
  @ViewChild('stepperRef') stepper!: StepperApi;

  accompanyingConsumptive: AccompanyingConsumptive = new AccompanyingConsumptive();
  steps: ReturnType<typeof createAccompanyingConsumptiveSteps>;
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
    private accompanyingConsumptiveService: AccompanyingConsumptiveService,
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private dialog: MatDialog
  ) {
    super(router);
    // Set workshop-specific configuration
    this.orientation = 'vertical';
    this.autoSaveKey = 'accompanying-consumptive-registration';
    // Initialize the informative model and ensure sub-models are created
    this.accompanyingConsumptive.buildForm(); // This initializes all sub-models
    this.model = this.accompanyingConsumptive;

    // Initialize steps with forms
    this.steps = createAccompanyingConsumptiveSteps(
      this.fb,
      this.accompanyingConsumptive,
      this.translate
    );
  }

  // region draft build
  private syncModelFromStepper(model: AccompanyingConsumptive): AccompanyingConsumptive {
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
    if (eventParticipants)
      Object.assign(model.accompanyingConsumptiveParticipantsData, eventParticipants);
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

  private preparePayloadForApi(model: AccompanyingConsumptive): any {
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
    const targetEntities = payload?.accompanyingConsumptiveParticipantsData;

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

    const participants = payload?.accompanyingConsumptiveParticipantsData;
    if (participants) {
      // Only added products belong in the request payload.
      delete participants.selectedProductType;
      delete participants.otherProductEntry;
      if (participants) {
        const products = participants.accompanyingConsumptiveProducts;
        if (Array.isArray(products)) {
          participants.accompanyingConsumptiveProducts = normalizeConsumptiveProductTypes(products);
        } else if (products != null) {
          delete participants.accompanyingConsumptiveProducts;
        }
      }

      // delete
      if (payload && '$$__service_name__$$' in payload) delete payload['$$__service_name__$$'];
      if (payload?.informativeManagerModalDataModel)
        delete payload.informativeManagerModalDataModel;

      if (payload?.consumptiveEventManager) {
        delete payload.consumptiveEventManager.mangersData;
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
        payload.summitClassificationAndTitle.fkServiceId = SERVICES_ENUM.ACCOMPANYING_CONSUMPTIVE;
      }
    }
    return payload;
  }
  private safeTime(date?: Date | null): string | null {
    return date ? dateToTimeOnlyString(date) : null;
  }

  protected override onInit(): void {
    this.breadcrumbs = [{ label: 'INFORMATIVE.MAIN' }, { label: 'COMMERCIAL.ACCOMPANYING_EVENT' }];
    let consumptiveFromApi =
      (this.activatedRoute.snapshot.data['list'] as AccompanyingConsumptiveResolverData)
        ?.summitMainData ?? null;

    const draftFromApi = this.activatedRoute.snapshot.data['list']?.draft ?? null;
    const copyConsumptiveFromApi =
      this.activatedRoute.snapshot.data['list']?.copyAccompanyingConsumptive ?? null;
    const listData = this.activatedRoute.snapshot.data['list'];
    this.targetGroupLookup = listData?.targetGroup ?? [];
    this.participatingEntitiesLookup = listData?.participatingEntities ?? [];
    this.paymentLookup = listData?.payment ?? [];
    this.countryLookup = listData?.country ?? [];
    this.mediaCoverageLookup = listData?.levelMediaCoverage ?? [];
    this.isDraft = !!this.activatedRoute.snapshot.paramMap.get('requestNumber');
    this.isEdit = !!this.activatedRoute.snapshot.paramMap.get('accompanyingConsumptiveId');
    this.requestNumber = this.activatedRoute.snapshot.params['accompanyingConsumptiveId'] || '';
    this.isCopy = !!this.activatedRoute.snapshot.paramMap.get('requestNumberCopy');
    this.loadConsumptive();
    if (this.isDraft && draftFromApi) {
      this.accompanyingConsumptiveModel = draftFromApi;
      this.patchFormFromApi(draftFromApi);
      return;
    }

    if (this.isEdit && consumptiveFromApi) {
      this.accompanyingConsumptiveModel = consumptiveFromApi;
      this.patchFormFromApi(consumptiveFromApi);
      return;
    }

    if (this.isCopy && copyConsumptiveFromApi) {
      this.accompanyingConsumptiveModel = copyConsumptiveFromApi;
      delete (this.accompanyingConsumptiveModel as any).id;
      delete (this.accompanyingConsumptiveModel as any).requestNumber;
      // this.consumptiveModel.consumptiveClassificationAndTitle.productServiceType =
      //  this.consumptiveModel.consumptiveClassificationAndTitle.productServiceType.map(({ id, ...rest }) => rest);
      this.patchFormFromApi(copyConsumptiveFromApi);
      return;
    }
  }
  loadConsumptive() {
    this.accompanyingConsumptiveModel = this.activatedRoute.snapshot.data['list']?.summitMainData;
  }
  private patchFormFromApi(api: AccompanyingConsumptive) {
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
      { id: 'event-participantion', data: api.accompanyingConsumptiveParticipantsData },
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
    const targetGroupsOther = (api.accompanyingConsumptiveParticipantsData?.otherTargetEntity ?? [])
      .toString()
      .trim();
    if (targetGroupsOther) {
      api.accompanyingConsumptiveParticipantsData.summitTargetEntities = [
        { id: 'other', lookupAr: 'other', lookupEn: 'other', value: 'other' },
      ];
    } else {
      api.accompanyingConsumptiveParticipantsData.summitTargetEntities = this.mapApiToLookup(
        this.participatingEntitiesLookup,
        api.accompanyingConsumptiveParticipantsData.summitTargetEntities ?? [],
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
    const participants = api.accompanyingConsumptiveParticipantsData;
    if (participants) {
      participants.accompanyingConsumptiveProducts = normalizeConsumptiveProductTypes(participants.accompanyingConsumptiveProducts);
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

      this.getStepById('event-details')?.form?.patchValue(api.summitClassificationAndTitle, {
        emitEvent: false,
      });
      this.getStepById('event-attendance')?.form?.patchValue(api.summitAttendance, {
        emitEvent: false,
      });
      this.getStepById('event-participantion')?.form?.patchValue(
        api.accompanyingConsumptiveParticipantsData,
        {
          emitEvent: false,
        }
      );
      this.getStepById('event-speakers')?.form?.patchValue(api.summitSpeakersParticipants, {
        emitEvent: false,
      });
    }
  }
  private mapApiToLookup<T extends { id: any }>(options: T[], apiData: any[], apiKey: string): T[] {
    return options.filter((opt) => apiData?.some((api) => api[apiKey] === opt.id));
  }
  getHalls = (LocationId: number) => {
    return this.accompanyingConsumptiveService.getHalls(LocationId);
  };

  protected override onStepChanged(event: {
    id: string;
    index: number;
    direction: 'forward' | 'backward';
  }): void {}

  override saveFail(error: Error): void {}
  override afterSave(model: AccompanyingConsumptive, dialogRef: MatDialogRef<any, any>): void {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
    // setTimeout(() => {
    //   this.router.navigate(['/my-orders']);
    // }, 1000);
  }
  override beforeSave(
    model: AccompanyingConsumptive,
    form: FormGroup
  ): Observable<boolean> | boolean {
    const informativeData = this.mergeAllStepperValues();
    if (informativeData['event-details']) {
      Object.assign(model.summitClassificationAndTitle, informativeData['event-details']);
    }
    if (informativeData['event-attendance']) {
      Object.assign(model.summitAttendance, informativeData['event-attendance']);
    }
    if (informativeData['event-date']) {
      Object.assign(model.summitDate, informativeData['event-date']);
    }
    if (informativeData['event-owner-details']) {
      Object.assign(model.summitOwnerAndStaff, informativeData['event-owner-details']);
    }
    if (informativeData['event-location']) {
      Object.assign(model.summitPlace, informativeData['event-location']);
    }
    if (informativeData['event-participantion']) {
      Object.assign(
        model.accompanyingConsumptiveParticipantsData,
        informativeData['event-participantion']
      );
    }
    if (informativeData['event-speakers']) {
      Object.assign(model.summitSpeakersParticipants, informativeData['event-speakers']);
    }
    if (informativeData['attachments']) {
      Object.assign(model.serviceAttachmentModel, informativeData['attachments']);
    }
    if (informativeData['order-summary']) {
      Object.assign(model.termsAndConditionsAgreement, informativeData['order-summary']);
    }
    const apiConsumptive = this.activatedRoute.snapshot.data['list']?.summitMainData;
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

    this.accompanyingConsumptiveService.saveDraft(apiModel as any).subscribe({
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
    return this.translateService?.instant('CONSUPMTION.SAVE_AND_SEND');
  }
}
