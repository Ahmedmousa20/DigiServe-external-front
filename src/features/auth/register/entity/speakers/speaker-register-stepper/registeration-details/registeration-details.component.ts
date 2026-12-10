import { routes } from './../../../../../../../core/routes/app.routes';
import { WriteSpeakerEventModel } from './../../../../../../../shared/models/accounts/speakers/write-models/write-speaker-event-model';
import { SpeakerService } from './../../../../../../../core/services/speaker/speaker.service';
import { timeStringToDate } from '@core/utils/general-helper';
import { WriteSpeakerModel } from './../../../../../../../shared/models/accounts/speakers/write-models/write-speaker-model';
import { ProfileService } from './../../../../../../../core/services/Login/Profile.service';
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DatePickerModule } from 'primeng/datepicker';
import { TableModule } from 'primeng/table';
import { TranslateModule } from '@ngx-translate/core';
import { EventDetailsModalComponent } from '../../modals/event-details-modal/event-details-modal.component';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router } from '@angular/router';
import { LanguageService } from '@core/services/shared/language.service';
import {
  RegisterSpeakerEventPool,
  resolveRegisterSpeakerEventPool,
} from './helpers/register-speaker-event-pool';
import { RegisterSpeakerPool, resolveRegisterSpeakerPool } from './helpers/register-speaker-pool';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { FileUploadComponent } from '@shared/file-upload';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { SpeakerRegistrationFactory } from './factories/speaker-registration-factory';
import { RegisterSpeakerStore } from '../stores/register-speaker-store';
import { RegisterSpeakerHelper } from './helpers/register-speaker-helper';
import { ReturnedRequestNoteComponent } from '@shared/returned-request-note/returned-request-note.component';

@Component({
  selector: 'app-registeration-details',
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    ButtonModule,
    SelectModule,
    DatePickerModule,
    TableModule,
    TranslateModule,
    ReactiveFormsModule,
    FileUploadComponent,
    ValidationMessagesComponent,
    ReturnedRequestNoteComponent,
  ],
  templateUrl: './registeration-details.component.html',
  styleUrl: './registeration-details.component.scss',
})
export class RegisterationDetailsComponent {
  // #region injections
  dialog = inject(MatDialog);
  route = inject(ActivatedRoute);
  router = inject(Router);
  languageService = inject(LanguageService);
  fb = inject(FormBuilder);
  speakerService = inject(SpeakerService);
  profileService = inject(ProfileService);
  store = inject(RegisterSpeakerStore);
  speakerRegistrationFactory = inject(SpeakerRegistrationFactory);
  registerSpeakerHelper = inject(RegisterSpeakerHelper);

  // #region files
  attendance!: any[];
  registerSpeakerPool!: RegisterSpeakerPool;
  registerSpeakerEventPool!: RegisterSpeakerEventPool;
  speakerForm = this.speakerRegistrationFactory.createForm(this.fb).speakerForm;
  eventForm = this.speakerRegistrationFactory.createForm(this.fb).eventForm;
  recentSpeakerEvents: WriteSpeakerEventModel[] = [];

  ngOnInit() {
    this.resolveRequiredData();
    this.setDefaultSaudiCountryCode();
    this.recentSpeakerEvents = this.store.recentSpeakerEvents();
    this.attendance = [
      {
        titleAr: 'سياستنا و خصوصيتنا',
        titleEn: 'Our Policy and Privacy',
      },
    ];
  }
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };

  // #region resolve data from route resolvers
  private resolveRequiredData() {
    this.registerSpeakerPool = resolveRegisterSpeakerPool(this.route);
    this.registerSpeakerEventPool = resolveRegisterSpeakerEventPool(this.route);
  }

  // Default the country-code menu to Saudi Arabia (+966) when none is selected yet
  private setDefaultSaudiCountryCode() {
    const countryCodeControl = this.speakerForm.get('countryCode');
    if (!countryCodeControl || countryCodeControl.value) return;

    const options = this.registerSpeakerPool?.countryCodes ?? [];
    const saudi = options.find((option: any) => {
      const en = (option?.lookupEn ?? '').toString().toLowerCase();
      const ar = (option?.lookupAr ?? '').toString();
      return en.includes('saudi') || en.includes('966') || ar.includes('سعود') || ar.includes('966');
    });

    if (saudi?.id != null) {
      // p-select binds on the numeric `id`; match that so the option is pre-selected
      countryCodeControl.setValue(saudi.id as unknown as string);
    }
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

  get speakerEvents() {
    return this.speakerForm.get('speakerEvents') as any;
  }

  addEvent(): void {
    if (!this.speakerForm.get('hasOldActivitiesAsSpeaker')!.value) return;
    this.eventForm.markAllAsTouched();
    if (this.eventForm.invalid) return;
    const newEvent = SpeakerRegistrationFactory.mapToSpeakerEventModel(this.eventForm);
    this.recentSpeakerEvents.push(newEvent);
    this.eventForm.reset();
  }

  removeRecentEvent(index: number): void {
    this.recentSpeakerEvents.splice(index, 1);
    this.recentSpeakerEvents = [...this.recentSpeakerEvents];
  }

  nextStep(): void {
    this.speakerForm.markAllAsTouched();
    if (this.speakerForm.invalid) return;
    const writeSpeakerModel = SpeakerRegistrationFactory.mapToWriteSpeakerModel(
      this.speakerForm,
      this.registerSpeakerPool,
      this.recentSpeakerEvents
    );
    this.store.patchSpeaker(writeSpeakerModel);
    this.store.sethasOldActivitiesAsSpeaker(
      this.speakerForm.get('hasOldActivitiesAsSpeaker')!.value as boolean
    );
    this.store.transportToNextStep();
    this.router.navigate(['speaker-register/step', 2]);
  }

  //#region fill recent speaker events

  getEconomicSectionName(id: number) {
    const item = this.registerSpeakerEventPool.economicSections.find((x) => x.id === id);
    return item ? this.localize(item, 'name') : '-';
  }

  getGroupName(id: number) {
    const item = this.registerSpeakerEventPool.groups.find((x) => x.id === id);
    return item ? this.localize(item, 'name') : '-';
  }

  getCategoryName(id: number) {
    const item = this.registerSpeakerEventPool.categories.find((x) => x.id === id);
    return item ? this.localize(item, 'name') : '-';
  }

  getServiceName(id: number) {
    const item = this.registerSpeakerEventPool.services.find((x) => x.id === id);
    return item ? this.localize(item, 'name') : '-';
  }

  getCountryName(id: number) {
    const item = this.registerSpeakerEventPool.cities.find((x) => x.id === id);
    return item ? this.localize(item, 'lookup') : '-';
  }

  openEventDetailsModal(writeSpeakerEventModel: any): void {
    const dialogRef = this.dialog.open(EventDetailsModalComponent as any, {
      ...this.dialogSize,
      data: {
        writeSpeakerEventModel: writeSpeakerEventModel,
        route: this.route,
      },
    });
    dialogRef.afterClosed().subscribe();
  }

  getControl<T = any>(form: FormGroup, name: string): FormControl<T> {
    return form.get(name) as FormControl<T>;
  }

  cancel() {
    this.store.clear();
    this.registerSpeakerHelper.cancelSpeakerRequest();
  }
}
