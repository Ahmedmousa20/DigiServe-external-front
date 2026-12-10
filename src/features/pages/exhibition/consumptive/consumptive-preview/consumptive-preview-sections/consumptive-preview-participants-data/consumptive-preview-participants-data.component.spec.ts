import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsumptivePreviewParticipantsDataComponent } from './consumptive-preview-participants-data.component';

describe('ConsumptivePreviewParticipantsDataComponent', () => {
  let component: ConsumptivePreviewParticipantsDataComponent;
  let fixture: ComponentFixture<ConsumptivePreviewParticipantsDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsumptivePreviewParticipantsDataComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsumptivePreviewParticipantsDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
