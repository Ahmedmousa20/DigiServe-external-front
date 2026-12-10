import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InformativeModificationV2PreviewComponent } from './informative-modification-v2-preview.component';

describe('InformativeModificationV2PreviewComponent', () => {
  let component: InformativeModificationV2PreviewComponent;
  let fixture: ComponentFixture<InformativeModificationV2PreviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InformativeModificationV2PreviewComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InformativeModificationV2PreviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
