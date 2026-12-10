import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MettingModificationPlaceComponent } from './metting-modification-place.component';

describe('MettingModificationPlaceComponent', () => {
  let component: MettingModificationPlaceComponent;
  let fixture: ComponentFixture<MettingModificationPlaceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MettingModificationPlaceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MettingModificationPlaceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
