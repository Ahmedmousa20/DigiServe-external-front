import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LAYOUT_DIRECTION_ENUM } from '@core/enums/layout-direction-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { Directive, ElementRef, inject, OnInit, ViewChild } from '@angular/core';
import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { FormGroup } from '@angular/forms';
import {
  catchError,
  exhaustMap,
  filter,
  finalize,
  forkJoin,
  isObservable,
  map,
  Observable,
  of,
  Subject,
  switchMap,
  tap,
} from 'rxjs';
import { DIALOG_ENUM } from '@core/enums/dialog-enum';
import { MatDialogRef } from '@angular/material/dialog';
import { FileUploadConfig } from '@core/constants/file-upload.url';
import { FileUploadModel } from '@shared/models/shared/file-upload.model';
import { GlobalFileUploadService } from '@core/services/shared/file-upload.service';
import { ToastService } from '@core/services/shared/toast.service';
import { TranslateService } from '@ngx-translate/core';

@Directive()
export abstract class BasePopupComponent<Model extends BaseCrudModel<any, any, any>>
  implements OnInit
{
  abstract model: Model;
  abstract form: FormGroup;
  declare direction: LAYOUT_DIRECTION_ENUM;
  languageService = inject(LanguageService);
  save$: Subject<void> = new Subject();
  dialogRef = inject(MatDialogRef);
  FileName: string | null = null;
  fileName2: string | null = null;
  StoredId: string | null = null;
  globalFileUploadService = inject(GlobalFileUploadService);
  @ViewChild('fileUploader') fileUploader!: ElementRef;
  translate = inject(TranslateService);

  toastr = inject(ToastService);
  resetFileUploader(): void {
    this.fileUploader.nativeElement.value = null;

    // Implement the logic to reset the file uploader here
    // For now, this is a placeholder implementation
  }


  constructor() {
    this.direction =
      this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
        ? LAYOUT_DIRECTION_ENUM.LTR
        : LAYOUT_DIRECTION_ENUM.RTL;
  }

  ngOnInit() {
    this.initPopup();
    this.buildForm();
    this.listenToSave();
  }

  abstract initPopup(): void;

  abstract buildForm(): void;

  abstract saveFail(error: Error): void;

  abstract afterSave(model: Model, dialogRef: MatDialogRef<any, any>): void;

  abstract beforeSave(model: Model, form: FormGroup): Observable<boolean> | boolean;

  abstract prepareModel(model: Model, form: FormGroup): Observable<Model> | Model;

  listenToSave() {
    this.save$
      // call before Save callback
      .pipe(
        switchMap(() => {
          // i put this to show error of input when i enter submit
          this.markFormFieldsAsTouched(this.form);
          const result = this.beforeSave(this.model, this.form);
          return isObservable(result) ? result : of(result);
        })
      )
      // filter the return value from saveBeforeCallback and allow only the true
      .pipe(filter((value) => value))
      .pipe(
        switchMap((_) => {
          const result = this.prepareModel(this.model, this.form);
          return isObservable(result) ? result : of(result);
        })
      )
      .pipe(
        exhaustMap((model: Model) => {
          const save$ = (model as BaseCrudModel<any, any>).save();
          return save$.pipe(
            catchError((error) => {
              this.saveFail(error);
              return of({
                error: error,
                model,
              });
            })
          );
        })
      )
      .pipe(
        filter((value) => {
          return (
            !value.hasOwnProperty('error') || (value.hasOwnProperty('error') && value.error == null)
          );
        })
      )
      .subscribe((model: Model) => {
        this.afterSave(model, this.dialogRef);
        this.dialogRef.close(DIALOG_ENUM.OK);
      });
  }

  close() {
    this.dialogRef.close();
  }

  // UPLOAD IMAGE DIRECT
  // UploadImageBase(event: any, formControlName: string = 'icon', fileNumber: 1 | 2 = 1) {
  //   const file: File = event.target.files?.[0];
  //   if (!file) return;

  //   const reader = new FileReader();

  //   reader.onload = () => {
  //     const base64String = (reader.result as string).split(',')[1]; // remove the `data:*/*;base64,` prefix

  //     const sizeInMB = (base64String.length * (3 / 4)) / (1024 * 1024); // estimate size from base64
  //     if (sizeInMB > FileUploadConfig.MAX_FILE_SIZE) {
  //       // this.toastr.show('error', 'FILE_UPLOAD_NOTE', 'FILE_UPLOAD_FAILED');
  //       return;
  //     }

  //     const model: FileUploadModel = {
  //       name: file.name,
  //       mimeType: file.type,
  //       stream: base64String,
  //     };

  //     const upload$ = this.globalFileUploadService.uploadFile(model);
  //     if (upload$) {
  //       upload$.subscribe({
  //         next: (res: any) => {
  //           if(fileNumber == 1){
  //             this.FileName = file.name;

  //           }else if(fileNumber == 2){
  //             this.fileName2 = file.name;
  //           }
  //           this.StoredId = res.FileID;
  //           this.form.get(formControlName)?.setValue(this.StoredId);

  //           if (this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH) {
  //             this.toastr.show(
  //               'success',
  //               'File Uploaded successfully',
  //               'File Uploaded successfully'
  //             );
  //           } else {
  //             this.toastr.show('success', 'تم رفع الملف بنجاح', 'تم رفع الملف بنجاح');
  //           }
  //         },

  //         error: (err: any) => {
  //           if (this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH) {
  //             this.toastr.show('error', 'File Upload Failed', 'File Upload Failed');
  //           } else {
  //             this.toastr.show('error', 'فشل رفع الملف', 'فشل رفع الملف');
  //           }
  //         },
  //       });
  //     }
  //   };

  //   reader.readAsDataURL(file);
  //   this.resetFileUploader();
  // }
  // --------------------- end ________________________________

  UploadImageBase(
    event: any,
    formControlName: string = 'icon',
    fileNumber: 1 | 2 = 1,
    validateType?: 'image' | 'video' | 'doc' | 'image+pdf'
  ) {
    const file: File = event.target.files?.[0];
    if (!file) return;

    // 1) validate by type if requested
    if (validateType) {
      const allowedTypes: Record<string, string[]> = {
        image: ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp'],
        video: ['video/mp4', 'video/avi', 'video/mkv', 'video/webm'],
        doc: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ],
        'image+pdf': [
          'image/jpeg',
          'image/png',
          'image/jpg',
          'image/gif',
          'image/webp',
          'application/pdf',
        ],
      };

      if (!allowedTypes[validateType].includes(file.type)) {
        const isEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
        // this.toastr.show(
        //   'error',
        //   isEn
        //     ? `Invalid file type. Only ${validateType} allowed`
        //     : `نوع الملف غير مسموح. المسموح ${validateType}`,
        //   isEn ? 'Upload failed' : 'فشل الرفع'
        // );
        this.showUploadFileErrorAlert(validateType);
        this.resetFileUploader();
        return;
      }
    }

    const reader = new FileReader();

    reader.onload = () => {
      const base64String = (reader.result as string).split(',')[1]; // remove the prefix

      // 2) validate by size (from base64)
      const sizeInMB = (base64String.length * (3 / 4)) / (1024 * 1024);
      if (sizeInMB > FileUploadConfig.MAX_FILE_SIZE) {
        const isEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
        this.toastr.show(
          'error',
          isEn ? 'File too large' : 'حجم الملف أكبر من المسموح',
          isEn ? 'Upload failed' : 'فشل الرفع'
        );
        this.resetFileUploader();
        return;
      }

      const model: FileUploadModel = {
        name: file.name,
        mimeType: file.type,
        stream: base64String,
      };

      const upload$ = this.globalFileUploadService.uploadFile(model);
      if (upload$) {
        upload$.subscribe({
          next: (res: any) => {
            if (fileNumber == 1) {
              this.FileName = file.name;
            } else if (fileNumber == 2) {
              this.fileName2 = file.name;
            }
            this.StoredId = res.FileID;
            this.form.get(formControlName)?.setValue(this.StoredId);

            const isEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
            this.toastr.show(
              'success',
              isEn ? 'File Uploaded successfully' : 'تم رفع الملف بنجاح',
              isEn ? 'Upload complete' : 'اكتمل الرفع'
            );
          },
          error: () => {
            const isEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
            this.toastr.show(
              'error',
              isEn ? 'File Upload Failed' : 'فشل رفع الملف',
              isEn ? 'Upload failed' : 'فشل الرفع'
            );
          },
        });
      }
    };

    reader.readAsDataURL(file);
    this.resetFileUploader();
  }

  private showUploadFileErrorAlert(fileType?: 'image' | 'video' | 'doc' | 'image+pdf') {
    if (fileType == 'image+pdf') {
      this.toastr.show(
        'error',
        this.translate.instant('COMMON.DOC_IMAGE_UPLOAD_FORMATES'),
        this.translate.instant('COMMON.FILE_UPLOAD_FAILED')
      );
    } else if (fileType == 'image') {
      this.toastr.show(
        'error',
        this.translate.instant('COMMON.IMAGE_UPLOAD_FORMATES'),
        this.translate.instant('COMMON.FILE_UPLOAD_FAILED')
      );
    } else if (fileType == 'video') {
      this.toastr.show(
        'error',
        this.translate.instant('COMMON.VIDEO_UPLOAD_FORMATES'),
        this.translate.instant('COMMON.FILE_UPLOAD_FAILED')
      );
    } else if (fileType == 'doc') {
      this.toastr.show(
        'error',
        this.translate.instant('COMMON.DOC_UPLOAD_FORMATES'),
        this.translate.instant('COMMON.FILE_UPLOAD_FAILED')
      );
    }
  }

  //  UploadImagesBase(event: Event): Observable<FileUploadModel[]> {
  //   const input = event.target as HTMLInputElement;
  //   const files = Array.from(input.files ?? []);
  //   if (!files.length) return of([]);

  //   // 1) pre-validate by real file size (MB)
  //   const tooLarge = files.filter(f => (f.size / (1024 * 1024)) > FileUploadConfig.MAX_FILE_SIZE);
  //   const validFiles = files.filter(f => !tooLarge.includes(f));

  //   if (!validFiles.length) {

  //     if (tooLarge.length) this.toastr.show('error', 'FILE_UPLOAD_NOTE', 'FILE_UPLOAD_FAILED');
  //     // clear input so same files can be re-selected
  //     input.value = '';
  //     return of([]);
  //   }

  //   // 2) read valid files to base64 (strip data:*;base64,)
  //   const read$ = (file: File) => new Observable<{ file: File; base64: string }>(observer => {
  //     const reader = new FileReader();
  //     reader.onload = () => {
  //       const s = (reader.result as string) || '';
  //       observer.next({ file, base64: s.split(',')[1] ?? '' });
  //       observer.complete();
  //     };
  //     reader.onerror = () => observer.error(reader.error);
  //     reader.readAsDataURL(file);
  //   });

  //   return forkJoin(validFiles.map(read$)).pipe(
  //     // 3) build FileUploadModel[] (no FileID yet)
  //     map(items => items.map(({ file, base64 }) => ({
  //       name: file.name,
  //       mimeType: file.type,
  //       stream: base64
  //     } as FileUploadModel))),
  //     // 4) send ONE POST with array -> UploadMulti(List<FileUploadModel>)
  //     switchMap(models => this.globalFileUploadService.uploadFiles(models) ?? of([])),
  //     // 5) normalize server response and attach FileID back to original models
  //     map((res: any) => {
  //       // server might return string/JSON/array
  //       const arr = this.normalizeUploadResponse(res);
  //       // arr[i] is assumed to correspond to validFiles[i]
  //       return arr
  //         .map((r: any, i: number) => {
  //           const fileId = this.extractFileId(r?.FileID ?? r?.fileId ?? r?.id ?? r);
  //           if (fileId === undefined || fileId === null) return null;

  //           // rebuild FileUploadModel with FileID included
  //           const f = validFiles[i];
  //           return <FileUploadModel>{
  //             name: f.name,
  //             mimeType: f.type,
  //             stream: undefined,   // optional: drop base64 to save memory; keep if you need it
  //             FileID: String(fileId)
  //           };
  //         })
  //         .filter(Boolean) as FileUploadModel[];
  //     }),
  //     tap(result => {
  //       const isEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  //       if (result.length ) {
  //         this.toastr.show(
  //           'success',
  //           isEn ? 'File(s) uploaded successfully' : 'تم رفع الملف/الملفات بنجاح',
  //           isEn ? 'Upload complete' : 'اكتمل الرفع'
  //         );
  //       }
  //       if (tooLarge.length) {

  //         this.toastr.show(
  //           'error',
  //           isEn
  //             ? `${tooLarge.length} file(s) exceeded the size limit`
  //             : `تجاوز ${tooLarge.length} ملف/ملفات الحد الأقصى للحجم`,
  //           isEn ? 'Upload partial' : 'رفع جزئي'
  //         );
  //       }
  //     }),
  //     finalize(() => { input.value = ''; this.resetFileUploader(); })
  //   );
  // }

  UploadImagesBase(
    event: Event,
    validateType?: 'image' | 'video' | 'doc' | 'image+pdf'
  ): Observable<FileUploadModel[]> {
    const input = event.target as HTMLInputElement;
    const files = Array.from(input.files ?? []);
    if (!files.length) return of([]);

    // 1) pre-validate by real file size (MB)
    const tooLarge = files.filter((f) => f.size / (1024 * 1024) > FileUploadConfig.MAX_FILE_SIZE);
    let validFiles = files.filter((f) => !tooLarge.includes(f));

    // 2) validate by type if validateType is provided
    if (validateType) {
      const allowedTypes: Record<string, string[]> = {
        image: ['image/jpeg', 'image/png', 'image/jpg', 'image/gif', 'image/webp'],
        video: ['video/mp4', 'video/avi', 'video/mkv', 'video/webm'],
        doc: [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        ],
        'image+pdf': [
          'image/jpeg',
          'image/png',
          'image/jpg',
          'image/gif',
          'image/webp',
          'application/pdf',
        ],
      };

      validFiles = validFiles.filter((f) => allowedTypes[validateType].includes(f.type));
    }
    if (tooLarge.length) {
      const isEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
      this.toastr.show(
        'error',
        isEn ? 'File too large' : 'حجم الملف أكبر من المسموح',
        isEn ? 'Upload failed' : 'فشل الرفع'
      );
    } else if (!validFiles.length) {
      if (validateType) {
        const isEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
        // this.toastr.show('error', 'FILE_UPLOAD_NOTE', 'FILE_UPLOAD_FAILED');
        //   this.toastr.show(
        //   'error',
        //   isEn
        //     ? `Invalid file type. Only ${validateType} allowed`
        //     : `نوع الملف غير مسموح. المسموح ${validateType}`,
        //   isEn ? 'Upload failed' : 'فشل الرفع'
        // );
        this.showUploadFileErrorAlert(validateType);
      }
      input.value = '';
      return of([]);
    }

    // 3) read valid files to base64
    const read$ = (file: File) =>
      new Observable<{ file: File; base64: string }>((observer) => {
        const reader = new FileReader();
        reader.onload = () => {
          const s = (reader.result as string) || '';
          observer.next({ file, base64: s.split(',')[1] ?? '' });
          observer.complete();
        };
        reader.onerror = () => observer.error(reader.error);
        reader.readAsDataURL(file);
      });

    return forkJoin(validFiles.map(read$)).pipe(
      map((items) =>
        items.map(
          ({ file, base64 }) =>
            <FileUploadModel>{
              name: file.name,
              mimeType: file.type,
              stream: base64,
            }
        )
      ),
      switchMap((models) => this.globalFileUploadService.uploadFiles(models) ?? of([])),
      map((res: any) => {
        const arr = this.normalizeUploadResponse(res);
        return arr
          .map((r: any, i: number) => {
            const fileId = this.extractFileId(r?.FileID ?? r?.fileId ?? r?.id ?? r);
            if (fileId === undefined || fileId === null) return null;
            const f = validFiles[i];
            return <FileUploadModel>{
              name: f.name,
              mimeType: f.type,
              stream: undefined,
              FileID: String(fileId),
            };
          })
          .filter(Boolean) as FileUploadModel[];
      }),
      tap((result) => {
        const isEn = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
        if (result.length) {
          this.toastr.show(
            'success',
            isEn ? 'File(s) uploaded successfully' : 'تم رفع الملف/الملفات بنجاح',
            isEn ? 'Upload complete' : 'اكتمل الرفع'
          );
        }
        if (tooLarge.length) {
          this.toastr.show(
            'error',
            isEn
              ? `${tooLarge.length} file(s) exceeded the size limit`
              : `تجاوز ${tooLarge.length} ملف/ملفات الحد الأقصى للحجم`,
            isEn ? 'Upload partial' : 'رفع جزئي'
          );
        }
      }),
      finalize(() => {
        input.value = '';
        this.resetFileUploader();
      })
    );
  }

  /** Make sure we always work with an array; parse stringified JSON if needed */
  private normalizeUploadResponse(res: any): any[] {
    let payload = res;
    if (typeof payload === 'string') {
      const t = payload.trim();
      if (t.startsWith('{') || t.startsWith('[')) {
        try {
          payload = JSON.parse(t);
        } catch {
          /* keep original */
        }
      }
    }
    return Array.isArray(payload) ? payload : [payload];
  }

  /** Extract a plain FileID from many possible shapes (object, stringified JSON, raw id string) */
  private extractFileId(raw: any): string | null {
    if (raw == null) return null;

    if (typeof raw === 'string') {
      const t = raw.trim();
      if (t.startsWith('{') || t.startsWith('[')) {
        try {
          const j = JSON.parse(t);
          if (j && typeof j === 'object') {
            if ('FileID' in j) return String(j.FileID);
            if ('fileId' in j) return String(j.fileId);
            if ('id' in j) return String(j.id);
          }
        } catch {
          /* ignore */
        }
      }
      return t; // plain id string
    }

    if (typeof raw === 'object') {
      if ('FileID' in raw) return String(raw.FileID);
      if ('fileId' in raw) return String(raw.fileId);
      if ('id' in raw) return String(raw.id);
    }

    try {
      return String(raw);
    } catch {
      return null;
    }
  }

  // this for submit i put to when enter submit show what input show be valid
  // this for submit i put to when enter submit show what input show be valid
  markFormFieldsAsTouched(formGroup: FormGroup) {
    Object.values(formGroup.controls).forEach((control) => {
      control.markAsTouched();
      control.updateValueAndValidity();
    });
  }
  showFile(objectId?: string) {
    return this.globalFileUploadService.showFile(objectId);
  }
}
