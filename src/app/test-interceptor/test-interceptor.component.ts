import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { MultiSelectModule } from 'primeng/multiselect';
import { SelectModule } from 'primeng/select';

@Component({
  selector: 'app-test-interceptor',
  imports: [ReactiveFormsModule, MultiSelectModule, SelectModule, CommonModule, FormsModule],
  templateUrl: './test-interceptor.component.html',
  styleUrl: './test-interceptor.component.scss',
})
export class TestInterceptorComponent {
  private fb = inject(FormBuilder);
  private service = inject(InformativeService);

  model: Informative = new Informative();
  form!: FormGroup;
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

  ngOnInit(): void {
    this.attendance = [{}];
    this.form = this.fb.group(this.model.buildForm());
  }
  saveInformative(): void {
    this.model = Object.assign(this.model, { ...this.form.value });

    this.service.create(this.model).subscribe((res: any) => {

    });
  }
}
