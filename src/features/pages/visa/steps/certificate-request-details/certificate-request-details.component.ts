import { Component, inject, Input, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { FloatLabelModule } from 'primeng/floatlabel';
import { TranslateModule } from '@ngx-translate/core';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { LanguageService } from '@core/services/shared/language.service';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { ActivatedRoute } from '@angular/router';
import { Textarea, TextareaModule } from 'primeng/textarea';

@Component({
  selector: 'app-edit-request-data',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    SelectModule,
    CommonModule,
    ButtonModule,
    FloatLabelModule,
    TranslateModule,
    InputTextModule,
    InputNumberModule,
    ValidationMessagesComponent,
    Textarea,
    TextareaModule,
  ],
  templateUrl: './certificate-request-details.component.html',
})
export class VisaCertificateRequestDetailsComponent implements OnInit, FormWizardStepComponent {
  @Input() form!: FormGroup;
  @Input() stepper!: StepperApi;
  model: any;
  FinancialFees: number = 0;
  //#region dp
  activatedRoute = inject(ActivatedRoute);
  languageService = inject(LanguageService);
  getLocalizedValue = this.languageService.getPropretyArAndEnDynamic;
  //#endregion
  ngOnInit(): void {
    console.log(this.form.value);
    this.loadModelFromApi();
  }
  //#region load data of base request of service
  loadModelFromApi() {
    const list = this.activatedRoute.snapshot.data['list'];
    if (list?.visa) {
      this.model = list.visa;
    }
  }
  //#endregion
  //#region Hanlde Forms
  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }
  //#endregion
}
