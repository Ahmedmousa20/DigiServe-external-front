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
import { SERVICES_ENUM } from '@core/enums/services-enum';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { MatDialog } from '@angular/material/dialog';
import { Visa } from '@shared/models/features/visa/visa';
import { VisaService } from '@core/services/features/visa/visa-service';
import { createVisaSteps } from './steps.config-visa';
import { CertificationRequestDetails } from '@shared/models/features/visa/forms/visa-certification-request-details';
import { VisaRequestSummary } from '@shared/models/features/visa/forms/visa-request-summary';
import { SystemSettingHelperService } from '@shared/services/system-setting-helper.service';
import { ROUTE_NAME_ENUM } from '@core/enums/route-name-enum';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';

@Component({
  selector: 'app-visa',
  standalone: true,
  imports: [
    CommonModule,
    Breadcrumb,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    TranslateModule,
  ],
  templateUrl: './visa.component.html',
})
export class VisaComponent extends BaseStepperHostComponent<Visa> implements OnInit {
  override form!: FormGroup<any>;
  override model!: Visa;
  visaModel = new Visa();
  @ViewChild('stepperRef') stepper!: StepperApi;

  steps: ReturnType<typeof createVisaSteps>;
  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;

  isDraft = false;
  isEdit = false;
  //#region Dp
  systemSettingHelperService = inject(SystemSettingHelperService);
  //#endregion

  constructor(
    router: Router,
    private fb: FormBuilder,
    private visaService: VisaService,
    private translate: TranslateService,
    private activatedRoute: ActivatedRoute,
    private dialog: MatDialog,
    override alertService: AlertService
  ) {
    super(router);
    this.orientation = 'vertical';
    this.autoSaveKey = 'visa-registration';
    this.visaModel.buildForm();
    this.model = this.visaModel;
    this.steps = createVisaSteps(this.fb, this.visaModel, this.translate);
  }
  //#region get service type (gathering or commercial or summit )
  getServiceTypeWithRoute() {
    return this.systemSettingHelperService.getExistingRouteName(this.activatedRoute);
  }
  assingnFkServiceIdToModel(model: Visa) {
    model.visaAttestationModel.fkServiceId =    Number  (this.activatedRoute.snapshot.paramMap.get('fkServiceId'));
  }
  //#endregion

  protected override onInit(): void {
    this.breadcrumbs = [{ label: 'VISA.VISA_CERTIFICATION_REQUEST' }];
    const visaFromApi = this.activatedRoute.snapshot.data['list']?.visa ?? null;
    this.isEdit = !!this.activatedRoute.snapshot.paramMap.get('updateVisaId');
    if (this.isEdit && visaFromApi) {
      this.visaModel = visaFromApi;
      this.patchFormFromApi(visaFromApi);
      return;
    }
  }

  private patchFormFromApi(api: Visa) {
    if (api.requestNumber != null) api.requestNumber = api.requestNumber;
    const steps = [
      {
        id: 'visa-certification-details',
        data: api.visaAttestationModel,
      },
      {
        id: 'visa-request-summary',
        data: api.visaAttestationRequestApprovalModel,
      },
    ];

    steps.forEach((step) => {
      this.getStepById(step.id)?.form?.patchValue(step.data, { emitEvent: false });
    });
  }

  protected override onStepChanged(event: {
    id: string;
    index: number;
    direction: 'forward' | 'backward';
  }): void {}

  override saveFail(error: Error): void {}
  override afterSave(model: Visa, dialogRef: MatDialogRef<any, any>): void {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
  }

  override beforeSave(model: Visa, form: FormGroup): Observable<boolean> | boolean {
    const data = this.mergeAllStepperValues();

    if (data['visa-certification-details']) {
      this.mapFormGroupToModel(model.visaAttestationModel, data['visa-certification-details'], () =>
        new CertificationRequestDetails().buildForm()
      );
    }

    if (data['visa-request-summary']) {
      this.mapFormGroupToModel(
        model.visaAttestationRequestApprovalModel,
        data['visa-request-summary'],
        () => new VisaRequestSummary().buildForm()
      );
    }

    const apiVisa = this.activatedRoute.snapshot.data['list']?.visa;
    if (apiVisa?.visaAttestationModel?.requestNumber) {
      model.visaAttestationModel.requestNumber = apiVisa.visaAttestationModel.requestNumber;
      model.id = apiVisa.visaAttestationModel.id;
    }

    this.assignRequestIdToVisaModel(model);
    this.assingnFkServiceIdToModel(model);
    return true;
  }
  assignRequestIdToVisaModel(model: Visa) {
    const requestId =
      this.activatedRoute.snapshot.paramMap.get('visaId')
    if (requestId != null) {
      // this main request number of service it self (conference , gathering , ...)
      model.visaAttestationModel.parentRequestNumber = requestId;
    }
  }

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
    const summaryForm = this.getStepById('visa-request-summary')?.form;
    if (!summaryForm || summaryForm.invalid) {
      e.preventDefault();
      this.openUnableModalToSubmit();
      summaryForm?.markAllAsTouched();
      summaryForm?.updateValueAndValidity({ emitEvent: true });
      return;
    }
  }

  protected override getFinalButtonLabel(): string {
    return 'COMMON.SUBMIT';
  }
}
