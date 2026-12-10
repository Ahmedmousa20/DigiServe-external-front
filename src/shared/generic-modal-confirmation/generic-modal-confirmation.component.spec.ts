import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenericModalConfirmationComponent } from './generic-modal-confirmation.component';

describe('GenericModalConfirmationComponent', () => {
  let component: GenericModalConfirmationComponent;
  let fixture: ComponentFixture<GenericModalConfirmationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenericModalConfirmationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GenericModalConfirmationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
