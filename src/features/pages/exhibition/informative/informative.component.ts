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
import { createInformativeSteps } from './informative-steps.config';
import { CommonModule } from '@angular/common';
import { Breadcrumb } from 'primeng/breadcrumb';
import { ButtonModule } from 'primeng/button';
import { MatDialogRef } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AlertService } from '@core/services/shared/alert.service';
import { dateToTimeOnlyString, timeStringToDate, toDateTime } from '@core/utils/general-helper';
import { EnumService } from '@shared/models/shared/services/process/process.service';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { GenericSummaryModalComponent } from '@shared/generic-summary-modal/generic-summary-modal.component';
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
  templateUrl: './informative.component.html',
  styleUrl: './informative.component.scss',
})
export class InformativeComponent extends BaseStepperHostComponent<Informative> implements OnInit {
  override form!: FormGroup<any>;
  override model!: Informative;
  informativeModel = new Informative();
  @ViewChild('stepperRef') stepper!: StepperApi;

  informative: Informative = new Informative();
  steps: ReturnType<typeof createInformativeSteps>;
  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;
  targetGroupLookup = [];
  paymentLookup = [];
  mediaCoverageLookup = [];
  hallsModel: any = [];
  isDraft = false;
  isEdit = false;
  isCopyInformative = false;
  requestNumber: string = '';

  constructor(
    router: Router,
    private fb: FormBuilder,
    private informativeService: InformativeService,
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private dialog: MatDialog
  ) {
    super(router);
    // Set workshop-specific configuration
    this.orientation = 'vertical';
    this.autoSaveKey = 'informative-registration';
    // Initialize the informative model and ensure sub-models are created
    this.informative.buildForm(); // This initializes all sub-models
    this.model = this.informative;

    // Initialize steps with forms
    this.steps = createInformativeSteps(this.fb, this.informative, this.translate);
  }

  // region draft build
  private syncModelFromStepper(model: Informative): Informative {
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

    const attachments =
      this.getStepById('attachments')?.form?.getRawValue?.() ??
      this.getStepById('attachments')?.form?.value;

    const orderSummary =
      this.getStepById('order-summary')?.form?.getRawValue?.() ??
      this.getStepById('order-summary')?.form?.value;

    if (eventDetails) Object.assign(model.informativeMainData, eventDetails);
    if (eventAttendance) Object.assign(model.informativeAttendance, eventAttendance);
    if (eventDate) Object.assign(model.informativeDate, eventDate);
    if (eventOwner) Object.assign(model.informativeEventManager, eventOwner);
    if (eventLocation) Object.assign(model.informativePlace, eventLocation);
    if (attachments) Object.assign(model.serviceAttachmentModel, attachments);
    if (orderSummary) Object.assign(model.termsAndConditionsAgreement, orderSummary);

    // preserve id/requestNumber (سواء draft أو edit)
    const list = this.activatedRoute.snapshot.data['list'];
    const apiModel = (this.isDraft ? list?.draft : list?.informative) ?? null;

    if (apiModel?.requestNumber) model.requestNumber = apiModel.requestNumber;
    if (apiModel?.id) model.id = apiModel.id;

    return model;
  }

  private preparePayloadForApi(model: Informative): any {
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
      // payment methods
      const pms = attendance?.informativePaymentMethods;
      if (Array.isArray(pms)) {
        const hasOther = pms.some((item: any) => item?.id === 'other');
        if (hasOther) {
          delete attendance.informativePaymentMethods;
        } else {
          attendance.informativePaymentMethods = pms.map((item: any) => ({
            fkPaymentMethod: item?.id,
          }));
        }
      }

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
    debugger;

    //  halls
    const place = payload?.informativePlace;
    if (place && Array.isArray(place?.halls)) {
      place.halls = place.halls.map((item: any) => ({
        fkHallId: item?.fkHallId ?? item?.hall?.id ?? item?.id,
      }));
    }

    //  media coverage levels
    const main = payload?.informativeMainData;
    if (payload?.informativeMainData) {
      payload.informativeMainData.service = payload.informativeMainData.service?.id;
    }
    if (main && Array.isArray(main?.informativeMediaCoverageLevels)) {
      main.informativeMediaCoverageLevels = main.informativeMediaCoverageLevels.map(
        (item: any) => ({
          fkMediaCoverageLevel: item?.id,
        })
      );
    }
    // delete
    if (payload && '$$__service_name__$$' in payload) delete payload['$$__service_name__$$'];
    if (payload?.informativeManagerModalDataModel) delete payload.informativeManagerModalDataModel;

    if (payload?.informativeEventManager) {
      delete payload.informativeEventManager.mangersData;
    }

    if (payload?.informativeMainData) {
      delete payload.informativeMainData.service;
    }
    if (payload?.informativeMainData) {
      payload.informativeMainData.fkServiceId = SERVICES_ENUM.INFORMATIVE;
    }

    return payload;
  }
  private safeTime(date?: Date | null): string | null {
    return date ? dateToTimeOnlyString(date) : null;
  }

