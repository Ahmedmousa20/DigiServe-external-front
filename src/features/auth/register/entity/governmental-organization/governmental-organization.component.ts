import { Component, computed, inject } from '@angular/core';
import { StepperModule } from 'primeng/stepper';
import { ConfirmationComponent } from './confirmation/confirmation.component';
import { RegisterationDetailsComponent } from './registeration-details/registeration-details.component';
import { TermsConditionsComponent } from './terms-conditions/terms-conditions.component';
import { ActivatedRoute } from '@angular/router';
import { LanguageService } from '@core/services/shared/language.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { TranslateModule } from '@ngx-translate/core';
import { RegisterGovermnetalStore } from './helpers/govermnetal-registration-store';

@Component({
  selector: 'app-governmental-organization',
  imports: [
    StepperModule,
    TranslateModule,
    ConfirmationComponent,
    RegisterationDetailsComponent,
    TermsConditionsComponent,
  ],
  templateUrl: './governmental-organization.component.html',
  styleUrl: './governmental-organization.component.scss',
})
export class GovernmentalOrganizationComponent {
  store = inject(RegisterGovermnetalStore);
  currentStep = computed(() => this.store.step());
  route = inject(ActivatedRoute);
  languageService = inject(LanguageService);

  ngOnInit(): void {
    this.route.params.subscribe((params) => {
      const step = Number(params['stepNumber']);
      if (step && step >= 1 && step <= 3) {
        // The store is application-scoped and may still contain data from a previous
        // edit flow. Add routes must always begin with a fresh registration model.
        this.store.clear();
        this.store.goToStep(step);
      } else {
        // Edit data is populated by governmentalEditResolver; do not clear it here.
        this.store.goToStep(1);
      }
    });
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
}
