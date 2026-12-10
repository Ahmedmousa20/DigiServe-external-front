import { Injectable } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Observable, of, delay } from 'rxjs';
import { ModelStepperCompatible } from '../../../../shared/components/stepper/stepper.types';

export interface ProfileData {
  name: string;
  email: string;
  needDocs: boolean;
  fastTrack: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ProfileModel implements ModelStepperCompatible {
  private data: Partial<ProfileData> = {};

  constructor(private fb: FormBuilder) {}

  buildForm(): FormGroup {
    return this.fb.group({
      name: [this.data.name || '', [Validators.required, Validators.minLength(2)]],
      email: [this.data.email || '', [Validators.required, Validators.email]],
      needDocs: [this.data.needDocs ?? true],
      fastTrack: [this.data.fastTrack ?? false],
    });
  }

  save(): Observable<any> {
    // Simulate API call
    console.log('Saving profile data:', this.data);
    return of({ success: true, id: Date.now() }).pipe(delay(1000));
  }

  saveDraft(): Observable<any> {
    // Simulate draft save
    console.log('Saving profile draft:', this.data);
    return of({ success: true, draft: true }).pipe(delay(500));
  }

  updateData(data: Partial<ProfileData>): void {
    this.data = { ...this.data, ...data };
  }

  getData(): Partial<ProfileData> {
    return { ...this.data };
  }
}