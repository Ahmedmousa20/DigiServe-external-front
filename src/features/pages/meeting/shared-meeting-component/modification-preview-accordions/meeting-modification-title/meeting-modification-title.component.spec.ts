import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MeetingModificationTitleComponent } from './meeting-modification-title.component';

describe('MeetingModificationTitleComponent', () => {
  let component: MeetingModificationTitleComponent;
  let fixture: ComponentFixture<MeetingModificationTitleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MeetingModificationTitleComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MeetingModificationTitleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
