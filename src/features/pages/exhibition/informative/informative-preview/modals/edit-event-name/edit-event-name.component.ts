import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { InputText } from 'primeng/inputtext';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-edit-event-name',
  imports: [ReactiveFormsModule, InputText, TranslateModule],
  templateUrl: './edit-event-name.component.html',
  styleUrl: './edit-event-name.component.scss',
})
export class EditEventNameComponent {
  private dialogRef = inject(MatDialogRef<EditEventNameComponent>);
  private data = inject(MAT_DIALOG_DATA) as { arName: string; enName: string };
  private fb = inject(FormBuilder);

  form = this.fb.group({
    arName: [this.data?.arName ?? '', [Validators.required]],
    enName: [this.data?.enName ?? '', [Validators.required]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.dialogRef.close(this.form.value);
  }

  cancel(): void {
    this.dialogRef.close(null);
  }
}
