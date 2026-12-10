import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import {
  Component,
  computed,
  inject,
  OnInit,
  ViewChild,
  AfterViewInit,
  effect,
} from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { StepperModule } from 'primeng/stepper';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { InquiryStore } from '@core/state/company-inquiry.store';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MatDialog } from '@angular/material/dialog';
import { RegistrationDataComponent } from './steps/registration-data/registration-data.component';
import { OfficeAddressComponent } from './steps/office-address/office-address.component';
import { LocationsDataComponent } from './steps/locations-data/locations-data.component';
import { AccountInfoComponent } from './steps/account-info/account-info.component';
import { VerifyDataComponent } from './steps/verify-data/verify-data.component';
import { TermsAndConditionsComponent } from './steps/terms-and-conditions/terms-and-conditions.component';
import {
  BaseStepperHostComponent,
  ConfigStepperComponent,
  StepperApi,
  StepperFooterComponent,
} from '@shared/components/stepper';
import { HostingVenue } from '@shared/models/auth/hosting-venue/hosting-venue';
import { createHostingVenuesSteps } from './hosting-venues-steps.config';
import { MenuItem } from 'primeng/api';
import { HostingVenueService } from '@core/services/auth/hosting-venue.service';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { dateToTimeOnlyString } from '@core/utils/general-helper';
import { Observable } from 'rxjs';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { Breadcrumb } from 'primeng/breadcrumb';
import { MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-hosting-venues-stepper',
  imports: [
    CommonModule,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslateModule,
  ],
  templateUrl: './hosting-venues-stepper.component.html',
  styleUrl: './hosting-venues-stepper.component.scss',
})
export class HostingVenuesComponent
  extends BaseStepperHostComponent<HostingVenue>
  implements OnInit
{
  override form!: FormGroup<any>;
  override model!: HostingVenue;
  hostingVenueModel = new HostingVenue();
  @ViewChild('stepperRef') stepper!: StepperApi;

  hostingVenue: HostingVenue = new HostingVenue();
  steps: ReturnType<typeof createHostingVenuesSteps>;
  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;
  targetGroupLookup = [];
  paymentLookup = [];
  mediaCoverageLookup = [];
  hallsModel: any = [];
  isDraft = false;
  isEdit = false;
  isCopyHostingVenue = false;

  constructor(
    router: Router,
    private fb: FormBuilder,
    private hostingVenueService: HostingVenueService,
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private dialog: MatDialog
  ) {
    super(router);
    // Set workshop-specific configuration
    this.orientation = 'horizontal';
    this.autoSaveKey = 'hosting-venues-registration';
    // Initialize the informative model and ensure sub-models are created
    this.hostingVenue.buildForm(); // This initializes all sub-models
    this.model = this.hostingVenue;
    // Initialize steps with forms
    this.steps = createHostingVenuesSteps(this.fb, this.hostingVenue, this.translate);
  }

  // region draft build
  private syncModelFromStepper(model: HostingVenue): HostingVenue {
    const registrationData =
      this.getStepById('registration-data')?.form?.getRawValue?.() ??
      this.getStepById('registration-data')?.form?.value;

    const locationData =
      this.getStepById('location-data')?.form?.getRawValue?.() ??
      this.getStepById('location-data')?.form?.value;

    const hallsData =
      this.getStepById('halls-data')?.form?.getRawValue?.() ??
      this.getStepById('halls-data')?.form?.value;

    const accountData =
      this.getStepById('account-data')?.form?.getRawValue?.() ??
      this.getStepById('account-data')?.form?.value;

    // const verifyData =
    //   this.getStepById('verify-data')?.form?.getRawValue?.() ??
    //   this.getStepById('verify-data')?.form?.value;

    const acceptanceData =
      this.getStepById('acceptance-data')?.form?.getRawValue?.() ??
      this.getStepById('acceptance-data')?.form?.value;

    if (registrationData) Object.assign(model.registrationDataModel, registrationData);
    if (locationData) Object.assign(model.locationDataModel, locationData);
    if (hallsData) Object.assign(model.hallsDataModel, hallsData);
    if (accountData) Object.assign(model.accountDataModel, accountData);
    if (acceptanceData) Object.assign(model.acceptanceDataModel, acceptanceData);

    // preserve id/requestNumber (سواء draft أو edit)
    const list = this.activatedRoute.snapshot.data['list'];
    const apiModel = (this.isDraft ? list?.draft : list?.informative) ?? null;

    if (apiModel?.requestNumber) model.requestNumber = apiModel.requestNumber;
    if (apiModel?.id) model.id = apiModel.id;

    return model;
  }

  private preparePayloadForApi(model: HostingVenue): any {
    const payload: any =
      typeof structuredClone === 'function'
        ? structuredClone(model)
        : JSON.parse(JSON.stringify(model));

    // delete
    if (payload && '$$__service_name__$$' in payload) delete payload['$$__service_name__$$'];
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
    const hostingVenueFromApi = this.activatedRoute.snapshot.data['list']?.informative ?? null;
    const draftFromApi = this.activatedRoute.snapshot.data['list']?.draft ?? null;
    const copyHostingVenueFromApi =
      this.activatedRoute.snapshot.data['list']?.copyHostingVenue ?? null;
    const listData = this.activatedRoute.snapshot.data['list'];
    this.targetGroupLookup = listData?.targetGroup ?? [];
    this.paymentLookup = listData?.payment ?? [];
    this.mediaCoverageLookup = listData?.levelMediaCoverage ?? [];
    // isEdit is driven by the requestNumber route param; isDraft only when a draft is actually resolved.
    this.isEdit = !!this.activatedRoute.snapshot.paramMap.get('requestNumber');
    this.isDraft = !this.isEdit && !!draftFromApi;
    this.isCopyHostingVenue = !!this.activatedRoute.snapshot.paramMap.get('requestNumberCopy');
    this.loadHostingVenue();
    if (this.isDraft && draftFromApi) {
      this.hostingVenueModel = draftFromApi;
      this.patchFormFromApi(draftFromApi);
      return;
    }

    if (this.isEdit && hostingVenueFromApi) {
      this.loadModelForEdit(hostingVenueFromApi);
      return;
    }

    if (this.isCopyHostingVenue && copyHostingVenueFromApi) {
      this.hostingVenueModel = copyHostingVenueFromApi;
      delete (this.hostingVenueModel as any).id;
      delete (this.hostingVenueModel as any).requestNumber;
      // this.hostingVenueModel.informativeMainData.productServiceType =
      //   this.hostingVenueModel.informativeMainData.productServiceType.map(({ id, ...rest }) => rest);
      this.patchFormFromApi(copyHostingVenueFromApi);
      return;
    }
  }
  loadHostingVenue() {
    this.hostingVenueModel = this.activatedRoute.snapshot.data['list']?.informative;
  }

  /**
   * Hydrates the model + step forms from the GetByRequestNumber response and stores the
   * linkedAccountId on `id` so save() triggers an update (PUT {base}/{linkedAccountId}).
   */
  private loadModelForEdit(api: any): void {
    this.hostingVenueModel = api;
    this.model.id = api?.fkLinkedAccountId ?? api?.id;
    // Date fields (issueDate/dueDate/tourismDueDate) are coerced to Date in the model interceptor.
    this.patchFormFromApi(api);
  }

  /**
   * Shape-agnostic: patches each step from its section object when the payload is sectioned
   * (e.g. a saved draft), otherwise cherry-picks matching controls from a flat read model.
   * patchValue ignores keys that don't map to a control, so flat payloads are safe. The model
   * sub-objects are only assigned from explicit sections; for flat payloads the model is
   * rebuilt from the (clean) step forms in beforeSave.
   */
  private patchFormFromApi(api: any) {
    const sectionByStep: Record<string, string> = {
      'registration-data': 'registrationDataModel',
      'location-data': 'locationDataModel',
      'halls-data': 'hallsDataModel',
      'account-data': 'accountDataModel',
      'email-data': 'verifyDataModel',
      'acceptance-data': 'acceptanceDataModel',
    };

    Object.entries(sectionByStep).forEach(([stepId, sectionKey]) => {
      const section = api?.[sectionKey];
      const data = section ?? api;
      if (data) {
        this.getStepById(stepId)?.form?.patchValue(data, { emitEvent: false });
      }
      if (section) {
        Object.assign((this.model as any)[sectionKey], section);
      }
    });
  }

  private mapApiToLookup<T extends { id: any }>(options: T[], apiData: any[], apiKey: string): T[] {
    return options.filter((opt) => apiData?.some((api) => api[apiKey] === opt.id));
  }

  protected override onStepChanged(event: {
    id: string;
    index: number;
    direction: 'forward' | 'backward';
  }): void {}

  /**
   * Shows the backend's reason for a rejected submit (e.g. MoC unavailable, or the register lacks
   * activity 823006 for "مراكز ومعارض ومؤتمرات"). Keys the auth interceptor already shows a
   * dialog for are skipped to avoid a double popup.
   */
  override saveFail(error: any): void {
    const messageKey: string | undefined = error?.error?.error?.messageKey;
    const handledByInterceptor = ['CAN_NOT_UDPATE_RQEUEST', 'LINKED_ACCOUNT_NOT_FOUND'];
    if (messageKey && handledByInterceptor.includes(messageKey)) return;

    const translationKey = `COMMON.${messageKey}`;
    const hasTranslation =
      !!messageKey && this.translate.instant(translationKey) !== translationKey;
    this.alertService.showErrorMessage({
      messages: [hasTranslation ? translationKey : 'COMMON.INTERNAL_SERVER_ERROR'],
    });
  }
  override afterSave(model: HostingVenue, dialogRef: MatDialogRef<any, any>): void {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
  }

  override openUserDetailsModals(response: any): void {
    // On edit the linkedAccountId is already known; the update read model exposes it as
    // fkLinkedAccountId (not linkedAccountId), so reuse the id we loaded with.
    const linkedAccountId = this.isEdit
      ? this.model.id
      : response?.data?.linkedAccountId;
    this.router.navigate([`home-account-pending/${linkedAccountId}`]);
  }

  override beforeSave(model: HostingVenue, form: FormGroup): Observable<boolean> | boolean {
    const hostingVenueData = this.mergeAllStepperValues();
    if (hostingVenueData['registration-data']) {
      Object.assign(model.registrationDataModel, hostingVenueData['registration-data']);
    }
    if (hostingVenueData['location-data']) {
      Object.assign(model.locationDataModel, hostingVenueData['location-data']);
    }
    if (hostingVenueData['halls-data']) {
      Object.assign(model.hallsDataModel, hostingVenueData['halls-data']);
    }
    if (hostingVenueData['account-data']) {
      Object.assign(model.accountDataModel, hostingVenueData['account-data']);
    }
    if (hostingVenueData['email-data']) {
      Object.assign(model.verifyDataModel, hostingVenueData['email-data']);
    }
    if (hostingVenueData['acceptance-data']) {
      Object.assign(model.acceptanceDataModel, hostingVenueData['acceptance-data']);
    }

    // const apiHostingVenue = this.activatedRoute.snapshot.data['list']?.informative;
    // if (apiHostingVenue?.requestNumber) {
    //   model.requestNumber = apiHostingVenue.requestNumber;
    // }

    // if (apiHostingVenue?.id) {
    //   model.id = apiHostingVenue.id;
    // }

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

    this.hostingVenueService.saveDraft(apiModel as any).subscribe({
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
    if (e.nextStep !== null) return;
    const acceptanceDataForm = this.getStepById('acceptance-data')?.form;
    if (!acceptanceDataForm || acceptanceDataForm.invalid) {
      e.preventDefault();
      this.openUnableModalToSubmit();
      acceptanceDataForm?.markAllAsTouched();
      acceptanceDataForm?.updateValueAndValidity({ emitEvent: true });
      return;
    }
  }

  protected override getFinalButtonLabel(): string {
    return 'COMMON.SUBMIT';
  }
}
