import { fakeAsync, TestBed, tick } from '@angular/core/testing';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { CommercialEventPreview } from '@shared/models/features/exhibition/commercial/forms/commercial-event-preview';
import { ConsumptiveEventPreview } from '@shared/models/features/exhibition/consumptive/forms/consumptive-event-preview';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { participantListEntry, sideEventEntryFields, sponsorEntryFields } from './participant-list-entry';

describe('Exhibition list entry validation', () => {
  it('requires a targeted entity in both participant forms', () => {
    const builder = new FormBuilder();
    const commercial: FormGroup = builder.group(new CommercialEventPreview().buildForm());
    const consumptive: FormGroup = builder.group(new ConsumptiveEventPreview().buildForm());
    const fields = [
      commercial.get('commercialTargetEntities')!,
      consumptive.get('consumptiveTargetEntities')!,
    ];

    for (const field of fields) {
      expect(field.hasError('required')).toBeTrue();
      field.setValue([{ id: 1 }]);
      expect(field.valid).toBeTrue();
      field.setValue([]);
      expect(field.hasError('required')).toBeTrue();
    }
  });

  it('shows the commercial minimum-products error inline until a fourth product is added', fakeAsync(() => {
    TestBed.configureTestingModule({
      imports: [ValidationMessagesComponent, TranslateModule.forRoot()],
    });
    const translate = TestBed.inject(TranslateService);
    const message = 'At least 4 products are required';
    translate.setTranslation('en', { VALIDATION: { MIN_PRODUCTS_REQUIRED: message } });
    translate.use('en').subscribe();

    const form: FormGroup = new FormBuilder().group(new CommercialEventPreview().buildForm());
    const products = form.get('commercialProduct')!;
    const fixture = TestBed.createComponent(ValidationMessagesComponent);
    fixture.componentRef.setInput('control', products);
    form.markAllAsTouched();

    for (const count of [0, 1, 2, 3]) {
      products.setValue(Array.from({ length: count }, () => ({ participationRate: '25' })));
      fixture.detectChanges();
      tick(100);
      fixture.detectChanges();
      expect(products.invalid).toBeTrue();
      expect(fixture.nativeElement.textContent).toContain(message);
    }

    products.setValue(Array.from({ length: 4 }, () => ({ participationRate: '25' })));
    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();
    expect(products.valid).toBeTrue();
    expect(fixture.nativeElement.textContent).not.toContain(message);
  }));

  it('shows the combined commercial product error for a wrong total or an eighth product', fakeAsync(() => {
    TestBed.configureTestingModule({
      imports: [ValidationMessagesComponent, TranslateModule.forRoot()],
    });
    const message = 'The total number of products must not exceed 7 and their total percentage must be equal to 100%.';
    const translate = TestBed.inject(TranslateService);
    translate.setTranslation('en', { VALIDATION: { PRODUCTS_MAX_AND_TOTAL: message } });
    translate.use('en').subscribe();

    const form: FormGroup = new FormBuilder().group(new CommercialEventPreview().buildForm());
    const products = form.get('commercialProduct')!;
    const fixture = TestBed.createComponent(ValidationMessagesComponent);
    fixture.componentRef.setInput('control', products);
    form.markAllAsTouched();

    for (const rates of [
      [10, 10, 10, 10, 10, 10, 10],
      [20, 20, 20, 20, 20, 20, 20],
      [10, 10, 10, 10, 10, 10, 20, 20],
    ]) {
      products.setValue(rates.map((participationRate) => ({ participationRate: String(participationRate) })));
      fixture.detectChanges();
      tick(100);
      fixture.detectChanges();
      expect(products.invalid).toBeTrue();
      expect(fixture.nativeElement.textContent).toContain(message);
    }

    products.setValue([10, 10, 10, 10, 20, 20, 20].map((participationRate) => ({ participationRate })));
    fixture.detectChanges();
    tick(100);
    fixture.detectChanges();
    expect(products.valid).toBeTrue();
    expect(fixture.nativeElement.textContent).not.toContain(message);
  }));

  it('preserves partially filled sponsor fields and errors when the step is recreated', () => {
    const request = new FormGroup({
      hasEventSponsors: new FormControl(true),
      sponsors: new FormControl([{ sponsorName: 'Existing sponsor', sponsorshipCategory: 'Gold' }]),
    });
    const list = request.controls.sponsors;
    const entry = participantListEntry(list, sponsorEntryFields, 'hasEventSponsors');
    expect(request.valid).toBeTrue();
    expect(entry.check()).toBeFalse();
    expect(entry.fields.controls.sponsorName.hasError('required')).toBeTrue();
    expect(entry.fields.controls.sponsorshipCategory.hasError('required')).toBeTrue();

    entry.fields.setValue({ sponsorName: ' New sponsor ', sponsorshipCategory: '   ' });
    expect(request.invalid).toBeTrue();
    expect(entry.fields.controls.sponsorName.valid).toBeTrue();
    expect(entry.fields.controls.sponsorshipCategory.hasError('required')).toBeTrue();

    request.markAllAsTouched();
    const restored = participantListEntry(list, sponsorEntryFields, 'hasEventSponsors');
    expect(restored.fields.controls.sponsorshipCategory.touched).toBeTrue();
    expect(restored.fields.controls.sponsorName.value).toBe(' New sponsor ');
    expect(request.getRawValue().sponsors?.length).toBe(1);

    restored.fields.controls.sponsorshipCategory.setValue('Silver');
    expect(restored.check()).toBeTrue();
    expect(request.valid).toBeTrue();
    restored.reset();
    expect(restored.fields.touched).toBeFalse();
    expect(request.valid).toBeTrue();
  });

  it('reveals individual field errors on return when the required sponsor list is empty', () => {
    const list = new FormControl([], Validators.required);
    const entry = participantListEntry(list, sponsorEntryFields);
    expect(entry.fields.touched).toBeFalse();

    list.markAsTouched();
    const restored = participantListEntry(list, sponsorEntryFields);
    expect(restored.fields.controls.sponsorName.touched).toBeTrue();
    expect(restored.fields.controls.sponsorName.hasError('required')).toBeTrue();
  });

  it('requires the accompanying event attachment only when configured', () => {
    const mandatory = sideEventEntryFields(true);
    const optional = sideEventEntryFields(false);
    const values = { eventName: 'Event', eventDescription: 'Details' };
    mandatory.patchValue(values);
    optional.patchValue(values);

    expect(mandatory.controls.docId.hasError('required')).toBeTrue();
    expect(optional.valid).toBeTrue();
    mandatory.controls.docId.setValue('attachment-id');
    expect(mandatory.valid).toBeTrue();
  });
});
