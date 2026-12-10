import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsumptiveModificationPreviewComponent } from './consumptive-modification-preview.component';

describe('ConsumptiveModificationPreviewComponent', () => {
  let component: ConsumptiveModificationPreviewComponent;
  let fixture: ComponentFixture<ConsumptiveModificationPreviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsumptiveModificationPreviewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsumptiveModificationPreviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
