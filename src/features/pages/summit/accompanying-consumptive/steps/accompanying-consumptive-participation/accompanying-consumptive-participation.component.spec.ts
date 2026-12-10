import { MatDialog } from '@angular/material/dialog';
import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormBuilder, FormGroup } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { LanguageService } from '@core/services/shared/language.service';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { AccompanyingConsumptiveParticipation } from '@shared/models/features/summit/accompanying-consumptive/forms/accompanying-consumptive-participation';
import { AccompanyingConsumptiveParticipationComponent } from './accompanying-consumptive-participation.component';

describe('AccompanyingConsumptiveParticipationComponent product validation', () => {
  let form: FormGroup;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [AccompanyingConsumptiveParticipationComponent, TranslateModule.forRoot()],
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { data: {} } } },
        { provide: LanguageService, useValue: { getCurrentLanguage: () => 'en' } },
        { provide: MatDialog, useValue: {} },
      ],
    });
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', {
      COMMON: { REQUIRED_FIELD: 'This field is required' },
      CONSUMPTIVE: { MIN_PRODUCTS_REQUIRED: 'At least one product must be added' },
    });
    translate.use('en');

    form = new FormBuilder().group(new AccompanyingConsumptiveParticipation().buildForm());
    form.patchValue({
      hasAccompanyingEvents: false,
      hasEventSponsors: false,
      hasSponsorsAndParticipantsExhibition: false,
    });
  });

  function mountStep() {
    const fixture = TestBed.createComponent(AccompanyingConsumptiveParticipationComponent);
    fixture.componentInstance.form = form;
    fixture.detectChanges();
    return fixture;
  }

  it('shows the required message under Other Product when Send reopens the step', fakeAsync(() => {
    const original = mountStep();
    original.componentInstance.productPicker.setValue('other');
    original.componentInstance.onProductTypeSelectionChange();
    original.destroy();

    form.markAllAsTouched();
    const reopened = mountStep();
    tick(100);
    reopened.detectChanges();

    const input: HTMLInputElement = reopened.nativeElement.querySelector('#other-product-entry');
    const message = input.parentElement?.nextElementSibling?.textContent;
    expect(message?.trim()).toBe('This field is required');
    expect(reopened.nativeElement.textContent).not.toContain('At least one product must be added');
  }));

  it('requires non-blank text before adding Other and clears the entry once added', () => {
    const { componentInstance: step } = mountStep();
    step.productPicker.setValue('other');
    step.onProductTypeSelectionChange();

    step.otherProductEntry.setValue('   ');
    step.addToConsumptiveProducts();
    expect(step.otherProductEntry.hasError('required')).toBeTrue();
    expect(step.otherProduct).toBeNull();

    step.otherProductEntry.setValue('  Handmade goods  ');
    step.addToConsumptiveProducts();
    expect(step.otherProduct).toBe('Handmade goods');
    expect(step.otherProductEntry.disabled).toBeTrue();
    expect(step.productPicker.value).toBeNull();
    expect(form.get('selectedProductType')!.valid).toBeTrue();
    expect(form.get('accompanyingConsumptiveProducts')!.valid).toBeTrue();
  });
});
