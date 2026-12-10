import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { forkJoin, Observable, of } from 'rxjs';
import { ToastService } from './toast.service';
import { GlobalFunctions } from './helper-fileUpload.service';
import { FileUploadConfig } from '@core/constants/file-upload.url';
import { FileUploadModel } from '@shared/models/shared/file-upload.model';
import { EndPoints } from '@core/constants/endpoints';
import { TranslateService } from '@ngx-translate/core';
import { UrlService } from '../url.service';

@Injectable({
  providedIn: 'root',
})
export class GlobalFileUploadService {
  toastr: ToastService = inject(ToastService);
  translate = inject(TranslateService);
  protected urlService = inject(UrlService);

  getUrlSegment() {
    return this.urlService.URLS.BASE_URL;
  }

  constructor(private http: HttpClient) {}

  uploadFile(model: FileUploadModel) {
    const sizeInMB = GlobalFunctions.getStreamFileSizeInMB(model.stream!);
    if (sizeInMB > FileUploadConfig.MAX_FILE_SIZE) {
      this.toastr.show(
        'error',
        this.translate.instant('COMMON.FILE_UPLOAD_NOTE'), // message
        this.translate.instant('COMMON.FILE_UPLOAD_FAILED') // title
      );
      return;
    }
    return this.http.post(this.getUrlSegment() + '/fileupload/Upload', model, {
      withCredentials: true,
    });
  }

  uploadFiles(models: FileUploadModel[]) {
    if (!models?.length) return of(''); // backend returns string

    // validate sizes (per file)
    const tooLarge = models.filter(
      (m) => GlobalFunctions.getStreamFileSizeInMB(m.stream!) > FileUploadConfig.MAX_FILE_SIZE
    );
    if (tooLarge.length) {
      this.toastr.show(
        'error',
        this.translate.instant('COMMON.FILE_UPLOAD_NOTE'), // message
        this.translate.instant('COMMON.FILE_UPLOAD_FAILED') // title
      );
      // either drop the large ones or abort; here we abort:
      return of('');
    }

    const url = this.getUrlSegment() + '/fileupload/UploadMulti';
    // Send ONE JSON array matching List<FileUploadModel>
    return this.http.post<string>(url, models, { withCredentials: true });
  }

  removeFile(objectId?: string): Observable<any> {
    return this.http.get(this.getUrlSegment() + '/fileupload/Remove?AttachmentsId=' + objectId, {
      withCredentials: true,
    });
  }

  downloadFile(objectId: string): Observable<Blob> {
    const options = {
      responseType: 'blob' as const,
      withCredentials: true,
    };

    return this.http.get(
      this.getUrlSegment() + '/fileupload/Download?AttachmentsId=' + objectId,
      options
    );
  }

  showFile(objectId?: string) {
    return this.getUrlSegment() + '/fileupload/Download?AttachmentsId=' + objectId;
  }

  downloadMulti(ids: string[]): Observable<any[]> {
    const url = this.getUrlSegment() + '/fileupload/DownloadMultiple';

    return this.http.post<any[]>(url, ids, {
      withCredentials: true,
    });
  }
}
