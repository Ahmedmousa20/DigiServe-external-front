import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { LanguageService } from '@/services/shared/language.service';
import { Component, inject, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { AttachmentOneFilePreviewComponent } from '@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component';

@Component({
  selector: 'app-forum-data-and-participant',
  imports: [TranslatePipe, AccordionModule, TableModule, AttachmentOneFilePreviewComponent],
  templateUrl: './forum-data-and-participant.component.html',
  styleUrl: './forum-data-and-participant.component.scss',
})
export class ForumDataAndParticipantComponent {
  @Input() data: any | null = null;
  targetEntityAr = '';
  targetEntityEn = '';
  languageService = inject(LanguageService);

  ngOnInit() {
    this.setLookupsStrings();
  }

  setLookupsStrings() {
    this.targetEntityAr = (this.data?.summitTargetEntities ?? [])
      .map((x: any) => x?.targetEntity?.lookupAr)
      .filter(Boolean)
      .join(' + ');

    this.targetEntityEn = (this.data?.summitTargetEntities ?? [])
      .map((x: any) => x?.targetEntity?.lookupEn)
      .filter(Boolean)
      .join(' + ');
  }

  get targetEntityText(): string {
    if(!this.targetEntityAr && !this.targetEntityEn) {
      return this.data?.otherTargetEntity;
    }
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? this.targetEntityAr
        : this.targetEntityEn) || '-'
    );
  }
}
