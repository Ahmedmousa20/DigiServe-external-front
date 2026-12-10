import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccompanyingCommercialModificationPreviewComponent } from './accompanying-consumptive-modification-preview.component';

describe('AccompanyingCommercialModificationPreviewComponent', () => {
  let component: AccompanyingCommercialModificationPreviewComponent;
  let fixture: ComponentFixture<AccompanyingCommercialModificationPreviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccompanyingCommercialModificationPreviewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccompanyingCommercialModificationPreviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
