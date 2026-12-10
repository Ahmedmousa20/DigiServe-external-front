import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommercialPreviewPlaceComponent } from './commercial-preview-place.component';

describe('CommercialPreviewPlaceComponent', () => {
  let component: CommercialPreviewPlaceComponent;
  let fixture: ComponentFixture<CommercialPreviewPlaceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommercialPreviewPlaceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommercialPreviewPlaceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
