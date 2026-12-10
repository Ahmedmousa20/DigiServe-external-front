import { Component, inject } from '@angular/core';
import { LAYOUT_DIRECTION_ENUM } from '@core/enums/layout-direction-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { CommonModule } from '@angular/common';
import { LookupTypeModel } from '@features/lookups/base-lookup-model';
import { Service } from '@shared/models/features/Master/Service/service';
import { Category } from '@shared/models/features/category/category';
import { Group } from '@shared/models/features/group/group';
import { EconomicSection } from '@shared/models/features/economic-section/economic-section';
import { RegisterSpeakerHelper } from '../../speaker-register-stepper/registeration-details/helpers/register-speaker-helper';
import { WriteSpeakerEventModel } from '@shared/models/accounts/speakers/write-models/write-speaker-event-model';
import { ActivatedRoute } from '@angular/router';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
@Component({
  selector: 'app-event-details-modal',
  imports: [CommonModule],
  templateUrl: './event-details-modal.component.html',
  styleUrl: './event-details-modal.component.scss'
})
export class EventDetailsModalComponent {
  declare direction: LAYOUT_DIRECTION_ENUM;
  languageService = inject(LanguageService);
  dialogRef = inject(DialogRef);
  registerSpeakerHelper = inject(RegisterSpeakerHelper);
  data = inject(DIALOG_DATA);

  economicSection!: EconomicSection;
  classificationGroup!: Group;
  category!: Category;
  service!: Service;
  country!: LookupTypeModel;
  issueDate!: string;
  description!: string;
  name!: string;

  ngOnInit() {
    this.direction =
      this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ENGLISH
        ? LAYOUT_DIRECTION_ENUM.LTR
        : LAYOUT_DIRECTION_ENUM.RTL;

    const previewSpeakerEventRow = this.registerSpeakerHelper.getPreviewSpeakerEventRow(this.data.writeSpeakerEventModel as WriteSpeakerEventModel, this.data.route as ActivatedRoute);
    this.economicSection = previewSpeakerEventRow.economicSection as EconomicSection;
    this.classificationGroup = previewSpeakerEventRow.classificationGroup as Group;
    this.category = previewSpeakerEventRow.category as Category;
    this.service = previewSpeakerEventRow.service as Service;
    this.country = previewSpeakerEventRow.country as LookupTypeModel;
    this.issueDate = previewSpeakerEventRow.issueDate as string;
    this.description = previewSpeakerEventRow.description as string;
    this.name = previewSpeakerEventRow.name as string;
  }
  close() {
    this.dialogRef.close();
  }


  getEconomicSectionName() {
    return this.economicSection ? this.localize(this.economicSection, 'name') : '-';
  }

  getGroupName() {
    return this.classificationGroup ? this.localize(this.classificationGroup, 'name') : '-';
  }

  getCategoryName() {
    return this.category ? this.localize(this.category, 'name') : '-';
  }

  getServiceName() {
    return this.service ? this.localize(this.service, 'name') : '-';
  }

  getCountryName() {
    return this.country ? this.localize(this.country, 'lookup') : '-';
  }




  // #region localization
  localize(item: any, field: string): string {
    return this.languageService.getLocalizedValueDynamic(item, field);
  }

  isArabic() {
    return this.languageService.localStorageService.get(LOCALSTORAGE_ENUM.LANGUAGE) === 'ar';
  }
  translate(ar: string, en: string): string {
    return this.isArabic() ? ar : en;
  }


}


/*

     economicSection: resolvedSpeakerEventPool.economicSections.find(s => s.id === writeSpeakerEventModel.fkEconomicSectionId),
      classificationGroup: resolvedSpeakerEventPool.groups.find(s => s.id === writeSpeakerEventModel.fkClassificationGroupId),
      category: resolvedSpeakerEventPool.categories.find(s => s.id === writeSpeakerEventModel.fkCategoryId),
      service: resolvedSpeakerEventPool.services.find(s => s.id === writeSpeakerEventModel.fkServiceId),
      country: resolvedSpeakerPool.cities.find(s => s.id === writeSpeakerEventModel.fkCountryId),
      issueDate: writeSpeakerEventModel.issueDate,
      description: writeSpeakerEventModel.description,
      name: writeSpeakerEventModel.name,
*/
