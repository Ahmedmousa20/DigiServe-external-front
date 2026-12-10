import { Component, ElementRef, inject, Input, OnInit } from '@angular/core';
import {
  FormGroup,
  ɵInternalFormsSharedModule,
  ReactiveFormsModule,
  FormControl,
} from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { LastActionLogComponent } from '@features/pages/RequestActionLogs/last-action-log/last-action-log.component';
import { ActivatedRoute } from '@angular/router';
import { focusFirstInvalidField } from '@core/utils/focus-first-invalid-field';

@Component({
  selector: 'app-edit-reason',
  imports: [
    ɵInternalFormsSharedModule,
    ReactiveFormsModule,
    ValidationMessagesComponent,
    LastActionLogComponent,
  ],
  templateUrl: './summit-modifications-edit-reason-step.component.html',
  styleUrl: './summit-modifications-edit-reason-step.component.scss',
  standalone: true,
})
export class EditReasonComponent implements OnInit, FormWizardStepComponent {
  @Input() requestNumber: string | null = null;
  form!: FormGroup;
  stepper!: StepperApi;
  private activatedRoute = inject(ActivatedRoute);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
    ModificationModel : any 
  isEditModification : boolean = false 
  ngOnInit(): void {
    debugger;
    this.requestNumber =
 this.activatedRoute.snapshot.data['list']?.updateSummitModification?.requestNumber;
this.loadModificationModelFromApi()
    console.log('Request Number:', this.requestNumber);
    console.log(this.form.value);
  }

  //#region  load data to check if this update or creat modification to remove label of notes
  loadModificationModelFromApi() {
    const list = this.activatedRoute.snapshot.data['list'];
    debugger;
    if (list?.summitMainData) {
      this.ModificationModel = list.summitMainData;
      // i make this to Know what i stand edit modification or create modification
      this.isEditModification = false;
    } else {
      this.ModificationModel = list?.updateSummitModification ?? null;
      this.isEditModification = true;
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
