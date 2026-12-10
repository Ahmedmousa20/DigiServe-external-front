import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { FormBuilder, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { ActivatedRoute } from '@angular/router';
import { CategoryService } from '@core/services/category/category.service';
import { EconomicSectionService } from '@core/services/economic-section/economic-section.service';
import { GroupService } from '@core/services/group/group.service';
import { TranslateModule } from '@ngx-translate/core';
import { AccompanyingConsumptiveTypeAddress } from '@shared/models/features/summit/accompanying-consumptive/forms/accompanying-consumptive-type-address';
import { AccompanyingConsumptiveTypeAndAddressComponent } from './accompaying-consumptive-type-and-address-step.component';

describe('Consumer forum event data step: previous occurrences', () => {
  let openDialog: jasmine.Spy;

  beforeEach(() => {
    openDialog = jasmine.createSpy('open');
    TestBed.configureTestingModule({
      imports: [AccompanyingConsumptiveTypeAndAddressComponent, TranslateModule.forRoot()],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNoopAnimations(),
        { provide: ActivatedRoute, useValue: { snapshot: { data: { list: {} } } } },
        { provide: MatDialog, useValue: { open: openDialog } },
        { provide: EconomicSectionService, useValue: {} },
        { provide: GroupService, useValue: {} },
        { provide: CategoryService, useValue: {} },
      ],
    });
  });

  it('shows a rows vs occurrences mismatch inside the local tab instead of a popup', async () => {
    const form: FormGroup = TestBed.inject(FormBuilder).group(
      new AccompanyingConsumptiveTypeAddress().buildForm()
    );
    form.get('isRepeated')!.setValue(true);
    const fixture = TestBed.createComponent(AccompanyingConsumptiveTypeAndAddressComponent);
    const step = fixture.componentInstance;
    step.form = form;
    fixture.detectChanges();

    form.get('eventLocalOccurrencesPerYear')!.setValue(1);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    const message = () => page.textContent?.includes('VALIDATION.CITIES_COUNT_NOT_MATCH_EVENT_REPEAT');

    // The step is invalid, but nothing shows before a submit attempt.
    expect(form.get('summitLocalPreviousEventLocation')!.hasError('previousEventsCountMismatch')).toBeTrue();
    expect(message()).toBeFalse();

    expect(await step.beforeNext()).toBeFalse();
    fixture.detectChanges();
    expect(openDialog).not.toHaveBeenCalled();
    expect(message()).toBeTrue();

    form.get('summitLocalPreviousEventLocation')!.setValue([{ fkcityId: 1 }]);
    fixture.detectChanges();
    expect(message()).toBeFalse();
    expect(await step.beforeNext()).toBeTrue();
    expect(openDialog).not.toHaveBeenCalled();
  });
});
