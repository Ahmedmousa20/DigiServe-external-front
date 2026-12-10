import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModificationMainRequestDetailsComponent } from './modification-main-request-details.component';

describe('ModificationMainRequestDetailsComponent', () => {
  let component: ModificationMainRequestDetailsComponent;
  let fixture: ComponentFixture<ModificationMainRequestDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModificationMainRequestDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModificationMainRequestDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
