import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SummitModificationEventNameComponent } from './summit-modification-event-name.component';

describe('SummitModificationEventNameComponent', () => {
  let component: SummitModificationEventNameComponent;
  let fixture: ComponentFixture<SummitModificationEventNameComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SummitModificationEventNameComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SummitModificationEventNameComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
