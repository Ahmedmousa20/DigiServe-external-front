import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommercialPreviewClassificationAndTitleComponent } from './commercial-preview-classification-and-title.component';

describe('CommercialPreviewClassificationAndTitleComponent', () => {
  let component: CommercialPreviewClassificationAndTitleComponent;
  let fixture: ComponentFixture<CommercialPreviewClassificationAndTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommercialPreviewClassificationAndTitleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommercialPreviewClassificationAndTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
