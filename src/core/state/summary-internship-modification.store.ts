// informative-wizard.store.ts
import { Injectable, signal, computed } from '@angular/core';
import { AccompanyingCommercial } from '@shared/models/features/summit/accompanying-commercial/accompanying-commercial';

@Injectable({ providedIn: 'root' })
export class SummaryInternshipModificationStore {
  // Place step
  region = signal<any | null>(null);
  city = signal<any | null>(null);
  location = signal<any | null>(null);

  // Date step (Hijri strings)
  issueDate = signal<string | null>(null);
  dueDate = signal<string | null>(null);

  // name
  name = signal<string | null>(null);
  nameAr = signal<string | null>(null);

  // toatal attendence
  totalAttendence = signal<number | null>(null);

  // is date and place changed
  isPlaceChanged = signal<boolean>(false);
  isDateChanged = signal<boolean>(false);

  // AccompanyingCommercial = signal<AccompanyingCommercial | null>(null);


  // x = computed(() => {
  //   return this.AccompanyingCommercial();
  // });

  // Optional: one object to read in summary
  summary = computed(() => ({
    region: this.region(),
    city: this.city(),
    location: this.location(),
    issueDate: this.issueDate(),
    dueDate: this.dueDate(),
    name: this.name(),
    nameAr: this.nameAr(),
    totalAttendence: this.totalAttendence(),
    isPlaceChanged: this.isPlaceChanged(),
    isDateChanged: this.isDateChanged(),
  }));
}
