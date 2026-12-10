import { TestBed } from '@angular/core/testing';
import { FormBuilder } from '@angular/forms';
import { ActivatedRoute, provideRouter } from '@angular/router';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { RegionService } from '@core/services/lookups/region.service';
import { LanguageService } from '@core/services/shared/language.service';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { SystemSettingsService } from '@core/services/SystemSettings/system-settings.service';
import { TranslateModule } from '@ngx-translate/core';
import { StepperApi } from '@shared/components/stepper';
import { CalendarAttachmentsService } from '@shared/services/calendar-attachments.service';
import { SystemSettingHelperService } from '@shared/services/system-setting-helper.service';
import { of } from 'rxjs';
import { RequestSummaryComponent as CommercialRequestSummaryComponent } from './exhibition/commercial/commercial-modification/steps/request-summary/request-summary.component';
import { MeetingModificationsRequestSummaryStepComponent } from './meting/meeting-modifications-shared-steps/meeting-modifications-request-summary-step/meeting-modifications-request-summary-step.component';
import { RequestSummaryComponent } from './summit/summit-modifications-shared-steps/summit-modifications-request-summary-step/summit-modifications-request-summary-step.component';

const cityGiza = { subLookupAr: 'الجيزة', subLookupEn: 'Giza' };
const cityJeddah = { subLookupAr: 'جدة', subLookupEn: 'Jeddah' };
const cachedCity = { subLookupAr: 'الرياض', subLookupEn: 'Riyadh' };
// The request's own venue, and one left in storage by another request's edit
const ownLocation = { nameAr: 'قاعة الطلب', nameEn: 'Own hall' };
const cachedLocation = { nameAr: 'فندق هيلتون', nameEn: 'Hilton hotel' };
const ownLocationNames = { locationNameAr: ownLocation.nameAr, locationNameEn: ownLocation.nameEn };

for (const { service, component, originalCity, requestData } of [
  {
    service: 'conference',
    component: RequestSummaryComponent,
    originalCity: cityGiza,
    requestData: {
      summitMainData: {
        summitDetails: { cityNameAr: 'الجيزة', cityNameEn: 'Giza', ...ownLocationNames },
      },
    },
  },
  {
    service: 'commercial',
    component: CommercialRequestSummaryComponent,
    originalCity: cityGiza,
    requestData: {
      commercial: {
        commercialDetails: { cityNameAr: 'الجيزة', cityNameEn: 'Giza', ...ownLocationNames },
      },
    },
  },
  {
    service: 'workshop',
    component: MeetingModificationsRequestSummaryStepComponent,
    originalCity: cityGiza,
    requestData: {
      meetingMainData: { meetingRequestDetails: { city: cityGiza, location: ownLocation } },
    },
  },
  {
    service: 'lecture',
    component: MeetingModificationsRequestSummaryStepComponent,
    originalCity: cityJeddah,
    requestData: {
      meetingMainData: { meetingRequestDetails: { city: cityJeddah, location: ownLocation } },
    },
  },
]) {
  describe(`${service} edit summary city and location`, () => {
    for (const { description, isPlaceChanged, storedCity } of [
      {
        description: 'a date-only edit with no stored city',
        isPlaceChanged: false,
        storedCity: null,
      },
      {
        description: 'a date-only edit with a stale stored city',
        isPlaceChanged: false,
        storedCity: cachedCity,
      },
      { description: 'a venue edit', isPlaceChanged: true, storedCity: cachedCity },
    ]) {
      it(`renders the correct city and location for ${description}`, async () => {
        TestBed.configureTestingModule({
          imports: [component, TranslateModule.forRoot()],
          providers: [
            provideRouter([]),
            {
              provide: ActivatedRoute,
              useValue: { snapshot: { data: { list: { ...requestData, paymentFees: {} } } } },
            },
            {
              provide: LocalStorageService,
              useValue: {
                // A stored city always comes with the venue stored by the same place step
                get: (key: LOCALSTORAGE_ENUM) =>
                  key === LOCALSTORAGE_ENUM.CITY
                    ? storedCity
                    : key === LOCALSTORAGE_ENUM.LOCATION && storedCity
                      ? cachedLocation
                      : null,
                set: jasmine.createSpy('set'),
              },
            },
            { provide: InformativeService, useValue: {} },
            { provide: RegionService, useValue: {} },
            {
              provide: SystemSettingsService,
              useValue: { getServicePriceByServiceId: () => of({}) },
            },
            {
              provide: SystemSettingHelperService,
              useValue: { getExistingRouteName: () => 'conference' },
            },
            { provide: CalendarAttachmentsService, useValue: { hasDocs: () => false } },
          ],
        });

        const fixture = TestBed.createComponent<
          | RequestSummaryComponent
          | CommercialRequestSummaryComponent
          | MeetingModificationsRequestSummaryStepComponent
        >(component);
        const stepper = jasmine.createSpyObj<StepperApi>('stepper', ['valueOf', 'formOf']);
        stepper.valueOf.and.returnValue({ isDateChanged: true, isPlaceChanged });
        stepper.formOf.and.returnValue(null);
        fixture.componentInstance.stepper = stepper;
        fixture.componentInstance.form = TestBed.inject(FormBuilder).group({
          isFeesNonRefundable: false,
          addedToElectronicPortalCalendar: false,
          isCorrectInfo: false,
          isTermsAndConditions: false,
          financialFeesApproval: false,
          informationCorrectApproval: false,
          conditionsAndTermsApproval: false,
        });

        const language = TestBed.inject(LanguageService);
        const page: HTMLElement = fixture.nativeElement;
        const expected = isPlaceChanged ? cachedCity : originalCity;
        const expectedLocation = isPlaceChanged ? cachedLocation : ownLocation;
        const valueOf = (label: string) =>
          Array.from(page.querySelectorAll('span'))
            .find((span) => span.textContent?.trim() === label)
            ?.nextElementSibling?.textContent?.trim();
        const cityLabel = () => valueOf('INFORMATIVE.CITY_PROVINCE');
        const locationLabel = () => valueOf('INFORMATIVE.EVENT_LOCATION');

        language.setLanguage('ar');
        fixture.detectChanges();
        await fixture.whenStable();
        expect(cityLabel()).toBe(expected.subLookupAr);
        expect(locationLabel()).toBe(expectedLocation.nameAr);

        language.setLanguage('en');
        fixture.detectChanges();
        await fixture.whenStable();
        expect(cityLabel()).toBe(expected.subLookupEn);
        expect(locationLabel()).toBe(expectedLocation.nameEn);
      });
    }
  });
}
