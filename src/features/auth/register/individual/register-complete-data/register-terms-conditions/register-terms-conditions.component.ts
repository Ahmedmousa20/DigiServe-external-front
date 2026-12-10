import { Component, EventEmitter, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { updateRegisterUser, registerUser } from '@core/state/register.store';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-register-terms-conditions',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslateModule],
  templateUrl: './register-terms-conditions.component.html',
  styleUrl: './register-terms-conditions.component.scss',
})
export class RegisterTermsConditionsComponent {
  @Output() termsAcceptedChange = new EventEmitter<boolean>();

  // initialize from store
  isChecked = registerUser()?.termsAccepted ?? false;

  toggleChecked() {
    this.isChecked = !this.isChecked;
    updateRegisterUser({ termsAccepted: this.isChecked });
    this.termsAcceptedChange.emit(this.isChecked);
  }
}
