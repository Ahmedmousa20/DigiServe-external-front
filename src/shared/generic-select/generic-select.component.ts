import { HttpClient } from '@angular/common/http';
import { Component, EventEmitter, Input, Output, SimpleChanges, inject } from '@angular/core';
import { ControlContainer, FormControl, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select, SelectItem } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { Observable, Subject, Subscription, takeUntil } from 'rxjs';
import { LanguageService } from '@core/services/shared/language.service';

@Component({
  selector: 'app-generic-select',
  standalone: true,
  imports: [Select,

    TableModule,
    FormsModule,
    TranslateModule,
    ReactiveFormsModule
  ],
  templateUrl: './generic-select.component.html',
  styleUrl: './generic-select.component.scss'
})
export class GenericSelectComponent {
  @Input() controlName!: string;
  /**
   * Optional control to bind instead of `controlName` (e.g. a picker that is not part of the form,
   * like the host-venue hall dropdown feeding a halls table). `dependsOn` still reads the parent form.
   */
  @Input() selectControl?: FormControl;
  @Input() apiUrl!: string;
  @Input() label!: string;
  @Input() placeholder!: string;
  @Input() valueProp: string = 'id';
  @Input() labelProp: string = 'name';
  @Input() dependsOn?: string;
  @Input() emptyMessage: string = '';
  @Output() onChange = new EventEmitter<any>();
  // handle response data resive it and access it in ts in parent
  @Output() optionsLoaded = new EventEmitter<any[]>();
  private cache = new Map<any, any[]>();


  parentForm!: FormGroup;
  control!: FormControl;

  constructor(
    private container: ControlContainer,
    private http: HttpClient
  ) { }

  @Input() options: any[] | null = null;
  @Input() fetchOptionsFn?: (param?: any) => Observable<any[]>;
  private destroy$ = new Subject<void>();
  private optionsRequest?: Subscription;
  private languageService = inject(LanguageService);

  // ngOnInit() {
  //   this.parentForm = this.container.control as FormGroup;
  //   this.control = this.parentForm.get(this.controlName) as FormControl;

  //   this.setupDependencyListener();

  //   if (!this.dependsOn) {
  //     // Only load options immediately if NOT dependent on another field
  //     this.loadOptions();
  //   }
  // }
  ngOnInit() {
    this.parentForm = this.container.control as FormGroup;
    this.control = this.selectControl ?? (this.parentForm.get(this.controlName) as FormControl);

    if (!this.control) {
      console.warn(`GenericSelectComponent: control '${this.controlName}' not found in parent form.`);
      return;
    }

    this.setupDependencyListener();
    this.setupLanguageChangeListener();

    // CASE 1: ?? ???? dependency ? ???? ??????
    if (!this.dependsOn) {
      this.loadOptions();
      return;
    }

    // CASE 2: ?? ??? dependency ? ???? ?????? ???????
    const parentCtrl = this.parentForm.get(this.dependsOn);
    const parentValue = parentCtrl?.value;

    if (parentValue) {
      // ???? ??? options ??? ??? ?????? ???????? ?? ??????
      this.loadOptions(parentValue);

      // ???? ?? ????? load ? ??? ?????? ??????? ?? ??????
      setTimeout(() => {
        const oldValue = this.control.value;
        if (oldValue) {
          this.control.setValue(oldValue, { emitEvent: false });
        }
      });
    }
  }


  setupDependencyListener() {
    if (this.dependsOn) {
      this.parentForm
        .get(this.dependsOn)
        ?.valueChanges
        .pipe(takeUntil(this.destroy$))
        .subscribe(val => {
          this.control.reset();
          if (this.fetchOptionsFn) {
            this.options = [];
          }
          this.loadOptions(val);
        });
    }
  }


  ngOnDestroy() {
    this.optionsRequest?.unsubscribe();
    this.destroy$.next();
    this.destroy$.complete();
  }


  //  loadOptions(parentValue?: any) {
  //   if (this.dependsOn && (parentValue === null || parentValue === undefined)) {
  //     this.options = [];
  //     return;
  //   }

  //   if (this.fetchOptionsFn) {
  //     this.fetchOptionsFn(parentValue).subscribe(res => {
  //       this.options = res;
  //       this.optionsLoaded.emit(res);
  //     });
  //     return;
  //   }

  //   let url = this.apiUrl;
  //   if (parentValue) url += `?parentId=${parentValue}`;
  //   // this.http.get<any[]>(url).subscribe(res => this.options = res);
  // }
  loadOptions(parentValue?: any) {
    this.optionsRequest?.unsubscribe();

    if (this.dependsOn && (parentValue === null || parentValue === undefined || parentValue === '')) {
      this.options = [];
      return;
    }
    if (this.cache.has(parentValue)) {
      const cached = this.cache.get(parentValue)!;
      this.options = cached;

      // ? ???? ???? ???? ????
      this.optionsLoaded.emit(cached);

      const oldValue = this.control.value;
      if (oldValue && cached.some(x => x[this.valueProp] == oldValue)) {
        this.control.setValue(oldValue, { emitEvent: false });
      }

      return;
    }

    if (this.fetchOptionsFn) {
      this.optionsRequest = this.fetchOptionsFn(parentValue)
        .subscribe(res => {
          this.options = res;
          this.cache.set(parentValue, res);
          this.optionsLoaded.emit(res);
          const oldValue = this.control.value;
          if (oldValue && res.some(x => x[this.valueProp] == oldValue)) {
            this.control.setValue(oldValue, { emitEvent: false });
          }
        });

      return;
    }

  }


  emitChange(event: any) {
    this.onChange.emit(event.value);
  }

  /**
   * Setup language change listener to reload options when language changes
   */
  setupLanguageChangeListener() {
    this.languageService.languageChanged$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        // Only reload if we have options and a way to reload them
        if (this.options && this.options.length > 0) {
          if (this.dependsOn) {
            // For dependent selects, get the parent value and reload
            const parentCtrl = this.parentForm.get(this.dependsOn);
            const parentValue = parentCtrl?.value;

            if (parentValue) {
              // Clear cache for this parent value to force fresh data
              this.cache.delete(parentValue);
              this.loadOptions(parentValue);
            }
          } else {
            // For independent selects, just reload
            this.cache.clear(); // Clear all cache to get fresh data
            this.loadOptions();
          }
        }
      });
  }

}
