import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TermsAndConditoinSpeakersModalComponent } from './terms-and-conditoin-speakers-modal.component';

describe('TermsAndConditoinSpeakersModalComponent', () => {
  let component: TermsAndConditoinSpeakersModalComponent;
  let fixture: ComponentFixture<TermsAndConditoinSpeakersModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TermsAndConditoinSpeakersModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TermsAndConditoinSpeakersModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
