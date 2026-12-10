import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { LanguageService } from '@/services/shared/language.service';
import { Component, inject, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { AttachmentOneFilePreviewComponent } from '@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component';

@Component({
  selector: 'app-commercial-preview-participants-data',
  imports: [TranslatePipe, AccordionModule, TableModule, AttachmentOneFilePreviewComponent],
  templateUrl: './commercial-preview-participants-data.component.html',
  styleUrl: './commercial-preview-participants-data.component.scss',
})
export class CommercialPreviewParticipantsDataComponent {
  @Input() data: any | null = null;
  targetEntityAr = '';
  targetEntityEn = '';
  languageService = inject(LanguageService);

  ngOnInit() {
    this.setLookupsStrings();
  }

  setLookupsStrings() {
    this.targetEntityAr = (this.data?.commercialTargetEntities ?? [])
      .map((x: any) => x?.targetEntity?.lookupAr)
      .filter(Boolean)
      .join(' + ');

    this.targetEntityEn = (this.data?.commercialTargetEntities ?? [])
      .map((x: any) => x?.targetEntity?.lookupEn)
      .filter(Boolean)
      .join(' + ');
  }

  get targetEntityText(): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? this.targetEntityAr
        : this.targetEntityEn) || '-'
    );
  }
}
