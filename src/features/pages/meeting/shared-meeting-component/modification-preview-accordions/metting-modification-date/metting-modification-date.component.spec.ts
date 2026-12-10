import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MettingModificationDateComponent } from './metting-modification-date.component';

describe('MettingModificationDateComponent', () => {
  let component: MettingModificationDateComponent;
  let fixture: ComponentFixture<MettingModificationDateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MettingModificationDateComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MettingModificationDateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
