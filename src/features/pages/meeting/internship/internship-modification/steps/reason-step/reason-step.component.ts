import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { ValidationMessagesComponent } from "@shared/validation-message/validation-message.component";
import { ActivatedRoute } from '@angular/router';
import { InternshipModificationDetails } from '@shared/models/features/internship/Modification/internshipModification-details';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-reason-step',
  imports: [ReactiveFormsModule, ValidationMessagesComponent, TranslateModule],
  templateUrl: './reason-step.component.html',
  styleUrl: './reason-step.component.scss'
})
export class ReasonStepComponent implements OnInit, FormWizardStepComponent {
  private route = inject(ActivatedRoute);

  isUpdate: boolean = false;
  isDraft: boolean = false;
  InternshipModificationDetails!: InternshipModificationDetails;
  form!: FormGroup;
  stepper!: StepperApi;

  ngOnInit(): void {
    const path = this.route.snapshot.routeConfig?.path ?? '';
    this.isDraft = path.includes('draft');
    this.isUpdate = path.includes('update') || this.isDraft;

    console.log('[ReasonStep] Init:', { isUpdate: this.isUpdate, isDraft: this.isDraft, path });

    if (this.isUpdate || this.isDraft) {
      this.InternshipModificationDetails = this.route.snapshot.data['internshipDetailsAndLookups']?.internshipModificationDetails as InternshipModificationDetails;

      if (this.InternshipModificationDetails) {
        console.log('[ReasonStep] Modification details loaded:', this.InternshipModificationDetails);
        this.patchForm();
      } else {
        console.warn('[ReasonStep] No modification details found in route data');
      }
    }
  }

  patchForm() {
    if (!this.InternshipModificationDetails) {
      console.warn('[ReasonStep] Cannot patch - no modification details');
      return;
    }

    // Try to get values from different possible locations
    // For draft mode, data might be in meetingRequestModificationReasonModel
    // For update mode, data might be directly on the details object
    let editReason: string | null = null;
    let note: string | null = null;

    // Check nested structure first (draft mode typically uses this)
    const reasonModel = (this.InternshipModificationDetails as any).meetingRequestModificationReasonModel
      || (this.InternshipModificationDetails as any).MeetingRequestModificationReasonModel;

    if (reasonModel) {
      editReason = reasonModel.editReason ?? reasonModel.EditReason ?? null;
      note = reasonModel.note ?? reasonModel.Note ?? null;
      console.log('[ReasonStep] Using nested reason model:', { editReason, note });
    }

    // Fallback to direct properties
    if (!editReason) {
      editReason = this.InternshipModificationDetails.editReason ?? null;
    }
    if (!note) {
      note = this.InternshipModificationDetails.note ?? null;
    }

    console.log('[ReasonStep] Final values to patch:', { editReason, note });

    this.form.patchValue({
      editReason: editReason,
      note: note
    });
  }

  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
}
