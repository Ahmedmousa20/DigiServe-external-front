import { LanguageService } from '@core/services/shared/language.service';
import { GenericAstricComponent } from '../../../../../../shared/generic-astric/generic-astric.component';
import { CompanyInquiryService } from '@core/services/features/company-inquiry-register.service';
import { AlertService } from '@core/services/shared/alert.service';
import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { DatePickerModule } from 'primeng/datepicker';
import { InputText } from 'primeng/inputtext';
import { Observable } from 'rxjs';
import { InquiryStore } from '@core/state/company-inquiry.store';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { ValidationMessagesComponent } from '../../../../../../shared/validation-message/validation-message.component';
import { CompanyInquiry } from '@shared/models/register-entity-verification/company-inquiry-register.model';
import { formatDateToISO, setRequiredForControls } from '@core/utils/general-helper';
import { VERIFICATION_ENUM } from '@core/enums/verification-enum';
import { MESSAGE_TYPE_VERIFICATION_ENUM } from '@core/enums/message-type-verification-enum';
import { MatDialog } from '@angular/material/dialog';
import { GenericVerificationModal } from '../../../../../../shared/generic-verification-component/generic-verification-component.component';
import { GenericModalConfirmationComponent } from '../../../../../../shared/generic-modal-confirmation/generic-modal-confirmation.component';
import { Select } from 'primeng/select';
import { OWNER_SHIP_OF_THE_ESTABLISHMENT_ENUM } from '@core/enums/head-quarter-enum';

@Component({
  selector: 'app-hosting-venues-verification',
  imports: [
    DatePickerModule,
    InputText,
    FormsModule,
    ReactiveFormsModule,
    GenericAstricComponent,
    TranslateModule,
    ValidationMessagesComponent,
    Select,
  ],
  templateUrl: './hosting-venues-verification.component.html',
  styleUrl: './hosting-venues-verification.component.scss',
})
export class HostingVenuesVerificationComponent {
  declare model: CompanyInquiry;
  declare form: FormGroup;
  dataOfEntityTypeObject: any;
  companyRegisteredList : any
  emailOfCompany : any;
  dialogSize = {
    width: '100%',
    maxWidth: '600px',
  };

  ownershipList = [
      {
        nameAr: 'القطاع الخاص',
        nameEn: 'Private Ownership',
        id: OWNER_SHIP_OF_THE_ESTABLISHMENT_ENUM.SPICIAL_OWNERSHIP,
      },
      {
        nameAr: 'القطاع الحكومي',
        nameEn: 'Governmental',
        id: OWNER_SHIP_OF_THE_ESTABLISHMENT_ENUM.GOVERNMENTAL,
      },
    ];
    selectedOwnership: any;
    isGovernmental = false;
  //#region injections
  alertService = inject(AlertService);
  service = inject(CompanyInquiryService);
  fb = inject(FormBuilder);
  store = inject(InquiryStore);
  router = inject(Router);
  languageService = inject(LanguageService);
  private dialog = inject(MatDialog);

  getArAndEnProprety = this.languageService.getArAndEnProprety;
  //#endregion

  ngOnInit(): void {
    this.model = new CompanyInquiry();
    this.buildForm();
    this.prepareModel(this.model, this.form);
    this.dataOfEntityTypeObject = this.store.dataOfEntityTypeObject();    
     this.companyRegisteredList = this.store.data();
     console.log(this.store);
     console.log(this.store.emailVerifiedOfCompany());
     console.log(this.companyRegisteredList);
    this.companyRegisteredList = this.companyRegisteredList?.linkedAccount?.company;
  }
  //#region building form and prepare model
  prepareModel(
    model: CompanyInquiry,
    form: FormGroup
  ): CompanyInquiry | Observable<CompanyInquiry> {
    this.model = Object.assign(model, { ...form.value });
    return this.model;
  }
  buildForm() {
    this.form = this.fb.group(this.model.buildForm());
  }
  get unionNumberControl() {
    return this.form.get('unionNumber') as FormControl;
  }
  // this emeil is hard coded just for testing the verification modal until we take it from the company inquiry data
  openPhoneVerification(email: any): void {
        console.log(this.companyRegisteredList?.email);
    const dialogRef = this.dialog.open(GenericVerificationModal, {
       autoFocus: false,
      ...this.dialogSize,
      data: {
        type: VERIFICATION_ENUM.EMAIL,
        phone: null,
        email: email,
        isPublic: true,
        messageType: MESSAGE_TYPE_VERIFICATION_ENUM.VERIFY_EMAIL,
      },
    });

    dialogRef.afterClosed().subscribe((res: any) => {
      if (res) {
        console.log(res);
        this.store.setEmailVerifiedOfCompany({ emailVerificationCode: res });
        this.router.navigate(['/hosting-venues']);
      }
    });
  }
  //#endregion
  onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.prepareModel(this.model, this.form);
    const model = {
      unionNumber: this.model.unionNumber,
      entityTypeId :this.dataOfEntityTypeObject.id,
    };
    this.service.getCompanyRegisterFromCommircialInstitute(model).subscribe({
      next: (res: any) => {
        const responseModel = Object.assign(new CompanyInquiry(), res.data);
        this.emailOfCompany = responseModel?.linkedAccount?.company?.email;
        if (responseModel?.linkedAccount?.company) {
          responseModel.linkedAccount.company.name =
            responseModel.linkedAccount.company.name
              ? responseModel.linkedAccount.company.name
              : this.companyRegisteredList?.nameAr;
        }
        this.store.setData(responseModel);
        this.openPhoneVerification(this.emailOfCompany);
      },
      error: (err: any) => {
        const key = err?.error?.error?.messageKey ?? 'INTERNAL_SERVER_ERROR';
        this.alertService.showErrorMessage({
          messages: [`COMMON.${key}`],
        });
        return; 
      },
    });
  }
  resetData() {
    this.router.navigate(['home-individual']);
  }

  openDialogOnCancel() {
    const dialogRef = this.dialog.open(GenericModalConfirmationComponent, {
      ...this.dialogSize,
      data: {
        title: 'COMPANY_REGISTER_ENTITY.CONFIRM_CANCEL_LINKING',
        confirmLabel: 'COMMON.CONFIRM',
        cancelLabel: 'COMMON.CANCEL',
        confirm: () => {
          this.resetData();
        },
      },
    });
    dialogRef.afterClosed().subscribe(() => {
      console.log('Modal closed');
    });
  }

  ownershipListChange() {
    this.store.ownershipId.set(this.selectedOwnership?.id ?? null);
    if(this.selectedOwnership?.id === OWNER_SHIP_OF_THE_ESTABLISHMENT_ENUM.GOVERNMENTAL){
      this.isGovernmental = true;
      this.store.isGovernmental.set(true);
      setRequiredForControls([ this.form.get("unionNumber")], false);
    }else{
      this.isGovernmental = false;
      this.store.isGovernmental.set(false);
      setRequiredForControls([ this.form.get("unionNumber")], true);
    }
  }
  navigateToHostVenue() {
  this.router.navigate(['/hosting-venues']);
}
}
