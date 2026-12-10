import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeetingModificationTermsApprovalComponent } from './meeting-modification-terms-approval.component';

describe('MeetingModificationTermsApprovalComponent', () => {
  let component: MeetingModificationTermsApprovalComponent;
  let fixture: ComponentFixture<MeetingModificationTermsApprovalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MeetingModificationTermsApprovalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MeetingModificationTermsApprovalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
