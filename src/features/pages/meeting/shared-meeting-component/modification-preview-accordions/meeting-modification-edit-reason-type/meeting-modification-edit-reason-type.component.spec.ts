import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeetingModificationEditReasonTypeComponent } from './meeting-modification-edit-reason-type.component';

describe('MeetingModificationEditReasonTypeComponent', () => {
  let component: MeetingModificationEditReasonTypeComponent;
  let fixture: ComponentFixture<MeetingModificationEditReasonTypeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MeetingModificationEditReasonTypeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MeetingModificationEditReasonTypeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
