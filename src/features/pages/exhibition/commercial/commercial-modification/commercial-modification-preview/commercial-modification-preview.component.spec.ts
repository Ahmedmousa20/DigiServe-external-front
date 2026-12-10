import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommercialModificationPreviewComponent } from './commercial-modification-preview.component';

describe('CommercialModificationPreviewComponent', () => {
  let component: CommercialModificationPreviewComponent;
  let fixture: ComponentFixture<CommercialModificationPreviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommercialModificationPreviewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommercialModificationPreviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
