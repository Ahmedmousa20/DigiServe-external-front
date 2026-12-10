import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreviewCivilDefenseComponent } from './preview-civil-defense.component';

describe('PreviewCivilDefenseComponent', () => {
  let component: PreviewCivilDefenseComponent;
  let fixture: ComponentFixture<PreviewCivilDefenseComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PreviewCivilDefenseComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PreviewCivilDefenseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
