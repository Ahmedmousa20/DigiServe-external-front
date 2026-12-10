import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccompanyingConsumptiveDecisionTitleComponent } from './accompanying-consumptive-decision-title.component';

describe('AccompanyingDecisionTitleComponent', () => {
  let component: AccompanyingConsumptiveDecisionTitleComponent;
  let fixture: ComponentFixture<AccompanyingConsumptiveDecisionTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccompanyingConsumptiveDecisionTitleComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AccompanyingConsumptiveDecisionTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
