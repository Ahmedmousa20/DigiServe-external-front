import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SeminarDetailsComponent } from './seminar-details.component';

describe('SeminarDetailsComponent', () => {
  let component: SeminarDetailsComponent;
  let fixture: ComponentFixture<SeminarDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SeminarDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SeminarDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
