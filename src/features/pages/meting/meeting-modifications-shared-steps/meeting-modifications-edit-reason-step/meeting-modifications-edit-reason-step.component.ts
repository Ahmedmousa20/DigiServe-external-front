import { Component, ElementRef, inject, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { LastActionLogComponent } from '@features/pages/RequestActionLogs/last-action-log/last-action-log.component';
import { ActivatedRoute } from '@angular/router';
import { focusFirstInvalidField } from '@core/utils/focus-first-invalid-field';

@Component({
  selector: 'app-meeting-modifications-edit-reason-step',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TranslateModule,
    ValidationMessagesComponent,
    LastActionLogComponent,
  ],
  templateUrl: './meeting-modifications-edit-reason-step.component.html',
  styleUrl: './meeting-modifications-edit-reason-step.component.scss',
})
export class MeetingModificationsEditReasonStepComponent
  implements OnInit, FormWizardStepComponent
{
  @Input() requestNumber: string | null = null;
  form!: FormGroup;
  stepper!: StepperApi;
  private activatedRoute = inject(ActivatedRoute);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  ModificationModel : any 
  isEditModification : boolean = false 
  ngOnInit(): void {
    this.requestNumber =
      this.activatedRoute.snapshot.data['list']?.updateMeetingModification?.requestNumber;
this.loadModificationModelFromApi()
    console.log('Request Number:', this.requestNumber);
    console.log(this.form.value);
  }
  //#region  load data to check if this update or creat modification to remove label of notes 
    loadModificationModelFromApi() {
    const list = this.activatedRoute.snapshot.data['list'];
    debugger;
    if (list?.meetingMainData) {
      this.ModificationModel = list.meetingMainData;
      // i make this to Know what i stand edit modification or create modification 
      this.isEditModification = false 
    } else {
      this.ModificationModel = list?.updateMeetingModification ?? null;
      this.isEditModification = true 
    }
  } 
  //#endregion
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }

  // Next blocked by an empty reason: tell the user and take them to the field
  onInvalidNext(): void {
    focusFirstInvalidField(this.host.nativeElement);
  }
}
