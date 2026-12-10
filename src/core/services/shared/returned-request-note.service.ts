import { Injectable, signal } from '@angular/core';

/**
 * Carries the "returned for completion" note from the pending-account page into the
 * registration steppers. sessionStorage-backed so the note survives the edit-route
 * resolver redirect (e.g. `.../edit/:requestNumber` → `.../step/1`) and page reloads.
 */
@Injectable({ providedIn: 'root' })
export class ReturnedRequestNoteService {
  private static readonly STORAGE_KEY = 'returnedRequestNote';

  private readonly _note = signal<string | null>(this.readFromStorage());
  readonly note = this._note.asReadonly();

  setNote(note: string | null | undefined): void {
    const value = note && note.trim().length ? note : null;
    this._note.set(value);
    if (value) {
      sessionStorage.setItem(ReturnedRequestNoteService.STORAGE_KEY, value);
    } else {
      sessionStorage.removeItem(ReturnedRequestNoteService.STORAGE_KEY);
    }
  }

  clear(): void {
    this.setNote(null);
  }

  private readFromStorage(): string | null {
    return sessionStorage.getItem(ReturnedRequestNoteService.STORAGE_KEY);
  }
}
