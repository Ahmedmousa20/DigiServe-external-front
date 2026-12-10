import { Injectable, computed, signal } from '@angular/core';
import { WriteSpeakerModel } from '@shared/models/accounts/speakers/write-models/write-speaker-model';
import { WriteSpeakerEventModel } from '@shared/models/accounts/speakers/write-models/write-speaker-event-model';
import { SpeakerRegistrationFactory } from '../registeration-details/factories/speaker-registration-factory';
import { ENTITIES_ENUM } from '@core/enums/entities-enum';

@Injectable({ providedIn: 'root' })
export class RegisterSpeakerStore {

  private _speaker = signal<WriteSpeakerModel>(SpeakerRegistrationFactory.initSpeaker());
  private _step = signal<number>(1);
  private _rulesAndTermsAcceptance = signal<boolean>(false);
  private _hasOldActivitiesAsSpeaker = signal<boolean>(false);
  private _recentSpeakerEvents = signal<WriteSpeakerEventModel[]>([]);
  private _isEdit = signal<boolean>(false);
  private _editLinkedAccountId = signal<number | null>(null);
  speaker = this._speaker.asReadonly();
  step = this._step.asReadonly();
  recentSpeakerEvents = this._recentSpeakerEvents.asReadonly();
  rulesAndTermsAcceptance = computed<boolean>(() => this._rulesAndTermsAcceptance());
  hasOldActivitiesAsSpeaker = computed<boolean>(() => this._hasOldActivitiesAsSpeaker());
  isEdit = this._isEdit.asReadonly();
  editLinkedAccountId = this._editLinkedAccountId.asReadonly();
  writeSpeakerModel = computed<WriteSpeakerModel>(() => {
    if (this.hasOldActivitiesAsSpeaker()) {
      return ({
        ...this._speaker(),
        speakerEvents: this._recentSpeakerEvents(),
      })
    }
    return ({
      ...this._speaker(),
      speakerEvents: []
    })
  });

  setStep(step: number) {
    this._step.set(step);
  }

  patchSpeaker(partial: Partial<WriteSpeakerModel>) {
    this._speaker.update(s => ({ ...s, ...partial }));
  }

  patchSpeakerEvent(partial: Partial<WriteSpeakerEventModel>) {
    this._recentSpeakerEvents.update(events => [...events, partial as WriteSpeakerEventModel]);
  }

  setRecentSpeakerEvents(events: WriteSpeakerEventModel[]) {
    this._recentSpeakerEvents.set(events ?? []);
  }

  /** Marks the flow as editing an existing account (keyed by linkedAccountId for the update PUT). */
  setEdit(linkedAccountId: number) {
    this._isEdit.set(true);
    this._editLinkedAccountId.set(linkedAccountId);
  }

  reset() {
    this._step.set(1);
  }

  transportToNextStep() {
    this._step.update(s => s + 1);
  }

  transportToPreviousStep() {
    this._step.update(s => s - 1);
  }

  sethasOldActivitiesAsSpeaker(value: boolean) {
    this._hasOldActivitiesAsSpeaker.set(value);
  }

  end() {
    this._rulesAndTermsAcceptance.set(true);
    this._speaker.update(s => ({
      ...s,
      rulesAndTermsAcceptance: true
    }));
  }

  clear() {
    this._rulesAndTermsAcceptance.set(false);
    this._speaker.set(SpeakerRegistrationFactory.initSpeaker())
    this._hasOldActivitiesAsSpeaker.set(false);
    this._rulesAndTermsAcceptance.set(false);
    this._recentSpeakerEvents.update(list => []);
    this._isEdit.set(false);
    this._editLinkedAccountId.set(null);
    this._step.set(1);
  }
}
