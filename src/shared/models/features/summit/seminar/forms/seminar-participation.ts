import { Validators } from '@angular/forms';
import { notBlank } from '@shared/validators/not-blank.validator';

export class SeminarParticipation {
  declare hasEventSponsors?: boolean;
  declare summitSponsors: any[];
  declare summitTargetEntities?: any[];
  declare otherTargetEntity: string;

  buildForm() {
    const { summitSponsors, summitTargetEntities, hasEventSponsors, otherTargetEntity } = this;
    return {
      hasEventSponsors: [hasEventSponsors ? hasEventSponsors : true, [Validators.required]],
      summitSponsors: [summitSponsors],
      summitTargetEntities: [summitTargetEntities],
      otherTargetEntity: [otherTargetEntity, [Validators.required, notBlank()]],
    };
  }
}
