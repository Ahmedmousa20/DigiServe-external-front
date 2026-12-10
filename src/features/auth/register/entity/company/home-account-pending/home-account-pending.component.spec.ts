import { ComponentFixture, TestBed } from '@angular/core/testing';

import { HomeAccountPendingComponent } from './home-account-pending.component';

describe('HomeAccountPendingComponent', () => {
  let component: HomeAccountPendingComponent;
  let fixture: ComponentFixture<HomeAccountPendingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HomeAccountPendingComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(HomeAccountPendingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
