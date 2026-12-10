import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenericStatusIconComponent } from './generic-status-icon.component';

describe('GenericStatusIconComponent', () => {
  let component: GenericStatusIconComponent;
  let fixture: ComponentFixture<GenericStatusIconComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenericStatusIconComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GenericStatusIconComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
