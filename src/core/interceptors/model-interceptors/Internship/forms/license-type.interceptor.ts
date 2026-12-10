import { licenseType } from '@shared/models/features/internship/forms/license-type';
import { ModelInterceptorContract } from 'cast-response';

export class licenseTypeInterceptor implements ModelInterceptorContract<licenseType> {
  send(model: any): any {
    return model;
  }

  receive(model: any): licenseType {
    const licType = new licenseType();
    
    // Copy all properties
    Object.assign(licType, model);
    
    // Convert date strings to Date objects
    if (model.issueDateGregorian) {
      // Handle both string and Date objects
      if (typeof model.issueDateGregorian === 'string') {
        licType.issueDateGregorian = new Date(model.issueDateGregorian);
      } else if (model.issueDateGregorian instanceof Date) {
        licType.issueDateGregorian = model.issueDateGregorian;
      }
    }
    
    if (model.dueDateGregorian) {
      // Handle both string and Date objects
      if (typeof model.dueDateGregorian === 'string') {
        licType.dueDateGregorian = new Date(model.dueDateGregorian);
      } else if (model.dueDateGregorian instanceof Date) {
        licType.dueDateGregorian = model.dueDateGregorian;
      }
    }
    
    
    if(model.levelOfMediaCoverageIds){
       licType.levelOfMediaCoverageIds = model.levelOfMediaCoverageIds
    }

    return licType;
  }
}
