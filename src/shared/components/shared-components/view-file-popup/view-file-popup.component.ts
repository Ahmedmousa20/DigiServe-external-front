import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { FileUploadService } from '@shared/file-upload/services/file-upload.service';

@Component({
  selector: 'app-view-file-popup',
  templateUrl: './view-file-popup.component.html',
  styleUrls: ['./view-file-popup.component.scss'],
  standalone: true,
  imports: [CommonModule, MatDialogModule, TranslateModule],
})
export class ViewFilePopupComponent implements OnInit {
  data = inject(MAT_DIALOG_DATA);
  matDialogRef = inject(MatDialogRef);
  translate = inject(TranslateService);
  private fileUploadService = inject(FileUploadService);
  ngOnInit() {}

  close() {
    this.matDialogRef.close();
  }

  downloadFile(file: any) {
    this.fileUploadService.downloadBase64File(file.rawData, file.header, file.mimeType);
  }
}
