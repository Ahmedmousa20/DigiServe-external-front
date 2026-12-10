import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CommercialPreviewAttendanceComponent } from './commercial-preview-attendance.component';

describe('CommercialPreviewAttendanceComponent', () => {
  let component: CommercialPreviewAttendanceComponent;
  let fixture: ComponentFixture<CommercialPreviewAttendanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CommercialPreviewAttendanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CommercialPreviewAttendanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
