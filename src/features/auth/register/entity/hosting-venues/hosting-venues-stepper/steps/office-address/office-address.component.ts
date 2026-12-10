import { Component, inject, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { InputText } from 'primeng/inputtext';
import { ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { ValidationMessagesComponent } from '@shared/validation-message/validation-message.component';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { Select } from 'primeng/select';

@Component({
  selector: 'app-office-address',
  imports: [InputText , Select ,ReactiveFormsModule, TranslateModule , ValidationMessagesComponent , CommonModule],
  templateUrl: './office-address.component.html',
  styleUrl: './office-address.component.scss',
})
export class OfficeAddressComponent implements OnInit, FormWizardStepComponent {
  //#region properties
  form!: FormGroup;
  stepper!: StepperApi;

  cityData: LookupTypeModel[] = [];

  //#region dp
  activatedRoute = inject(ActivatedRoute);

  //#endregion

  ngOnInit(): void {
    this.loadCities();
  }

  loadCities(){
    this.cityData = this.activatedRoute.snapshot.data['list'].city;
  }

  getControl<T = any>(name: string): FormControl<T> {
    return this.form.get(name) as FormControl<T>;
  }

}
