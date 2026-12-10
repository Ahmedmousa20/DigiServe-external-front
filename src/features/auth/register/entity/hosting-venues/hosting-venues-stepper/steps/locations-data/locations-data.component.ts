import { CommonModule } from '@angular/common';
import { Component, inject, OnInit, ViewChild } from '@angular/core';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { GenericModalAlertComponent } from '@shared/components/shared-components/generic-modal-alert/generic-modal-alert.component';
import { FormWizardStepComponent, StepperApi } from '@shared/components/stepper';
import { FileUploadComponent } from '@shared/file-upload';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-locations-data',
  imports: [
    InputText,
    InputNumber,
    TableModule,
    FileUploadComponent,
    TranslateModule,
    ReactiveFormsModule,
    CommonModule,
  ],
  templateUrl: './locations-data.component.html',
  styleUrl: './locations-data.component.scss',
})
export class LocationsDataComponent implements OnInit, FormWizardStepComponent {
  //#region properties
  form!: FormGroup;
  stepper!: StepperApi;
  halls: any[] = [];
  @ViewChild('hallUploader') hallUploader!: FileUploadComponent;

  //#region  DP
  dialog = inject(MatDialog);
  translate = inject(TranslateService);
  //#endregion

  ngOnInit() {
    this.loadHallsData();
  }
  //#region  HALLS
  addHall() {
    const nameAr = this.form.get('nameAr')?.value?.trim();
    const nameEn = this.form.get('nameEn')?.value?.trim();
    const totalArea = Number(this.form.get('totalArea')?.value);
    const capacity = Number(this.form.get('capacity')?.value);
    const hallPhotoIds = this.form.get('hallPhotoIds')?.value;
    if (!nameAr || !nameEn || totalArea === null || capacity === null || hallPhotoIds.length == 0) {
      return;
    }
    const newHall = {
      nameAr,
      nameEn,
      totalArea,
      capacity,
      hallPhotoIds,
    };

    this.halls.push(newHall);
    this.form.patchValue({
      halls: this.halls,
    });
    this.form.patchValue({
      nameAr: '',
      nameEn: '',
      totalArea: null,
      capacity: null,
      hallPhotoIds: [],
    });
    this.clearHallPhotosDirect();
  }

  deleteHall(index: number) {
    this.halls.splice(index, 1);
    this.form.patchValue({
      halls: this.halls,
    });
    this.clearHallPhotosDirect();
  }

  clearHallPhotosDirect(): void {
    this.hallUploader.clearFiles();
    this.form.get('hallPhotoIds')?.setValue([]);
  }
  loadHallsData() {
    if (this.form.get('halls')?.value) {
      this.halls = this.form.get('halls')?.value;
    }
  }
  //#endregion
  async beforeNext(): Promise<boolean> {
    if (this.halls.length <= 0) {
      this.dialog.open(GenericModalAlertComponent, {
        width: '400px',
        data: {
          title: this.translate.instant('VALIDATION.CANNOT_COMPLETE_REQUEST'),
          message: this.translate.instant('INFORMATIVE.MUST_ADD_HALLS'),
        },
      });
      return false;
    }
    if (this.form.get('halls')?.value.length <= 0) {
      this.form.patchValue({
        halls: this.halls,
      });
    }

    return true;
  }
}
