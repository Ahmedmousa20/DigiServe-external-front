import { WriteSpeakerModel } from '@shared/models/accounts/speakers/write-models/write-speaker-model';
import { inject, Injectable } from "@angular/core";
import { resolveRegisterSpeakerPool } from './register-speaker-pool';
import { ActivatedRoute, Router } from '@angular/router';
import { resolveRegisterSpeakerEventPool } from './register-speaker-event-pool';
import { WriteSpeakerEventModel } from '@shared/models/accounts/speakers/write-models/write-speaker-event-model';

@Injectable({ providedIn: 'root' })
export class RegisterSpeakerHelper {

  router = inject(Router)

  getPreviewSpeakerEventRow(writeSpeakerEventModel: WriteSpeakerEventModel, route: ActivatedRoute) {
    const resolvedSpeakerPool = resolveRegisterSpeakerPool(route);
    const resolvedSpeakerEventPool = resolveRegisterSpeakerEventPool(route);

    return {
      economicSection: resolvedSpeakerEventPool.economicSections.find(s => s.id === writeSpeakerEventModel.fkEconomicSectionId),
      classificationGroup: resolvedSpeakerEventPool.groups.find(s => s.id === writeSpeakerEventModel.fkClassificationGroupId),
      category: resolvedSpeakerEventPool.categories.find(s => s.id === writeSpeakerEventModel.fkCategoryId),
      service: resolvedSpeakerEventPool.services.find(s => s.id === writeSpeakerEventModel.fkServiceId),
      country: resolvedSpeakerPool.cities.find(s => s.id === writeSpeakerEventModel.fkCountryId),
      issueDate: writeSpeakerEventModel.issueDate,
      description: writeSpeakerEventModel.description,
      name: writeSpeakerEventModel.name,
    };
  }


  cancelSpeakerRequest() {
    this.router.navigate(["home-individual"])
  }
}
