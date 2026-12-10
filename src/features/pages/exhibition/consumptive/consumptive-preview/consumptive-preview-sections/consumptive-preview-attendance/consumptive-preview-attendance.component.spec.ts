import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsumptivePreviewAttendanceComponent } from './consumptive-preview-attendance.component';

describe('ConsumptivePreviewAttendanceComponent', () => {
  let component: ConsumptivePreviewAttendanceComponent;
  let fixture: ComponentFixture<ConsumptivePreviewAttendanceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsumptivePreviewAttendanceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsumptivePreviewAttendanceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
