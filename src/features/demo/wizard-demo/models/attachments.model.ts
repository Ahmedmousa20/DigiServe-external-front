import { Injectable } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable, of, delay } from 'rxjs';
import { ModelStepperCompatible } from '../../../../shared/components/stepper/stepper.types';

export interface AttachmentData {
  documents: File[];
  documentType: string;
  notes: string;
}

@Injectable({
  providedIn: 'root'
})
export class AttachmentsModel implements ModelStepperCompatible {
  private data: Partial<AttachmentData> = {};

  constructor(private fb: FormBuilder) {}

  buildForm(): FormGroup {
    return this.fb.group({
      documents: [this.data.documents || [], [Validators.required]],
      documentType: [this.data.documentType || 'passport', [Validators.required]],
      notes: [this.data.notes || ''],
    });
  }

  save(): Observable<any> {
    // Simulate file upload and save
    console.log('Saving attachments data:', this.data);
    return of({ success: true, uploadedFiles: this.data.documents?.length || 0 }).pipe(delay(2000));
  }

  saveDraft(): Observable<any> {
    // Simulate draft save
    console.log('Saving attachments draft:', this.data);
    return of({ success: true, draft: true }).pipe(delay(500));
  }

  updateData(data: Partial<AttachmentData>): void {
    this.data = { ...this.data, ...data };
  }

  getData(): Partial<AttachmentData> {
    return { ...this.data };
  }
}