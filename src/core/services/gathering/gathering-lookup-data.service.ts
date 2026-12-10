import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface GatheringLookupData {
  economicSections: any[];
  audienceTypes: any[];
  participatingEntities: any[];
  mediaCoverageLevels: any[];
  groups?: any[]; // Optional - loaded dynamically
  categories?: any[]; // Optional - loaded dynamically
}

@Injectable({
  providedIn: 'root'
})
export class GatheringLookupDataService {
  private lookupDataSubject = new BehaviorSubject<GatheringLookupData | null>(null);
  public lookupData$ = this.lookupDataSubject.asObservable();

  setLookupData(data: GatheringLookupData): void {
    console.log('GatheringLookupDataService: Setting lookup data', data);
    this.lookupDataSubject.next(data);
  }

  getLookupData(): GatheringLookupData | null {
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