import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { GovernmentalService } from '@core/services/governmental/governmental.service';
import { ProfileService } from '@core/services/Login/Profile.service';
import { LanguageService } from '@core/services/shared/language.service';
import { Button, ButtonModule } from 'primeng/button';
import { InputText, InputTextModule } from 'primeng/inputtext';
import { GovernmentalRegistrationFactory } from '../helpers/govermnetal-registration-factory';
import { GovernmentalRegisterHelper } from '../helpers/governmental-registration-helper';
import { RegisterGovermnetalStore } from '../helpers/govermnetal-registration-store';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { CommonModule } from '@angular/common';
import { SelectModule } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { FileUploadComponent } from '@shared/file-upload';
import { ReturnedRequestNoteComponent } from '@shared/returned-request-note/returned-request-note.component';
import { LocalStorageService } from '@core/services/shared/local-storage.service';

@Component({
  selector: 'app-registeration-details',
  imports: [
    InputText,
    Button,
    CommonModule,
    FormsModule,
    InputTextModule,
    ButtonModule,
    SelectModule,
    TranslateModule,
    ReactiveFormsModule,
    ValidationMessagesComponent,
    FileUploadComponent,
    ReturnedRequestNoteComponent,
  ],
  templateUrl: './registeration-details.component.html',
  styleUrl: './registeration-details.component.scss',
})
export class RegisterationDetailsComponent {
  userData: any;

  // #region injections
  dialog = inject(MatDialog);
  route = inject(ActivatedRoute);
  router = inject(Router);
  languageService = inject(LanguageService);
  localStorageService = inject(LocalStorageService);
  getArAndEnProprety = this.languageService.getPropretyArAndEnDynamic;
  fb = inject(FormBuilder);
  governmentalService = inject(GovernmentalService);
  profileService = inject(ProfileService);
  store = inject(RegisterGovermnetalStore);
  governmentalRegistrationFactory = inject(GovernmentalRegistrationFactory);
  registerGovernmentalHelper = inject(GovernmentalRegisterHelper);
  governmentalForm = this.governmentalRegistrationFactory.createRegistrationDataForm(this.fb);

  ngOnInit() {
    this.loadManagerData();
  }

  loadManagerData(): void {
    this.userData = {
      phoneNumber: this.localStorageService.get(LOCALSTORAGE_ENUM.PHONE_NUMBER),
      fullNameAr: this.localStorageService.get(LOCALSTORAGE_ENUM.FULLNAME_AR),
      fullName: this.localStorageService.get(LOCALSTORAGE_ENUM.FULLNAME),
      email: this.localStorageService.get(LOCALSTORAGE_ENUM.EMAIL),
    };
  }

  // #region localization
  localize(item: any, field: string): string {
    return this.languageService.getLocalizedValueDynamic(item, field);
  }

  isArabic() {
    return this.languageService.localStorageService.get(LOCALSTORAGE_ENUM.LANGUAGE) === 'ar';
  }

  translate(ar: string, en: string): string {
    return this.isArabic() ? ar : en;
  }

  //#region functionallity
  nextStep(): void {
    this.governmentalForm.markAllAsTouched();
    debugger;
    if (this.governmentalForm.invalid) return;
    const writeGovernmentalModel = GovernmentalRegistrationFactory.mapToWriteGovernmentalModel(
      this.governmentalForm
    );
    this.store.patchGovernmental(writeGovernmentalModel);
    // On edit the email is already verified; skip the OTP/confirmation step.
    if (this.store.isEdit()) {
      this.store.moveToAcceptanceStep();
    } else {
      this.store.moveToEmailConfirmtionStep();
    }
  }

  getControl<T = any>(name: string): FormControl<T> {
    return this.governmentalForm.get(name) as FormControl<T>;
  }

  cancel() {
    this.store.clear();
    this.registerGovernmentalHelper.cancelGovernmentalRequest();
  }
}
