import { FormControl, FormGroup } from '@angular/forms';
import { CommercialModificationPlaceComponent } from './exhibition/commercial/commercial-modification/steps/commercial-modify-place-details/commercial-modify-place.component';
import { ConsumptiveModificationPlaceComponent } from './exhibition/consumptive/consumptive-modification/steps/consumptive-modify-place-details/consumptive-modify-place.component';
import { InformativeModificationV2PlaceComponent } from './exhibition/informative/informative-modification-v2/steps/informative-modify-place-details/informative-modify-place.component';
import { MeetingModificationPlaceComponent } from './meting/meeting-modifications-shared-steps/meeting-modification-place-step/meeting-modification-place.component';
import { SummitModificationPlaceComponent } from './summit/summit-modifications-shared-steps/summit-modification-place-step/summit-modification-place.component';
import { EventPlaceDetailsComponent } from './exhibition/informative/steps/event-place-details/event-place-details.component';
import { PlaceDataComponent as LegacyLecturePlaceComponent } from './meeting/lecture/lecture_modification/steps/data-place-step/subComponents/place-data/place-data.component';
import { PlaceDataComponent as LegacyMeetingPlaceComponent } from './meeting/gathering/gathering-modification/steps/data-place-step/subComponents/place-data/place-data.component';
import { PlaceDataComponent as LegacyTrainingPlaceComponent } from './meeting/internship/internship-modification/steps/data-place-step/subComponents/place-data/place-data.component';

describe('Edit Request hall selection', () => {
  for (const PlacementComponent of [
    CommercialModificationPlaceComponent,
    ConsumptiveModificationPlaceComponent,
    InformativeModificationV2PlaceComponent,
    MeetingModificationPlaceComponent,
    SummitModificationPlaceComponent,
    EventPlaceDetailsComponent,
    LegacyLecturePlaceComponent,
    LegacyMeetingPlaceComponent,
    LegacyTrainingPlaceComponent,
  ]) {
    it(`${PlacementComponent.name} flags an empty Add until a hall is selected`, () => {
      const savedHalls = [{ id: 12, fKHallId: 12, capacity: 50 }];
      const form = new FormGroup({
        halls: new FormControl([...savedHalls]),
        hallIds: new FormControl([12]),
      });
      const placement = Object.assign(
        Object.create(PlacementComponent.prototype) as Pick<
          CommercialModificationPlaceComponent,
          'onHallSelected' | 'showHallRequired'
        > &
          (
            | Pick<CommercialModificationPlaceComponent, 'addHallsToTable'>
            | Pick<LegacyLecturePlaceComponent, 'addHall'>
          ),
        {
          form,
          parentForm: () => form,
          halls: [{ id: 34, capacity: 25 }],
          hallsListTable: [...savedHalls],
          selectedHall: undefined,
          showHallRequired: false,
        }
      );

      if ('addHallsToTable' in placement) {
        placement.addHallsToTable();
      } else {
        placement.addHall();
      }

      expect(placement.showHallRequired).toBeTrue();
      expect(placement.hallsListTable).toEqual(savedHalls);
      expect(form.value).toEqual({ halls: savedHalls, hallIds: [12] });

      placement.onHallSelected(34);
      expect(placement.showHallRequired).toBeFalse();
    });
  }
});
