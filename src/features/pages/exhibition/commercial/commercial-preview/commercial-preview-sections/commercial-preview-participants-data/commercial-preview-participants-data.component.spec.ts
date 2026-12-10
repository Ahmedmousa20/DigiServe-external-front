import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommercialPreviewParticipantsDataComponent } from './commercial-preview-participants-data.component';

describe('CommercialPreviewParticipantsDataComponent', () => {
  let component: CommercialPreviewParticipantsDataComponent;
  let fixture: ComponentFixture<CommercialPreviewParticipantsDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommercialPreviewParticipantsDataComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommercialPreviewParticipantsDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
