import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AccompanyingCommercialDetailsComponent } from './accompanying-consumptive-details.component';

describe('AccompanyingCommercialDetailsComponent', () => {
  let component: AccompanyingCommercialDetailsComponent;
  let fixture: ComponentFixture<AccompanyingCommercialDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AccompanyingCommercialDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AccompanyingCommercialDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
