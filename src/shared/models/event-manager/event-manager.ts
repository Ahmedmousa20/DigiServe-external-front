import { BaseCrudModel } from '@core/abstracts/base-crud-model';
import { EventManagerInterceptor } from '@core/interceptors/model-interceptors/event-manager/event-manager.interceptor';
import { EventManagerService } from '@core/services/event-manager/event-manager.service';
import { InterceptModel } from 'cast-response';
import { Validators } from '@angular/forms';

const { send, receive } = new EventManagerInterceptor();

@InterceptModel({ send, receive })
export class EventManager extends BaseCrudModel<EventManager, EventManagerService> {
  override $$__service_name__$$: string = 'EventManagerService';

  // Model properties matching backend API
  declare id: number;
  declare fkDocumentTypeId: number;
  declare documentNumber: string;
  declare fullNameAr: string;
  declare fullNameEn: string;
  declare fkGanderId: number;
  declare fkNationalityId: number;
  declare phoneNumber: string;
  declare replacementPhoneNumber: string;
  declare email: string;
  declare fkEducationLevelId: number;
  
  // Alias for backward compatibility
  get nameAr(): string {
    return this.fullNameAr;
  }
  set nameAr(value: string) {
    this.fullNameAr = value;
  }

  constructor() {
    super();
  }

  buildForm() {
    const {
      id,
      fkDocumentTypeId,
      documentNumber,
      fullNameAr,
      fullNameEn,
      fkGanderId,
      fkNationalityId,
      phoneNumber,
      replacementPhoneNumber,
      email,
      fkEducationLevelId,
    } = this;

    return {
      // Backend field names (exact match with JSON) - with BE validation rules
      id: [id || 0],
      fkDocumentTypeId: [fkDocumentTypeId, [Validators.required, Validators.min(1)]],
      documentNumber: [documentNumber, [Validators.required, Validators.maxLength(50)]],
      fullNameAr: [fullNameAr, [Validators.required, Validators.maxLength(100)]],
      fullNameEn: [fullNameEn, [Validators.maxLength(100)]],
      fkGanderId: [fkGanderId, [Validators.required, Validators.min(1)]],
      fkNationalityId: [fkNationalityId, [Validators.required, Validators.min(1)]],
      phoneNumber: [phoneNumber, [Validators.required, Validators.maxLength(20)]],
      replacementPhoneNumber: [replacementPhoneNumber, [Validators.maxLength(20)]],
      email: [email, [Validators.required, Validators.email, Validators.maxLength(100)]],
      fkEducationLevelId: [fkEducationLevelId, [Validators.required, Validators.min(1)]],
    };
  }

  /**
   * Create EventManager from form data
   * Maps UI field names to backend API properties
   */
  static fromFormData(formData: any): EventManager {
    const manager = new EventManager();
    manager.id = formData.id || 0;
    manager.fkDocumentTypeId = formData.proofType || formData.fkDocumentTypeId;
    manager.documentNumber = formData.idNumber || formData.documentNumber;
    manager.fullNameAr = formData.nameAr || formData.fullNameAr;
    manager.fullNameEn = formData.nameEn || formData.fullNameEn || '';
    manager.fkGanderId = formData.gender || formData.fkGanderId;
    manager.fkNationalityId = formData.nationality || formData.fkNationalityId;
    manager.phoneNumber = formData.phoneNumber;
    manager.replacementPhoneNumber = formData.alternatePhone || formData.replacementPhoneNumber || '';
    manager.email = formData.email;
    manager.fkEducationLevelId = formData.educationLevel || formData.fkEducationLevelId;
    return manager;
  }
}
