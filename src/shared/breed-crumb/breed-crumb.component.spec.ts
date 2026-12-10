import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BreedCrumbComponent } from './breed-crumb.component';

describe('BreedCrumbComponent', () => {
  let component: BreedCrumbComponent;
  let fixture: ComponentFixture<BreedCrumbComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BreedCrumbComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(BreedCrumbComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
