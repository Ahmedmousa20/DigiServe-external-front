import { EventManager } from '@shared/models/event-manager';
import { ModelInterceptorContract } from 'cast-response';

export class EventManagerInterceptor implements ModelInterceptorContract<EventManager> {
  /**
   * Transform model before sending to backend
   * Maps internal model properties to backend API format
   */
  send(model: EventManager): any {
    // Convert model to API payload format
    return {
      id: model.id || 0,
      fkDocumentTypeId: model.fkDocumentTypeId,
      documentNumber: model.documentNumber,
      fullNameAr: model.fullNameAr,
      fullNameEn: model.fullNameEn || '',
      fkGanderId: model.fkGanderId,
      fkNationalityId: model.fkNationalityId,
      phoneNumber: model.phoneNumber,
      replacementPhoneNumber: model.replacementPhoneNumber || '',
      email: model.email,
      fkEducationLevelId: model.fkEducationLevelId,
    };
  }

  /**
   * Transform data received from backend to model
   * Maps backend API response to internal model properties
   */
  receive(data: any): EventManager {
    const manager = new EventManager();
    
    // Map API response to model properties
    manager.id = data.id;
    manager.fkDocumentTypeId = data.fkDocumentTypeId;
    manager.documentNumber = data.documentNumber;
    manager.fullNameAr = data.fullNameAr;
    manager.fullNameEn = data.fullNameEn || '';
    manager.fkGanderId = data.fkGanderId;
    manager.fkNationalityId = data.fkNationalityId;
    manager.phoneNumber = data.phoneNumber;
    manager.replacementPhoneNumber = data.replacementPhoneNumber || '';
    manager.email = data.email;
    manager.fkEducationLevelId = data.fkEducationLevelId;

    return manager;
  }
}
