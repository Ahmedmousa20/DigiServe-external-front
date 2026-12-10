import { DIALOG_ENUM } from '@core/enums/dialog-enum';
import { REGISTER_TYPE_ENUM } from '@core/enums/register-type-enum';
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-speaker-register',
  imports: [InputTextModule, CommonModule, FormsModule, ReactiveFormsModule, TranslateModule],
  templateUrl: './speaker-register.component.html',
  styleUrl: './speaker-register.component.scss'
})
export class SpeakerRegisterComponent {
  matDialog = inject(MatDialog);
  router = inject(Router);

  REGISTER_TYPE_ENUM = REGISTER_TYPE_ENUM; // expose enum to template

  selectedType: REGISTER_TYPE_ENUM = REGISTER_TYPE_ENUM.Nafath; // default selection}

  goToNextStep() {
    this.router.navigate(['/register-complete-data/step', 1]);
  }
}
