import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { LanguageService } from '@/services/shared/language.service';
import { RegionService } from '@core/services/lookups/region.service';
import { TranslateModule } from '@ngx-translate/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SummitDataAndParticipantComponent } from './summit-data-and-participant.component';

describe('SummitDataAndParticipantComponent', () => {
  let fixture: ComponentFixture<SummitDataAndParticipantComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SummitDataAndParticipantComponent, TranslateModule.forRoot()],
      providers: [
        {
          provide: LanguageService,
          useValue: { getCurrentLanguage: () => LANGUAGE_ENUM.ENGLISH },
        },
        { provide: RegionService, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SummitDataAndParticipantComponent);
  });

  it('lists a custom product type alongside standard types', () => {
    fixture.componentRef.setInput('data', {
      accompanyingConsumptiveProducts: [{ productType: { lookupEn: 'Food' } }],
      otherProduct: 'Handmade crafts',
    });
    fixture.detectChanges();

    expect(productRows()).toEqual(['Food', 'Handmade crafts']);
  });

  it('lists a custom product type on its own', () => {
    fixture.componentRef.setInput('data', {
      accompanyingCommercialProducts: [],
      accompanyingConsumptiveProducts: [],
      otherProduct: 'Handmade crafts',
    });
    fixture.detectChanges();

    expect(productRows()).toEqual(['Handmade crafts']);
    expect(productTableHeaders().length).toBe(1);
  });

  it('hides the Products heading and table when there are no products', () => {
    fixture.componentRef.setInput('data', {
      accompanyingCommercialProducts: [],
      accompanyingConsumptiveProducts: [],
      otherProduct: '   ',
    });
    fixture.detectChanges();

    expect(productTableHeaders()).toEqual([]);
    expect(fixture.nativeElement.textContent).not.toContain('REQUEST_DEATAILS.PRODUCTS');
  });

  function productTableHeaders(): Element[] {
    const section: HTMLElement = fixture.nativeElement;
    return Array.from(section.querySelectorAll('p-table th')).filter(
      (cell) => cell.textContent?.trim() === 'REQUEST_DEATAILS.PRODUCT_TYPE'
    );
  }

  function productRows(): string[] {
    const section: HTMLElement = fixture.nativeElement;
    return Array.from(section.querySelectorAll('tbody td'), (cell) => cell.textContent!.trim());
  }
});
