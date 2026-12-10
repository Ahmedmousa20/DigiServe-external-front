import { StepperApi } from './../../../../../shared/components/stepper/stepper.types';
import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormGroup, FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { TermsAndConditionsModalComponent } from '@shared/components/shared-components/terms-and-conditions-modal/terms-and-conditions-modal.component';
import { MatDialog } from '@angular/material/dialog';
import { FormWizardStepComponent } from '@shared/components/stepper';

@Component({
  selector: 'app-speakers-data-forum',
  imports: [
    CommonModule,
    FormsModule,
    SelectModule,
    InputTextModule,
    InputNumberModule,
    DatePickerModule,
    MultiSelectModule,
    TableModule,
    InputNumberModule,
    TabsModule
  ],
  templateUrl: './speakers-data-forum.component.html',
  styleUrl: './speakers-data-forum.component.scss'
})
export class SpeakersDataForumComponent implements OnInit  , FormWizardStepComponent{
 form!: FormGroup;
  stepper!: StepperApi;
  tabValue: string = '0';
  value1: number = 50;
  mediaCoverageOptions = [
    { name: 'تغطية محلية', value: 'local' },
    { name: 'تغطية إقليمية', value: 'regional' },
    { name: 'تغطية دولية', value: 'international' },
    { name: 'تغطية على مواقع التواصل الاجتماعي', value: 'social' },
  ];
  selected!: string;
  selectedMediaCoverage: string[] = []; // للقيم المختارة في multiselect
  attendance: any[] = [];
  isRepeatedEvent: boolean = false;
  internalSpeaker: boolean = false;
  externalSpeaker: boolean = false;

  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  dialog = inject(MatDialog);
  ngOnInit() {
    this.attendance = [{}];
  }

  openTermsAndConditionsModal(): void {
    const dialogRef = this.dialog.open(TermsAndConditionsModalComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }
}
