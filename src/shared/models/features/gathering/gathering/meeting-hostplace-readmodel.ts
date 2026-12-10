import { Hall } from '@/features/pages/meeting/gathering/gathering-modification/steps/data-place-step/subComponents/place-data/place-data.component';
import { Lookup } from '../gathering-details';
import { MeetingHostPlace } from './meeting-hostPlace';
import { SubLookup } from './sub-lookup';
import { CreateOrUpdateCapabilitiesHeadquarter } from './create-or-update-capabilities-headquarter';
import { EnumValue } from '@shared/models/shared/shared-models/process/enum-value';

export class MeetingHostPlaceReadModel extends MeetingHostPlace {
  declare region: Lookup;
  declare city: SubLookup;
  declare locationCategory: EnumValue;
  declare location: CreateOrUpdateCapabilitiesHeadquarter;
  declare requestHalls: Hall[];

  constructor() {
    super();
    this.requestHalls = [];
  }
}
