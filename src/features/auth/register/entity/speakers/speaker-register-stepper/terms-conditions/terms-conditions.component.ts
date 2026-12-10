import { userProfile } from './../../../../../../../shared/models/features/Login/Profile';
import { booleanAttribute, Component, inject, OnInit } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TranslateModule } from '@ngx-translate/core';
import { LanguageService } from '@core/services/shared/language.service';
import { SpeakerService } from '@core/services/speaker/speaker.service';
import { RegisterSpeakerStore } from '../stores/register-speaker-store';
import { ActivatedRoute, Router } from '@angular/router';
import { RegisterSpeakerHelper } from '../registeration-details/helpers/register-speaker-helper';

@Component({
  selector: 'app-terms-conditions',
  imports: [ButtonModule, TranslateModule],
  templateUrl: './terms-conditions.component.html',
  styleUrl: './terms-conditions.component.scss'
})
export class TermsConditionsComponent {
  languageService = inject(LanguageService)
  speakerService = inject(SpeakerService);
  store = inject(RegisterSpeakerStore);
  router = inject(Router);
  route = inject(ActivatedRoute);
  registerSpeakerHelper = inject(RegisterSpeakerHelper);

  rulesAndTermsAcceptance!: boolean;


  ngOnInit() {

    if (this.guaranteSpeakerDataPersistence()) {
      this.previous();
    }
    this.rulesAndTermsAcceptance = this.store.rulesAndTermsAcceptance();
  }

  onAcceptanceChange(value: boolean) {
    this.rulesAndTermsAcceptance = value;
    this.store.end();
  }

  submit() {
    if (!this.rulesAndTermsAcceptance) return;
    const payload = this.store.writeSpeakerModel();

    const isEdit = this.store.isEdit();
    const linkedAccountId = this.store.editLinkedAccountId();
    const request$ =
      isEdit && linkedAccountId
        ? this.speakerService.updateByLinkedAccount(linkedAccountId, payload)
        : this.speakerService.create(payload);

    request$.subscribe({
      next: (res) => {
        const targetId =
          isEdit && linkedAccountId ? linkedAccountId : res?.data?.fkLinkedAccountId;
        this.router.navigate([`home-account-pending/${targetId}`]);
        this.store.clear();
      },
      error: (err) => console.log(err),
    });
  }

  previous() {
    this.store.transportToPreviousStep();
    this.router.navigate(['speaker-stepper/step', 1]);
  }

  guaranteSpeakerDataPersistence(): boolean {
    const speaker = this.store.writeSpeakerModel();
    return !(speaker.bio && speaker.email && speaker.phone && speaker.speciality && speaker.countryCode && speaker.fkResidenceCountryId && speaker.hasOldActivitiesAsSpeaker !== null && speaker.speakerEvents !== null);
  }

  cancel() {
    this.store.clear();
    this.registerSpeakerHelper.cancelSpeakerRequest();
  }
}
