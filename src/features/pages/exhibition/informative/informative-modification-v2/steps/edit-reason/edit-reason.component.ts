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
  templateUrl: './edit-reason.component.html',
  styleUrl: './edit-reason.component.scss',
  standalone: true,
})
export class EditReasonComponent implements OnInit, FormWizardStepComponent {
  @Input() requestNumber: any | null = null;
  form!: FormGroup;
  stepper!: StepperApi;
  private activatedRoute = inject(ActivatedRoute);
  private host = inject<ElementRef<HTMLElement>>(ElementRef);
  informativeModificationModel: any;
  isEditmodification: boolean = false;
  ngOnInit(): void {
    this.requestNumber =
      this.activatedRoute.snapshot.data['list']?.updateInformativeModification?.requestNumber;
this.loadInformativeModificationFromApi()
    console.log('Request Number:', this.requestNumber);
  }

  //#region handle this edit or create modifiocation
  loadInformativeModificationFromApi() {
    const list = this.activatedRoute.snapshot.data['list'];
    debugger;
    if (list?.informative) {
      this.informativeModificationModel = list.informative;
      // this boolean to know what i stand in crete or edit for modifiaction
      this.isEditmodification = false;
    } else {
      this.informativeModificationModel = list?.updateInformativeModification ?? null;
      this.isEditmodification = true;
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
