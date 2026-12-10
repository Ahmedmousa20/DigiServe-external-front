import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExhibitionModificationDecisionAndAgreementComponent } from './exhibition-modification-decision-and-agreement.component';

describe('ExhibitionModificationDecisionAndAgreementComponent', () => {
  let component: ExhibitionModificationDecisionAndAgreementComponent;
  let fixture: ComponentFixture<ExhibitionModificationDecisionAndAgreementComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExhibitionModificationDecisionAndAgreementComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExhibitionModificationDecisionAndAgreementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
