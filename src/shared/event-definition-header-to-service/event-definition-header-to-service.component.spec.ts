import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EventDefinitionHeaderToServiceComponent } from './event-definition-header-to-service.component';

describe('EventDefinitionHeaderToServiceComponent', () => {
  let component: EventDefinitionHeaderToServiceComponent;
  let fixture: ComponentFixture<EventDefinitionHeaderToServiceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EventDefinitionHeaderToServiceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EventDefinitionHeaderToServiceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
