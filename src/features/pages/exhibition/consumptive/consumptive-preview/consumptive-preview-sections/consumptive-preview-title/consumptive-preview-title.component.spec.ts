import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsumptivePreviewTitleComponent } from './consumptive-preview-title.component';

describe('ConsumptivePreviewTitleComponent', () => {
  let component: ConsumptivePreviewTitleComponent;
  let fixture: ComponentFixture<ConsumptivePreviewTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsumptivePreviewTitleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsumptivePreviewTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
