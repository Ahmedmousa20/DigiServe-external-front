import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LastActionLogComponent } from './last-action-log.component';

describe('LastActionLogComponent', () => {
  let component: LastActionLogComponent;
  let fixture: ComponentFixture<LastActionLogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LastActionLogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LastActionLogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
