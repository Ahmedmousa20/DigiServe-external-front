import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsumptivePreviewDateComponent } from './consumptive-preview-date.component';

describe('ConsumptivePreviewDateComponent', () => {
  let component: ConsumptivePreviewDateComponent;
  let fixture: ComponentFixture<ConsumptivePreviewDateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsumptivePreviewDateComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsumptivePreviewDateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
