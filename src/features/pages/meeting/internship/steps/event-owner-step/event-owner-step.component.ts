import { Component, OnInit, AfterViewInit, inject } from '@angular/core';
import { FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { TranslateModule } from '@ngx-translate/core';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper/stepper.types';
import { FileUploadComponent } from '@shared/file-upload/file-upload.component';
import { EventManagerComponent } from '@shared/components/managers/event-manager/event-manager.component';
import { RequestActionLogsComponent } from "@features/pages/RequestActionLogs/request-action-logs/request-action-logs.component";
import { ActivatedRoute } from '@angular/router';
@Component({
  selector: 'app-event-owner-step',
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    InputTextModule,
    SelectModule,
    TranslateModule,
    FileUploadComponent,
    EventManagerComponent,
    RequestActionLogsComponent
],
  templateUrl: './event-owner-step.component.html',
  styleUrl: './event-owner-step.component.scss',
})
export class EventOwnerStepComponent
  implements FormWizardStepComponent, OnInit, AfterViewInit {
  form!: FormGroup;
  stepper!: StepperApi;
  isPendingCompletionOfRequirements: boolean = false;
  private route = inject(ActivatedRoute);
  ngOnInit(): void {
    // form is assumed to be injected from stepper host
    this.setupValueChangeListeners()
  }
  
  ngAfterViewInit(): void {
    // setTimeout(() => this.setupValueChangeListeners());
    const path = this.route.snapshot?.routeConfig?.path ?? '';
    this.isPendingCompletionOfRequirements = path.includes('edit');
  }

  // ------------------------------------------------------
  // Value change wiring
  // ------------------------------------------------------

  private setupValueChangeListeners(): void {
    if (!this.form) return;

    this.form
      .get('isGovernmentAgency')
      ?.valueChanges.subscribe(value =>
        this.handleIsGovernmentAgencyChange(value)
      );

    this.form
      .get('insideTheKingdom')
      ?.valueChanges.subscribe(value =>
        this.handleInsideTheKingdomChange(value)
      );

    // Apply initial state (edit / reload scenario)
    this.handleIsGovernmentAgencyChange(
      this.form.get('isGovernmentAgency')?.value
    );
    this.handleInsideTheKingdomChange(
      this.form.get('insideTheKingdom')?.value
    );
  }

  private disableControls(fields: string[]): void {
    fields.forEach(field => {
      const ctrl = this.form.get(field);
      ctrl?.clearValidators();
      ctrl?.setValue(null, { emitEvent: false });
      ctrl?.disable({ emitEvent: false });
      ctrl?.markAsUntouched(); // ✅ ADD THIS
      ctrl?.markAsPristine();  // ✅ ADD THIS
      ctrl?.updateValueAndValidity({ emitEvent: false });
    });
  }

  private enableControls(fields: string[]): void {
    fields.forEach(field => {
      const ctrl = this.form.get(field);
      ctrl?.enable({ emitEvent: false });
      ctrl?.updateValueAndValidity({ emitEvent: false });
    });
  }

  // ------------------------------------------------------
  // isGovernmentAgency logic
  // ------------------------------------------------------

  // ------------------------------------------------------
  // isGovernmentAgency logic
  // ------------------------------------------------------

  private handleIsGovernmentAgencyChange(
    isGovernmentAgency: boolean | null
  ): void {
    const insideCtrl = this.form.get('insideTheKingdom');
    const attachmentCtrl = this.form.get('attachmentUrl');

    // Fields dependent on insideTheKingdom (NOT including attachmentUrl anymore)
    const descendantFields = [
      'unifiedNumber',
      'ownerName',
      'commercialActivityName',
      'officialAssigneeName',
      'email',
      'phoneNumber',
    ];

    if (isGovernmentAgency === true) {
      // YES: Enable insideTheKingdom
      insideCtrl?.enable({ emitEvent: false });
      insideCtrl?.setValidators([Validators.required]);
      insideCtrl?.updateValueAndValidity({ emitEvent: false });

      // Note: attachmentUrl is now handled by handleInsideTheKingdomChange
      // It will only be enabled when insideTheKingdom is selected (not null)

      // Note: We do NOT touch other descendantFields here. 
      // Their state is managed by handleInsideTheKingdomChange, 
      // which will be triggered by insideTheKingdom's value (or manually on init).
    } else {
      // NO: Disable/Clear insideTheKingdom, attachmentUrl, AND all descendants
      this.clearAndDisableControl('insideTheKingdom');
      this.clearAndDisableControl('attachmentUrl');
      descendantFields.forEach(f => this.clearAndDisableControl(f));
    }

    // CRITICAL: Force the parent form to recalculate its validity
    // after all child control changes. This ensures disabled controls
    // are properly excluded from the form's overall validity.
    this.form.updateValueAndValidity();
  }

  // ------------------------------------------------------
  // insideTheKingdom logic
  // ------------------------------------------------------

  private handleInsideTheKingdomChange(
    insideKingdom: boolean | null
  ): void {
    // 1. Guard: If parent (isGovernmentAgency) is NOT True, ignore validation/enablement logic. 
    //    The parent handler takes care of disabling us.
    //    However, during initialization, we might run before the parent handler... 
    //    Actually manual init calls parent first. So we are safe.
    if (this.form.get('isGovernmentAgency')?.value !== true) {
      return;
    }

    // unifiedNumber is the only "inside" field now (attachmentUrl is handled by parent)
    const insideFields = ['unifiedNumber'];
    const outsideFields = [
      'ownerName',
      'commercialActivityName',
      'officialAssigneeName',
      'email',
      'phoneNumber',
    ];

    if (insideKingdom === true) {
      // CASE: INSIDE Kingdom

      // 1. Enable Inside fields (Non-destructive to values)
      const unified = this.form.get('unifiedNumber');
      unified?.enable({ emitEvent: false });
      unified?.setValidators([Validators.maxLength(10)]);
      unified?.updateValueAndValidity({ emitEvent: false });

      // 2. Enable and require attachmentUrl
      this.enableAttachment();

      // 3. Disable/Clear Outside fields
      outsideFields.forEach(f => this.clearAndDisableControl(f));

    } else if (insideKingdom === false) {
      // CASE: OUTSIDE Kingdom

      // 1. Enable Outside fields (Non-destructive)
      outsideFields.forEach(f => {
        const c = this.form.get(f);
        c?.enable({ emitEvent: false });
        c?.setValidators([Validators.required, Validators.maxLength(50)]);
        c?.updateValueAndValidity({ emitEvent: false });
      });

      // Special validators for email
      const emailCtrl = this.form.get('email');
      emailCtrl?.setValidators([
        Validators.required,
        Validators.email,
        Validators.maxLength(50),
      ]);
      emailCtrl?.updateValueAndValidity({ emitEvent: false });

      // 2. Enable and require attachmentUrl
      this.enableAttachment();

      // 3. Disable/Clear Inside fields
      insideFields.forEach(f => this.clearAndDisableControl(f));

    } else {
      // CASE: NULL (e.g. user selected 'Yes' for Gov, but hasn't picked location yet)
      // Disable BOTH groups AND attachmentUrl until selection is made
      [...insideFields, ...outsideFields].forEach(f => this.clearAndDisableControl(f));
      this.clearAndDisableControl('attachmentUrl');
    }

    // CRITICAL: Force the parent form to recalculate its validity
    this.form.updateValueAndValidity();
  }

  private clearAndDisableControl(fieldName: string): void {
    const ctrl = this.form.get(fieldName);
    ctrl?.clearValidators();
    ctrl?.setValue(null, { emitEvent: false });
    ctrl?.disable({ emitEvent: false });
    ctrl?.markAsUntouched();
    ctrl?.markAsPristine();
    ctrl?.updateValueAndValidity({ emitEvent: false });
  }

  private enableAttachment(): void {
    const attachment = this.form.get('attachmentUrl');
    attachment?.enable({ emitEvent: false });
    attachment?.setValidators([
      Validators.required,
      Validators.maxLength(400),
    ]);
    attachment?.updateValueAndValidity({ emitEvent: false });
  }


  private applyOutsideValidators(): void {
    // Owner Name
    const ownerName = this.form.get('ownerName');
    ownerName?.setValidators([Validators.required, Validators.maxLength(50)]);
    ownerName?.updateValueAndValidity({ emitEvent: false });

    // Commercial Activity
    const commercialActivityName = this.form.get('commercialActivityName');
    commercialActivityName?.setValidators([Validators.required, Validators.maxLength(50)]);
    commercialActivityName?.updateValueAndValidity({ emitEvent: false });

    // Official Assignee
    const officialAssigneeName = this.form.get('officialAssigneeName');
    officialAssigneeName?.setValidators([Validators.required, Validators.maxLength(50)]);
    officialAssigneeName?.updateValueAndValidity({ emitEvent: false });

    // Email
    const email = this.form.get('email');
    email?.setValidators([
      Validators.required,
      Validators.maxLength(50),
      Validators.email
    ]);
    email?.updateValueAndValidity({ emitEvent: false });

    // Phone
    const phoneNumber = this.form.get('phoneNumber');
    phoneNumber?.setValidators([Validators.required, Validators.maxLength(50)]);
    phoneNumber?.updateValueAndValidity({ emitEvent: false });
  }

  // ------------------------------------------------------
  // Unified Number Input Restriction
  // ------------------------------------------------------

  onUnifiedNumberInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    const numeric = input.value.replace(/[^0-9]/g, '').slice(0, 10);

    if (input.value !== numeric) {
      this.form.get('unifiedNumber')?.setValue(numeric);
    }
  }
}
