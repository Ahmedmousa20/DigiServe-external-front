import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModificationLocationComponent } from './modification-location.component';

describe('ModificationLocationComponent', () => {
  let component: ModificationLocationComponent;
  let fixture: ComponentFixture<ModificationLocationComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModificationLocationComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModificationLocationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
