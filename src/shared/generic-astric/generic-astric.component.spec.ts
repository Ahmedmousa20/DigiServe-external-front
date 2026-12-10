import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GenericAstricComponent } from './generic-astric.component';

describe('GenericAstricComponent', () => {
  let component: GenericAstricComponent;
  let fixture: ComponentFixture<GenericAstricComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GenericAstricComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(GenericAstricComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
