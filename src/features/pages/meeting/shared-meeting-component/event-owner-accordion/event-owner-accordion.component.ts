import { LanguageService } from '@core/services/shared/language.service';
import { Component, inject, Input, OnChanges, SimpleChanges } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { AttachmentOneFilePreviewComponent } from '@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component';
import { NgIf } from '@angular/common';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { userProfile } from '@shared/models/features/Login/Profile';

@Component({
  selector: 'app-event-owner-accordion',
  standalone: true,
  imports: [ReactiveFormsModule, AttachmentOneFilePreviewComponent, NgIf, TranslateModule],
  templateUrl: './event-owner-accordion.component.html',
  styleUrl: './event-owner-accordion.component.scss',
})
export class EventOwnerAccordionComponent implements OnChanges {
  @Input() ownerData?: any;
  @Input() creationUser!: userProfile | null | undefined;

  langService = inject(LanguageService);
  private readonly fb = inject(FormBuilder);

  workplanForm: FormGroup = this.fb.group({
    attachementUrl: [null as string | null],
  });
  oninit(): void {
    console.log('this.ownerData', this.ownerData);
  }
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['ownerData']) {
      const tokenOrUrl = this.ownerData?.attachmentUrl ?? null;

      this.workplanForm.patchValue({
        attachementUrl: tokenOrUrl,
      });
    }
  }

  getLocalizedArAndEn(item: any, baseProperty: string) {
    return this.langService.getLocalizedArAndEn(item, baseProperty);
  }
  getLocalizedValueArAndName(item: any, baseProperty: string) {
    return this.langService.getLocalizedValueArAndEn(item, baseProperty);
  }

  isEnglish(): boolean {
    return this.langService?.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  }
}
