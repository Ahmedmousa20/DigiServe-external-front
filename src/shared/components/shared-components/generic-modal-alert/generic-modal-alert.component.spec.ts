import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenericModalAlertComponent } from './generic-modal-alert.component';

describe('GenericModalAlertComponent', () => {
  let component: GenericModalAlertComponent;
  let fixture: ComponentFixture<GenericModalAlertComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenericModalAlertComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GenericModalAlertComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
