import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface InternshipLookupData {
  economicSections: any[];
  groups: any[];
  categories: any[];
  audienceTypes: any[];
  participatingEntities: any[];
  mediaCoverageLevels: any[];
  internshipType: any[];
}

@Injectable({
  providedIn: 'root'
})
export class InternshipLookupDataService {
  private lookupDataSubject = new BehaviorSubject<InternshipLookupData | null>(null);
  public lookupData$ = this.lookupDataSubject.asObservable();

  setLookupData(data: InternshipLookupData): void {
    this.lookupDataSubject.next(data);
  }

  getLookupData(): InternshipLookupData | null {
    return this.lookupDataSubject.value;
  }

  hasLookupData(): boolean {
    const data = this.lookupDataSubject.value;
    return data !== null && Object.keys(data).length > 0;
  }

  clearLookupData(): void {
    this.lookupDataSubject.next(null);
  }
}