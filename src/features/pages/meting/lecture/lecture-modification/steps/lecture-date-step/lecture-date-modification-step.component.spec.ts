import { TestBed } from '@angular/core/testing';
import { FormControl, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { LectureModificationDateComponent } from './lecture-date-modification-step.component';

describe('LectureModificationDateComponent', () => {
  let step: LectureModificationDateComponent;
  let endTime: FormControl<Date | null>;
  let openDialog: jasmine.Spy;

  beforeEach(() => {
    openDialog = jasmine.createSpy('open');
    TestBed.configureTestingModule({
      imports: [TranslateModule.forRoot()],
      providers: [
        { provide: ActivatedRoute, useValue: { snapshot: { data: {} } } },
        { provide: MatDialog, useValue: { open: openDialog } },
      ],
    });
    step = TestBed.runInInjectionContext(() => new LectureModificationDateComponent());

    const newDate = new Date();
    newDate.setDate(newDate.getDate() + 7);
    endTime = new FormControl<Date | null>(null);
    step.form = new FormGroup({
      issueDateGregorian: new FormControl(newDate),
      issueAppointment: new FormControl(new Date(2026, 11, 3, 9, 24)),
      dueAppointment: endTime,
    });
  });

  it('blocks Next and shows the appointment order message for an earlier or equal end time', async () => {
    for (const hour of [4, 9]) {
      endTime.setValue(new Date(2027, 3, 22, hour, 24));
      expect(await step.beforeNext()).toBeFalse();
      expect(openDialog).toHaveBeenCalledWith(GenericModalAlertComponent, {
        width: '400px',
        data: {
          title: 'INFORMATIVE.SORRY',
          message: 'COMMON.TIME_TO_MUST_BE_AFTER_FROM',
        },
      });
      openDialog.calls.reset();
    }
  });

  it('allows Next after the end time is corrected', async () => {
    endTime.setValue(new Date(2026, 11, 2, 9, 25));

    expect(await step.beforeNext()).toBeTrue();
    expect(openDialog).not.toHaveBeenCalled();
  });
});
