import { Component, Inject, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup } from '@angular/forms';

import { MatDialogRef } from '@angular/material/dialog';

import { ButtonModule } from 'primeng/button';
import { Breadcrumb } from 'primeng/breadcrumb';
import { MenuItem } from 'primeng/api';

import { TranslateModule, TranslateService } from '@ngx-translate/core';

import { BaseStepperHostComponent, ConfigStepperComponent } from '@shared/components/stepper';
import { StepperFooterComponent } from '@shared/components/stepper/stepper-footer.component';
import { StepperApi } from '@shared/components/stepper/stepper.types';

import { InformativeModification } from '@shared/models/features/exhibition/informative-modification/informative-modification';
import { Informative } from '@shared/models/features/exhibition/informative/informative';
import { DeclarationModel } from '@shared/models/features/exhibition/informative-modification/declaration-model';
import { ReasonModificationModel } from '@shared/models/features/exhibition/informative-modification/reason-modification-model';

import { InformativeModificationService } from '@core/services/features/exhibition/informative-modification.service';
import { convertDate, dateToTimeOnlyString, timeOnlyToDate } from '@core/utils/general-helper';

import { createInformativeModificationSteps } from '../informative-modification-steps.config';
import { mapInformativeToModification } from '@shared/models/features/exhibition/mapping/informative-to-modification.mapper';
import { mapModificationResponse } from '@shared/models/features/exhibition/mapping/response-to-modification.mapper';
import { InformativeDateModel } from '@shared/models/features/exhibition/informative-modification/informative-date-model';
import { InformativePlaceModel } from '@shared/models/features/exhibition/informative-modification/informative-place-model';
import { ToastService } from '@core/services/shared/toast.service';
import { InformativeService } from '@core/services/features/exhibition/informative-service';
import { SummaryInformativeModificationStore } from '@core/state/summary-informative-modification.store';
import { RegionService } from '@core/services/lookups/region.service';

