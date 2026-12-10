import { Injectable, computed, signal } from '@angular/core';
import { WriteGovernmentalModel } from '@shared/models/accounts/governmentals/write-models/write-government-model';
import { GovernmentalRegistrationFactory } from './govermnetal-registration-factory';

@Injectable({ providedIn: 'root' })
export class RegisterGovermnetalStore {
  private _writeGovernmentalModel = signal<WriteGovernmentalModel>(
    GovernmentalRegistrationFactory.initGovernmental()
  );
  private _step = signal<number>(1);
  private _rulesAndTermsAcceptance = signal<boolean>(false);
  private _confirmationStepValid = signal<boolean>(false);
  private _isEdit = signal<boolean>(false);
  private _editLinkedAccountId = signal<number | null>(null);

  step = this._step.asReadonly();
  rulesAndTermsAcceptance = computed<boolean>(() => this._rulesAndTermsAcceptance());
  writeGovernmentalModel = computed<WriteGovernmentalModel>(() => this._writeGovernmentalModel());
  isConfirmationStepValid = computed<boolean>(() => this._confirmationStepValid());
  isEdit = this._isEdit.asReadonly();
  editLinkedAccountId = this._editLinkedAccountId.asReadonly();

  patchGovernmental(model: WriteGovernmentalModel) {
    // A different email invalidates a previous verification (user went back to step 1 and edited it).
    if (this._writeGovernmentalModel().email !== model.email) this._confirmationStepValid.set(false);
    this._writeGovernmentalModel.set(model);
  }

  /** Marks the flow as editing an existing account (keyed by linkedAccountId for the update PUT). */
  setEdit(linkedAccountId: number) {
    this._isEdit.set(true);
    this._editLinkedAccountId.set(linkedAccountId);
  }

  changeEmail(email: string) {
    this._writeGovernmentalModel.update((s) => ({
      ...s,
      email: email,
    }));
  }

  /** The OTP for the entity email succeeded — unlocks "Next" on the confirmation step. */
  markEmailVerified() {
    this._confirmationStepValid.set(true);
  }

  /** The entity email was edited after being verified — "Next" is locked again. */
  resetEmailVerification() {
    this._confirmationStepValid.set(false);
  }

  end() {
    this._rulesAndTermsAcceptance.set(true);
    this._writeGovernmentalModel.update((s) => ({
      ...s,
      rulesAndTermsAcceptance: true,
    }));
  }

  clear() {
    this._step.set(1);
    this._rulesAndTermsAcceptance.set(false);
    this._writeGovernmentalModel.set(GovernmentalRegistrationFactory.initGovernmental());
    this._isEdit.set(false);
    this._editLinkedAccountId.set(null);
    this._confirmationStepValid.set(false);
  }

  goToStep(step: number) {
    this._step.set(step);
  }

  moveToRegistrationDataStep() {
    this.goToStep(1);
  }

  moveToEmailConfirmtionStep() {
    this.goToStep(2);
  }

  moveToAcceptanceStep() {
    this._confirmationStepValid.set(true);
    this.goToStep(3);
  }

  isRegistrationDateStepValid(): boolean {
    const model = this.writeGovernmentalModel();
    return (
      this.isNotEmpty(model.buildingNumber) &&
      this.isNotEmpty(model.city) &&
      this.isNotEmpty(model.destrict) &&
      this.isNotEmpty(model.email) &&
      this.isNotEmpty(model.entityTypeId) &&
      this.isNotEmpty(model.faxCode) &&
      this.isNotEmpty(model.mailbox) &&
      this.isNotEmpty(model.mailboxCode) &&
      this.isNotEmpty(model.name) &&
      this.isNotEmpty(model.organizationCategory) &&
      this.isNotEmpty(model.phone) &&
      this.isNotEmpty(model.shortAddress) &&
      this.isNotEmpty(model.street) &&
      this.isNotEmpty(model.subNumber)
    );
  }

  private isNotEmpty(value: unknown): boolean {
    if (value === null || value === undefined) return false;
    if (typeof value === 'string') return value.trim().length > 0;
    return true;
  }
}
