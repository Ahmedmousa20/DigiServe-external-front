import { Injectable } from '@angular/core';
import { Observable, forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { ProfileModel } from '../models/profile.model';
import { AttachmentsModel } from '../models/attachments.model';

@Injectable({
  providedIn: 'root'
})
export class WizardIntegrationService {
  
  constructor(
    private profileModel: ProfileModel,
    private attachmentsModel: AttachmentsModel
  ) {}

  /**
   * Save all wizard data in a single transaction
   */
  saveAllSteps(): Observable<{ success: boolean; results: any[] }> {
    return forkJoin({
      profile: this.profileModel.save(),
      attachments: this.attachmentsModel.save()
    }).pipe(
      map(results => ({
        success: true,
        results: [results.profile, results.attachments]
      })),
      catchError(error => {
        console.error('Failed to save wizard data:', error);
        return of({ success: false, results: [], error });
      })
    );
  }

  /**
   * Save all wizard data as drafts
   */
  saveAllDrafts(): Observable<{ success: boolean; results: any[] }> {
    const drafts = [
      this.profileModel.saveDraft?.() || of(null),
      this.attachmentsModel.saveDraft?.() || of(null)
    ];

    return forkJoin(drafts).pipe(
      map(results => ({
        success: true,
        results: results.filter(r => r !== null)
      })),
      catchError(error => {
        console.error('Failed to save drafts:', error);
        return of({ success: false, results: [], error });
      })
    );
  }

  /**
   * Get consolidated wizard data
   */
  getWizardData() {
    return {
      profile: this.profileModel.getData(),
      attachments: this.attachmentsModel.getData()
    };
  }

  /**
   * Validate all wizard steps
   */
  validateAllSteps(): { isValid: boolean; errors: string[] } {
    const errors: string[] = [];
    const profileData = this.profileModel.getData();
    const attachmentsData = this.attachmentsModel.getData();

    // Basic validation
    if (!profileData.name || !profileData.email) {
      errors.push('Profile information is incomplete');
    }

    if (profileData.needDocs && (!attachmentsData.documents || attachmentsData.documents.length === 0)) {
      errors.push('Required documents are missing');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }
}