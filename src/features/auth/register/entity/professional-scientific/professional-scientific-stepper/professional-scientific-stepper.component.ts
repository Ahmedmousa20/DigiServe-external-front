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

import {
  BaseStepperHostComponent,
  ConfigStepperComponent,
  StepperApi,
  StepperFooterComponent,
} from '@shared/components/stepper';
import { HostingVenue } from '@shared/models/auth/hosting-venue/hosting-venue';
import { createProfessionalScientificMainDetailsSteps } from './professional-scientific.step.config';
import { MenuItem } from 'primeng/api';
import { HostingVenueService } from '@core/services/auth/hosting-venue.service';
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { dateToTimeOnlyString } from '@core/utils/general-helper';
import { Observable } from 'rxjs';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { Breadcrumb } from 'primeng/breadcrumb';
import { MatDialogRef } from '@angular/material/dialog';
import { ProfessionalScientificHealthAssociation } from '@shared/models/auth/professional-scientific-health-association/professional-scientific-health-association';
import { ProfessionalScientificHealthAssociationService } from '@core/services/auth/professional-scientific.service';

@Component({
  selector: 'app-professional-scientific-stepper',
  imports: [
    CommonModule,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslateModule,
  ],
  templateUrl: './professional-scientific-stepper.component.html',
  styleUrl: './professional-scientific-stepper.component.scss',
})
export class ProfessionalScientificStepperComponent
  extends BaseStepperHostComponent<ProfessionalScientificHealthAssociation>
  implements OnInit
{
  override form!: FormGroup<any>;
  override model!: ProfessionalScientificHealthAssociation;
  professionalScientificHealthAssociationModel = new ProfessionalScientificHealthAssociation();
  @ViewChild('stepperRef') stepper!: StepperApi;

  professionalScientificHealthAssociation: ProfessionalScientificHealthAssociation =
    new ProfessionalScientificHealthAssociation();
  steps: ReturnType<typeof createProfessionalScientificMainDetailsSteps>;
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
    private professionalScientificHealthAssociationService: ProfessionalScientificHealthAssociationService,
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private dialog: MatDialog
  ) {
    super(router);
    // Set workshop-specific configuration
    this.orientation = 'horizontal';
    this.autoSaveKey = 'hosting-venues-registration';
    // Initialize the informative model and ensure sub-models are created
    this.professionalScientificHealthAssociation.buildForm(); // This initializes all sub-models
    this.model = this.professionalScientificHealthAssociation;
    // Initialize steps with forms
    this.steps = createProfessionalScientificMainDetailsSteps(
      this.fb,
      this.professionalScientificHealthAssociation,
      this.translate
    );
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
    this.isEdit = !!this.activatedRoute.snapshot.paramMap.get('requestNumber');

    if (this.isEdit) {
      const apiModel = this.activatedRoute.snapshot.data['list']?.informative ?? null;
      if (apiModel) {
        this.loadModelForEdit(apiModel);
      }
    }
  }

  /**
   * Hydrates the model + step forms from the GetByRequestId response and stores the
   * linkedAccountId on `id` so save() triggers an update (PUT {base}/{linkedAccountId}).
   *
   * The read model is FLAT, so we distribute its fields into the sectioned write model
   * (registration/location/account/verify/acceptance) expected by the create/update payload.
   */
  private loadModelForEdit(api: any): void {
    this.model.id = api?.fkLinkedAccountId ?? api?.id;

    Object.assign(
      this.model.registrationDataModel,
      this.pick(api, [
        'unionNumber',
        'commercialActivityType',
        'sourceOfCommercialLicense',
        'associationName',
        // registryStartDate / registryEndDate are coerced to Date in the model interceptor.
        'registryStartDate',
        'registryEndDate',
        'associationType',
        'ownerOrExecutiveManagerName',
        'identityNumber',
        'promotionalName',
        'baladyLicenseNumber',
        'licenseNumber',
        'licenseAttachmentDocId',
      ])
    );
    const locationData = this.pick(api, [
      'buildingNumber',
      'postalCode',
      'street',
      'city',
      'subNumber',
      'shortAddress',
    ]);
    // The PSHA read model returns the district as `destrict` (sic); the form control is `district`.
    const district = api?.district ?? api?.destrict;
    if (district != null) locationData['district'] = district;
    Object.assign(this.model.locationDataModel, locationData);
    Object.assign(this.model.accountDataModel, this.pick(api, ['websiteUrl', 'phone']));
    // The account already exists, so its email is considered verified.
    Object.assign(this.model.verifyDataModel, { ...this.pick(api, ['email']), isVerified: true });
    Object.assign(
      this.model.acceptanceDataModel,
      this.pick(api, ['rulesAndConditionsAcceptance'])
    );

    this.patchFormFromApi();
  }

  private patchFormFromApi(): void {
    const steps = [
      { id: 'registration-data', data: this.model.registrationDataModel },
      { id: 'location-data', data: this.model.locationDataModel },
      { id: 'account-data', data: this.model.accountDataModel },
      { id: 'email-data', data: this.model.verifyDataModel },
      { id: 'acceptance-data', data: this.model.acceptanceDataModel },
    ];

    steps.forEach((step) => {
      this.getStepById(step.id)?.form?.patchValue(step.data, { emitEvent: false });
    });
  }

  private pick(obj: any, keys: string[]): Record<string, any> {
    const result: Record<string, any> = {};
    keys.forEach((key) => {
      if (obj?.[key] !== undefined && obj?.[key] !== null) result[key] = obj[key];
    });
    return result;
  }


  private mapApiToLookup<T extends { id: any }>(options: T[], apiData: any[], apiKey: string): T[] {
    return options.filter((opt) => apiData?.some((api) => api[apiKey] === opt.id));
  }

  protected override onStepChanged(event: {
    id: string;
    index: number;
    direction: 'forward' | 'backward';
  }): void {}

  override saveFail(error: Error): void {}
  override afterSave(model: ProfessionalScientificHealthAssociation, dialogRef: MatDialogRef<any, any>): void {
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
  override beforeSave(
    model: ProfessionalScientificHealthAssociation,
    form: FormGroup
  ): Observable<boolean> | boolean {
    const professionalScientificHealthAssociation = this.mergeAllStepperValues();
    if (professionalScientificHealthAssociation['registration-data']) {
      Object.assign(
        model.registrationDataModel,
        professionalScientificHealthAssociation['registration-data']
      );
    }
    if (professionalScientificHealthAssociation['location-data']) {
      Object.assign(
        model.locationDataModel,
        professionalScientificHealthAssociation['location-data']
      );
    }

    if (professionalScientificHealthAssociation['account-data']) {
      Object.assign(
        model.accountDataModel,
        professionalScientificHealthAssociation['account-data']
      );
    }
    if (professionalScientificHealthAssociation['email-data']) {
      Object.assign(model.verifyDataModel, professionalScientificHealthAssociation['email-data']);
    }
    if (professionalScientificHealthAssociation['acceptance-data']) {
      Object.assign(
        model.acceptanceDataModel,
        professionalScientificHealthAssociation['acceptance-data']
      );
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

  protected override onSaveDraftHandler(): void {}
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
