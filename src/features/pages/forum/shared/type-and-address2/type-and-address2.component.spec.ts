import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TypeAndAddress2Component } from './type-and-address2.component';

describe('TypeAndAddress2Component', () => {
  let component: TypeAndAddress2Component;
  let fixture: ComponentFixture<TypeAndAddress2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TypeAndAddress2Component]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TypeAndAddress2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