  protected override onInit(): void {
    this.breadcrumbs = [{ label: 'INFORMATIVE.MAIN' }, { label: 'INFORMATIVE.INTRO_EXHIBITION' }];
    const informativeFromApi = this.activatedRoute.snapshot.data['list']?.informative ?? null;
    const draftFromApi = this.activatedRoute.snapshot.data['list']?.draft ?? null;
    const copyInformativeFromApi =
      this.activatedRoute.snapshot.data['list']?.copyInformative ?? null;
    const listData = this.activatedRoute.snapshot.data['list'];
    this.targetGroupLookup = listData?.targetGroup ?? [];
    this.paymentLookup = listData?.payment ?? [];
    this.mediaCoverageLookup = listData?.levelMediaCoverage ?? [];
    this.isDraft = !!this.activatedRoute.snapshot.paramMap.get('requestNumber');
    this.isEdit = !!this.activatedRoute.snapshot.paramMap.get('informativeId');
    this.requestNumber = this.activatedRoute.snapshot.params['informativeId'] || '';
    this.isCopyInformative = !!this.activatedRoute.snapshot.paramMap.get('requestNumberCopy');
    this.loadInformative();
    if (this.isDraft && draftFromApi) {
      this.informativeModel = draftFromApi;
      this.patchFormFromApi(draftFromApi);
      return;
    }

    if (this.isEdit && informativeFromApi) {
      this.informativeModel = informativeFromApi;
      this.patchFormFromApi(informativeFromApi);
      return;
    }

    if (this.isCopyInformative && copyInformativeFromApi) {
      this.informativeModel = copyInformativeFromApi;
      delete (this.informativeModel as any).id;
      delete (this.informativeModel as any).requestNumber;
      this.informativeModel.informativeMainData.productServiceType =
        this.informativeModel.informativeMainData.productServiceType.map(({ id, ...rest }) => rest);
      this.patchFormFromApi(copyInformativeFromApi);
      return;
    }
  }
  loadInformative() {
    this.informativeModel = this.activatedRoute.snapshot.data['list']?.informative;
  }
  private patchFormFromApi(api: Informative) {
    if (api.informativeDate.issueDateGregorian != null)
      api.informativeDate.issueDateGregorian = toDateTime(api.informativeDate.issueDateGregorian);
    if (api.informativeDate.dueDateGregorian != null)
      api.informativeDate.dueDateGregorian = toDateTime(api.informativeDate.dueDateGregorian);
    if (api.informativeDate.timeFrom != null)
      api.informativeDate.timeFrom = timeStringToDate(api.informativeDate.timeFrom as any);
    if (api.informativeDate.timeTo != null)
      api.informativeDate.timeTo = timeStringToDate(api.informativeDate.timeTo as any);
    if (api.requestNumber != null) api.requestNumber = api.requestNumber;

    const steps = [
      { id: 'event-details', data: api.informativeMainData },
      { id: 'event-attendance', data: api.informativeAttendance },
      { id: 'event-date', data: api.informativeDate },
      { id: 'event-owner-details', data: api.informativeEventManager },
      { id: 'event-location', data: api.informativePlace },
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

    // ----- handle other lookups
    const otherVal = api.informativeAttendance?.otherPaymentMethod ?? '';
    if (otherVal) {
      api.informativeAttendance.informativePaymentMethods = [
        { id: 'other', lookupAr: 'other', lookupEn: 'other', value: 'other' },
      ];
    } else {
      // your existing mapping when there's no otherPaymentMethod
      api.informativeAttendance.informativePaymentMethods = this.mapApiToLookup(
        this.paymentLookup,
        api.informativeAttendance.informativePaymentMethods ?? [],
        'fkPaymentMethod'
      );
    }
    //-----------

    // target groups other
    const targetGroupsOther = (api.informativeAttendance?.groupName ?? []).toString().trim();
    if (targetGroupsOther) {
      api.informativeAttendance.informativeTargetGroups = [
        { id: 'other', lookupAr: 'other', lookupEn: 'other', value: 'other' },
      ];
    } else {
      api.informativeAttendance.informativeTargetGroups = this.mapApiToLookup(
        this.targetGroupLookup,
        api.informativeAttendance.informativeTargetGroups ?? [],
        'fkTargetGroup'
      );
    }
    //-------
    api.informativeMainData.informativeMediaCoverageLevels = this.mapApiToLookup(
      this.mediaCoverageLookup,
      api.informativeMainData.informativeMediaCoverageLevels ?? [],
      'fkMediaCoverageLevel'
    );
    // halls
    this.getHalls(Number(api.informativePlace.fkLocationId)).subscribe((halls) => {
      this.hallsModel = halls;

      api.informativePlace.halls = this.mapApiToLookup(
        this.hallsModel,
        api.informativePlace.halls ?? [],
        'fkHallId'
      );

      this.getStepById('event-location')?.form?.patchValue(api.informativePlace, {
        emitEvent: false,
      });
    });

    this.getStepById('event-details')?.form?.patchValue(api.informativeMainData, {
      emitEvent: false,
    });
    this.getStepById('event-attendance')?.form?.patchValue(api.informativeAttendance, {
      emitEvent: false,
    });
  }

  private mapApiToLookup<T extends { id: any }>(options: T[], apiData: any[], apiKey: string): T[] {
    return options.filter((opt) => apiData?.some((api) => api[apiKey] === opt.id));
  }
  getHalls = (LocationId: number) => {
    return this.informativeService.getHalls(LocationId);
  };

  protected override onStepChanged(): void {
    // Only the submit failure handler reveals list errors on the destination step.
    this.getStepById('event-details')?.form?.get('productServiceType')?.markAsUntouched();
    this.getStepById('event-location')?.form?.get('halls')?.markAsUntouched();
  }

  override saveFail(error: Error): void {}
  override afterSave(model: Informative, dialogRef: MatDialogRef<any, any>): void {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
    // setTimeout(() => {
    //   this.router.navigate(['/my-orders']);
    // }, 1000);
  }
  override beforeSave(model: Informative, form: FormGroup): Observable<boolean> | boolean {
    const informativeData = this.mergeAllStepperValues();
    if (informativeData['event-details']) {
      Object.assign(model.informativeMainData, informativeData['event-details']);
    }
    if (informativeData['event-attendance']) {
      Object.assign(model.informativeAttendance, informativeData['event-attendance']);
    }
    if (informativeData['event-date']) {
      Object.assign(model.informativeDate, informativeData['event-date']);
    }
    if (informativeData['event-owner-details']) {
      Object.assign(model.informativeEventManager, informativeData['event-owner-details']);
    }
    if (informativeData['event-location']) {
      Object.assign(model.informativePlace, informativeData['event-location']);
    }
    if (informativeData['attachments']) {
      Object.assign(model.serviceAttachmentModel, informativeData['attachments']);
    }
    if (informativeData['order-summary']) {
      Object.assign(model.termsAndConditionsAgreement, informativeData['order-summary']);
    }
    const apiInformative = this.activatedRoute.snapshot.data['list']?.informative;
    if (apiInformative?.requestNumber) {
      model.requestNumber = apiInformative.requestNumber;
    }

    if (apiInformative?.id) {
      model.id = apiInformative.id;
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

    this.informativeService.saveDraft(apiModel as any).subscribe({
      next: () => {
        this.openSucessDraftModal();
      },
      error: (err) => console.error('Save draft failed:', err),
    });
  }
  protected override onNavigationBlockedHandler(event: {
    from: string;
    to: string;
    reason: string;
  }): void {
    if (event.from !== 'order-summary' || event.reason !== 'validation') return;

    const form = this.getStepById(event.to)?.form;
    if (event.to === 'event-details') {
      const products = form?.get('productServiceType');
      if (products?.invalid) products.markAsTouched();
    } else if (event.to === 'event-location') {
      const halls = form?.get('halls');
      if (halls?.invalid) halls.markAsTouched();
    }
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
