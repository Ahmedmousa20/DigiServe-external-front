import { EventManager } from '@shared/models/event-manager';
import { userProfile } from '../../Login/Profile';
import { MeetingRequestOwnerData } from './meeting-request-owner-data';

export class MeetingRequestOwnerDataReadModel extends MeetingRequestOwnerData {
  declare creationUser: userProfile;
  declare eventManager: EventManager;
}
