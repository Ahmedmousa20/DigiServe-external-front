import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VisaApplicationValidationOrderComponent } from './visa-application-validation-order.component';

describe('VisaApplicationValidationOrderComponent', () => {
  let component: VisaApplicationValidationOrderComponent;
  let fixture: ComponentFixture<VisaApplicationValidationOrderComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VisaApplicationValidationOrderComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VisaApplicationValidationOrderComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
