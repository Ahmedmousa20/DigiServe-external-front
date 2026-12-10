import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { TranslateModule } from '@ngx-translate/core';
import { InformativeModificationService } from '@core/services/features/exhibition/informative-modification.service';
import { InformativeModification } from '@shared/models/features/exhibition/informative-modification/informative-modification';
import { InformativeModificationInterceptor } from '@core/interceptors/model-interceptors/exhibition/informative-modification.interceptor';


@Component({
  selector: 'app-edit-name-modal',
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, InputTextModule, TranslateModule],
  templateUrl: './edit-name-modal.component.html',
  styleUrls: ['./edit-name-modal.component.scss'],
})
export class EditNameModalComponent implements OnInit {
  private readonly data = inject(MAT_DIALOG_DATA);
  private readonly fb = inject(FormBuilder);
  private readonly modificationService = inject(InformativeModificationService);
  private readonly dialogRef = inject(MatDialogRef<EditNameModalComponent>);

  modificationModel!: InformativeModification;
  form!: FormGroup;

  ngOnInit(): void {
    this.modificationModel =
      this.data?.modificationModel || this.data || new InformativeModification();
    this.buildForm();
  }

  private buildForm(): void {
    // Build a simple form that matches the workshop modal fields: nameAr, nameEn, shortName
    this.form = this.fb.group({
      nameAr: [this.modificationModel?.nameAr || '', [Validators.required]],
      nameEn: [this.modificationModel?.nameEn || ''],
      shortName: [this.modificationModel?.serviceNameAr || ''],
    });
  }

  save(): void {
    if (!this.form.valid) {
      this.form.markAllAsTouched();
      return;
    }

    const formValue = this.form.value;

    // Clone existing modification to preserve prototype
    const updated = Object.assign(
      Object.create(Object.getPrototypeOf(this.modificationModel)),
      this.modificationModel
    );
    // Apply changed fields
    updated.nameAr = formValue.nameAr;
    updated.nameEn = formValue.nameEn;

  let informativeInterceptor = new InformativeModificationInterceptor()
  informativeInterceptor.send(updated)
    const payload = {
      informativeModificationModel: updated,
    };

    this.modificationService.update(payload as any).subscribe({
      next: () => this.dialogRef.close(updated),
      error: (err) => console.error('❌ Update failed:', err),
    });
  }

  cancel(): void {
    this.dialogRef.close();
  }

  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
}
