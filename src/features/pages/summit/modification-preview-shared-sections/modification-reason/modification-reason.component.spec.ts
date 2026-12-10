import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModificationReasonComponent } from './modification-reason.component';

describe('ModificationReasonComponent', () => {
  let component: ModificationReasonComponent;
  let fixture: ComponentFixture<ModificationReasonComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModificationReasonComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModificationReasonComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