@Component({
  selector: 'app-informative-modification-stepper',
  standalone: true,
  imports: [
    CommonModule,
    ButtonModule,
    ConfigStepperComponent,
    StepperFooterComponent,
    Breadcrumb,
    TranslateModule,
  ],
  templateUrl: './informative-modification-stepper.component.html',
  styleUrls: ['./informative-modification-stepper.component.scss'],
  providers: [{ provide: MatDialogRef, useValue: null }, InformativeModification],
})
export class InformativeModificationStepperComponent
  extends BaseStepperHostComponent<InformativeModification>
  implements OnInit
{
  declare form: FormGroup;

  model!: InformativeModification;
  stepper!: StepperApi;

  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;
  regions: any[] = [];
  cities: any[] = [];
  locations: any[] = [];
  informativeModificationData : any

  // DI via inject()
  private readonly informativeModificationService = inject(InformativeModificationService);
  private readonly lookupService = inject(RegionService);

  private readonly activatedRoute = inject(ActivatedRoute);
  private readonly translate = inject(TranslateService);
  private readonly toastr = inject(ToastService);

  declare informativeModel: Informative;

  // Step 1 (edit request)
  mainForm!: FormGroup;

  // Step 2 (reason)
  reasonForm!: FormGroup;

  // Step 3 (declaration)
  declarationForm!: FormGroup;

  steps!: ReturnType<typeof createInformativeModificationSteps>;
  informativeService = inject(InformativeService);
  summaryInformativeModificationStore = inject(SummaryInformativeModificationStore);
  hallsModel?: any[];
  declare informativeId: number;

  constructor(
    private readonly fb: FormBuilder,
    router: Router
  ) {
    super(router);
    this.orientation = 'vertical';
    this.autoSaveKey = 'informative-modification';
  }

  override ngOnInit(): void {
    const ctx = this.activatedRoute.snapshot.data['modificationContext'];
    this.informativeModificationData = ctx;
    console.log(ctx);
    this.summaryInformativeModificationStore.name.set(ctx.informativeDetails.nameEn);
    this.summaryInformativeModificationStore.nameAr.set(ctx.informativeDetails.nameAr);
    this.summaryInformativeModificationStore.totalAttendence.set(ctx.informative.informativeAttendance.localAttendeesNumber + ctx.informative.informativeAttendance.internationalAttendeesNumber);
    this.loadLookup();
    
    /* --------------------------------------------------------
     * 1) Validate Informative
     * -------------------------------------------------------- */
    if (!ctx?.informative) throw new Error('Resolver did not return informative');
    this.informativeModel = ctx.informative;

    this.informativeId = this.informativeModel.id;
    //  informativeModificationId = this.activatedRoute.snapshot.paramMap.get('modificationId');
    const requestNumber = this.activatedRoute.snapshot.paramMap.get('requestNumber');

    this.informativeModel.id = this.informativeId ? this.informativeId : 0;

    /* --------------------------------------------------------
     * 2) Detect Mode (CREATE | EDIT | DRAFT)
     * -------------------------------------------------------- */
    const modification = ctx.modification ?? null;
    const draft = ctx.draft ?? null;
    // Assign only if exists

    const isDraftMode = !!draft;
    const isEditMode = !!modification && !draft;
    const isCreateMode = !isDraftMode && !isEditMode;

    /* --------------------------------------------------------
     * 3) Build Model depending on mode
     * -------------------------------------------------------- */
    if (isDraftMode) {
      // draft = { informativeModificationModel, reasonModificationModel, declarationModel }
      this.model = mapModificationResponse(draft);
      this.model.requestNumber = requestNumber ? requestNumber : '';
    } else if (isEditMode) {
      this.model = mapModificationResponse(modification);
      // this.model.id = informativeModificationId ? +informativeModificationId : 0;
    } else {
      this.model = new InformativeModification();
      mapInformativeToModification(this.informativeModel, this.model);
    }
    this.model.informativeId = this.informativeId;
    /* --------------------------------------------------------
     * 4) Build Forms
     * -------------------------------------------------------- */
    this.mainForm = this.fb.group(this.model.buildForm(this.fb));

    const reasonSource = new ReasonModificationModel();
    if (isEditMode && modification.reasonModificationModel)
      Object.assign(reasonSource, modification.reasonModificationModel);
    if (isDraftMode && draft.reasonModificationModel)
      Object.assign(reasonSource, draft.reasonModificationModel);

    this.reasonForm = this.fb.group(reasonSource.buildForm());

    const declarationSource = new DeclarationModel();
    if (isEditMode && modification.declarationModel)
      Object.assign(declarationSource, modification.declarationModel);
    if (isDraftMode && draft.declarationModel)
      Object.assign(declarationSource, draft.declarationModel);

    this.declarationForm = this.fb.group(declarationSource.buildForm());

    /* --------------------------------------------------------
     * 5) Patch Values (Create | Edit | Draft)
     * -------------------------------------------------------- */
    if (isCreateMode) this.patchCreateModeValues();
    else this.patchEditOrDraftValues(isDraftMode ? draft : modification);

    /* --------------------------------------------------------
     * 6) Build Steps
     * -------------------------------------------------------- */
    this.steps = createInformativeModificationSteps(
      this.fb,
      this.mainForm,
      this.reasonForm,
      this.declarationForm
    );

    /* --------------------------------------------------------
     * 7) Start Stepper
     * -------------------------------------------------------- */
    super.ngOnInit();
  }

  loadLookup(){

   this.lookupService.getSubLookubById( this.informativeModificationData.informative.informativePlace?.fkRegionId).subscribe((res) => {
      this.summaryInformativeModificationStore.city.set(res);
    });
     this.informativeService.getCapabilitiesHeadquarters(this.informativeModificationData.informative.informativePlace?.fkCityId).subscribe((res) => {
      this.summaryInformativeModificationStore.location.set(res);
    });


  }
  override saveFail(error: Error): void {
    // TODO: handle error (toast / dialog / logging)
    // left empty by design
  }

  override afterSave(model: InformativeModification): void {
    const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
    this.alertService.showSuccessMessage(successObject);
    this.router.navigate(['/my-orders']);
  }

  override beforeSave(model: InformativeModification, form: FormGroup): boolean {
    const steps = this.mergeAllStepperValues();
    const place = steps['informativeModificationModel']?.informativePlaceModel;

    const apiPlace = {
      ...place,
      halls: (place?.halls ?? []).map((h: any) => ({
        hallId: h.fKHallId ?? h.id ?? h.hallId,
      })),
    };

    // ✅ IMPORTANT: build a clean base object (no wrapper keys)
    const clean: any = { ...model };
    delete clean.informativeModificationModel;
    delete clean.reasonModificationModel;
    delete clean.declarationModel;

    // ✅ overwrite wrapper fields (without deleting internal service metadata)
    (model as any).informativeModificationModel = {
      ...clean, // ✅ use clean here
      informativeDateModel: steps['informativeModificationModel']?.informativeDateModel,
      informativePlaceModel: apiPlace,
    };

    (model as any).reasonModificationModel = steps['reasonModificationModel'];
    (model as any).declarationModel = steps['declarationModel'];

    return true;
  }

  protected override onSubmitHandler(_data: Record<string, unknown>): void {
    this.save$.next();
  }

  protected override getFinalButtonLabel(): string {
    return this.translate.instant('COMMON.SAVE');
  }

  protected handleFinalStep(): void {
    const declarationModel = this.mergeAllStepperValues()['declarationModel'];
    if (declarationModel) {
      this.save$.next();
    }
  }

  // -----------------------
  // Helpers
  // -----------------------

  private patchCreateModeValues(): void {
    this.patchMainFormFromSource({
      date: this.informativeModel?.informativeDate,
      place: this.informativeModel?.informativePlace,
    });
  }

  private patchEditOrDraftValues(srcWrapper: any): void {
    const src = srcWrapper?.informativeModificationModel;
    if (!src) return;

    this.patchMainFormFromSource({
      date: src.informativeDateModel,
      place: src.informativePlaceModel,
    });
  }
  private mapApiToLookup<T extends { id: any }>(options: T[], apiData: any[], apiKey: string): T[] {
    return options.filter((opt) => apiData?.some((api) => api[apiKey] === opt.id));
  }
  getHalls = (LocationId: number) => {
    return this.informativeService.getHalls(LocationId);
  };

  private patchMainFormFromSource(source: {
    date?: InformativeDateModel;
    place?: InformativePlaceModel;
  }): void {
    if (!this.mainForm) return;

    const d = source.date;
    const p = source.place;
    this.getHalls(Number(p?.fkLocationId)).subscribe((halls) => {
      this.hallsModel = halls;

      const mapped = (p?.halls ?? []).map((api: any) => {
        const hallId = api.fkHallId ?? api.hallId; // API shape
        const opt = halls.find((h: any) => h.id === hallId);

        // ✅ ensure the UI row shape matches your table expectations
        return opt
          ? { ...opt, fKHallId: opt.id } // important
          : { id: hallId, fKHallId: hallId }; // fallback
      });

      this.mainForm.patchValue({ informativePlaceModel: { halls: mapped } }, { emitEvent: true });
    });

    this.mainForm.patchValue({ informativePlaceModel: { halls: p?.halls } });

    // ✅ IMPORTANT: use the real field names that exist in your JSON
    const issueDate = this.toDateOrNull(d?.issueDateGregorian);
    const dueDate = this.toDateOrNull(d?.dueDateGregorian);
    console.log('Patching main form with date:', { d, p });
    this.mainForm.patchValue(
      {
        informativeDateModel: {
          issueDateGregorian: issueDate,
          dueDateGregorian: dueDate,
          timeFrom: timeOnlyToDate(
            d?.timeFrom instanceof Date ? dateToTimeOnlyString(d?.timeFrom) : d?.timeFrom
          ),
          timeTo: timeOnlyToDate(
            d?.timeTo instanceof Date ? dateToTimeOnlyString(d?.timeTo) : d?.timeTo
          ),
          issueDateHijri: issueDate ? convertDate(issueDate, 'g', 'h') : null,
          dueDateHijri: dueDate ? convertDate(dueDate, 'g', 'h') : null,
        },
        informativePlaceModel: {
          // ✅ convert "" -> null and "1" -> 1
          fKRegionId: this.toIntOrNull(p?.fkRegionId),
          fKCityId: this.toIntOrNull(p?.fkCityId),
          neighborhood: p?.neighborhood ?? null,
          street: p?.street ?? null,
          locationDescription: p?.locationDescription ?? null,
          locationLink: p?.locationLink ?? null,
          fKLocationCategoryId: this.toIntOrNull(p?.fkLocationCategoryId),
          fKLocationId: this.toIntOrNull(p?.fkLocationId),
          halls: p?.halls,
        },
      },
      { emitEvent: true }
    );
  }

  private toDateOrNull(v: any): Date | null {
    if (!v) return null;
    if (v instanceof Date) return v;
    if (typeof v === 'string') {
      const d = new Date(v);
      return isNaN(d.getTime()) ? null : d;
    }
    return null;
  }

  private toIntOrNull(v: any): number | null {
    if (v === '' || v === undefined || v === null) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }

  protected override onSaveDraftHandler(): void {
    const main = this.mainForm.getRawValue(); // ✅ always exists
    const reason = this.reasonForm.getRawValue(); // ✅ always exists
    const decl = this.declarationForm.getRawValue();

    main.requestNumber = this.model.requestNumber;
    if (!main || (!main.isDateChanged && !main.isPlaceChanged)) {
      this.toastr.messageService.add({
        severity: 'error',
        summary: 'خطأ',
        detail: 'يجب تعديل التاريخ أو الموقع قبل حفظ المسودة.',
      });
      return;
    }

    // ----------------------------------------------
    // 2) Build MAIN modification model
    // ----------------------------------------------
    const modification = new InformativeModification();

    Object.assign(modification, main, {
      informativeDateModel: Object.assign(new InformativeDateModel(), main.informativeDateModel),
      informativePlaceModel: Object.assign(new InformativePlaceModel(), main.informativePlaceModel),
    });
    const d = modification.informativeDateModel;
    if (d) {
      d.timeFrom = this.toTimeStringOrNull(d.timeFrom) as any;
      d.timeTo = this.toTimeStringOrNull(d.timeTo) as any;
    }

    // ----------------------------------------------
    // 3) Build Final Draft Wrapper (the JSON backend expects!)
    // ----------------------------------------------
    const draftPayload = {
      informativeModificationModel: modification,
      reasonModificationModel: Object.assign(new ReasonModificationModel(), reason),
      declarationModel: Object.assign(new DeclarationModel(), decl),
    };

    // ----------------------------------------------
    // 4) Build API request
    // ----------------------------------------------
    const apiModel = {
      requestNumber: modification.requestNumber ?? '',
      jsonValue: JSON.stringify(draftPayload),
    };

    // ----------------------------------------------
    // 5) Send request
    // ----------------------------------------------
    this.informativeModificationService.saveDraft(apiModel as any).subscribe({
      next: (res: any) => {
        const successObject = { messages: ['COMMON.SAVED_SUCCESSFULLY'] };
        this.alertService.showSuccessMessage(successObject);
        this.router.navigate(['/my-orders']);
      },

      error: (err) => console.error('Save draft failed:', err),
    });
  }

  private toTimeStringOrNull(v: any): string | null {
    if (!v) return null;
    if (v instanceof Date) return dateToTimeOnlyString(v); // "HH:mm:ss"
    if (typeof v === 'string') return v; // already "HH:mm:ss"
    return null;
  }
}
