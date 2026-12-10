// inquiry.store.ts
import { LINKED_ACCOUNT_STATUS_ENUM } from '@core/enums/linked-account-status-enum';
import { formatDateToISO } from '@core/utils/general-helper';
import { Injectable, signal, computed } from '@angular/core';
import { LinkedAccountStatus } from '@core/enums/linked-account-status';

export interface EntityTypeObject {
  id?: string;
  name?: string;
  nameAr?: string;
  link?: string;
}
export interface EmailVerifiedOfCompany {
  emailVerificationCode?: string;
}

@Injectable({ providedIn: 'root' })
export class InquiryStore {
  private _data = signal<any>([]);
  private _dataOfEntityTypeObject = signal<EntityTypeObject>({});
  private _emailVerifiedOfCompany = signal<EmailVerifiedOfCompany>({});

  private _currentStep = signal(1);
  /** Which company names the commercial-register integration did NOT return; the user types them in step 1. */
  private _missingIntegrationNames = signal<{ name: boolean; nameAr: boolean }>({
    name: false,
    nameAr: false,
  });
  private _isEdit = signal<boolean>(false);
  private _editLinkedAccountId = signal<number | null>(null);

  isGovernmental = signal<boolean>(false);
  /** Selected ملكية المنشأة id (OWNER_SHIP_OF_THE_ESTABLISHMENT_ENUM); sent as fkOwnershipId. */
  ownershipId = signal<number | null>(null);


  readonly data = computed(() => this._data());
  readonly dataOfEntityTypeObject = computed(() => this._dataOfEntityTypeObject());
  readonly emailVerifiedOfCompany = computed(() => this._emailVerifiedOfCompany());
  readonly missingIntegrationNames = this._missingIntegrationNames.asReadonly();
  readonly isEdit = this._isEdit.asReadonly();
  readonly editLinkedAccountId = this._editLinkedAccountId.asReadonly();

  readonly currentStep = computed(() => this._currentStep());
 private _verifiedPhone = signal<string | null>(null);


  verifiedPhone = this._verifiedPhone.asReadonly();

  setVerifiedPhone(phone: string) {
    this._verifiedPhone.set(phone);
  }

  /** Marks the flow as editing an existing company account (keyed by linkedAccountId for the PUT). */
  setEdit(linkedAccountId: number) {
    this._isEdit.set(true);
    this._editLinkedAccountId.set(linkedAccountId);
  }

  /** Flags name / nameAr as missing when the integration response has them empty. */
  setMissingIntegrationNames(company: any) {
    const isEmpty = (v: any) => v == null || String(v).trim() === '';
    this._missingIntegrationNames.set({
      name: isEmpty(company?.name),
      nameAr: isEmpty(company?.nameAr),
    });
  }

  // 🔧 actions
  setData(partial: Partial<any>) {
    this._data.update((prev) =>
      Object.assign(Object.create(Object.getPrototypeOf(prev)), prev, partial)
    );
  }
  setDataOfEntityTypeObject(partial: Partial<EntityTypeObject>) {
    this._dataOfEntityTypeObject.update((prev) =>
      Object.assign(Object.create(Object.getPrototypeOf(prev)), prev, partial)
    );
  }
  setEmailVerifiedOfCompany(partial: Partial<EmailVerifiedOfCompany>) {
    this._emailVerifiedOfCompany.update((prev) =>
      Object.assign(Object.create(Object.getPrototypeOf(prev)), prev, partial)
    );
  }

  TypeOfEnterdEstablishmentType = computed(() => ({
    isGovernmental: this.isGovernmental(),
    ownershipId: this.ownershipId(),
  }));

  goToStep(step: number) {
    this._currentStep.set(step);
  }

  nextStep() {
    this._currentStep.update((s) => Math.min(s + 1, 5));
  }

  prevStep() {
    this._currentStep.update((s) => Math.max(s - 1, 1));
  }

  reset() {
    this._data.set([]);
    this._dataOfEntityTypeObject.set({});
    this._emailVerifiedOfCompany.set({});
    sessionStorage.removeItem('verifiedPhoneForEntityRegisteriation');
    this._verifiedPhone.set(null);
    this._currentStep.set(1);
    this._missingIntegrationNames.set({ name: false, nameAr: false });
    this._isEdit.set(false);
    this._editLinkedAccountId.set(null);
    this.isGovernmental.set(false);
    this.ownershipId.set(null);
  }
  get currentPhoneNumber() {
    const verifiedFromSession = this.verifiedPhone();

    if (verifiedFromSession) return verifiedFromSession;

    return this._data()?.linkedAccount?.phoneNumber ?? '';
  }

  // this object send finally in complete register
  readonly mappedData = computed<any>(() => {
    const data = this._data();
    console.log(data);

    const user = data?.user ?? {};
    const crBasicInfo = data?.crBasicInfo ?? {};
    const company = data?.linkedAccount?.company ?? {};
    const linkedAccount = data?.linkedAccount ?? {};
    const rulesAcceptance = data?.rulesAcceptance?.rulesAcceptance ?? false;

    return {
      // SSN: user?.UserName ?? '',
      statusId: LinkedAccountStatus.WAITING_FOR_LINKED,
      entityTypeId: this._dataOfEntityTypeObject()?.id, //
      unionNumber: company?.unionNumber ?? null,
      name: company?.name ?? '',
      nameAr: company?.nameAr ?? '',
      regionName: company?.regionName ?? '',
      phoneNumber: this.currentPhoneNumber,
      street: company?.street ?? '',
      ownerName: company?.ownerName ?? '',
      publicName: company?.publicName ?? '',
      licanceCountryNumber: company?.licanceCountryNumber ?? '',
      buildingNumber: company?.buildingNumber ?? '',
      postNumber: company?.postNumber ?? '',
      annualConfirmationDate: formatDateToISO(
        company?.annualConfirmationDate ? new Date(company.annualConfirmationDate) : null
      ),
      additionalNumber: company?.additionalNumber ?? '',
      websiteUrl: company?.websiteUrl ?? '',
      rulesAcceptance: true,
      emailVerificationCode: this._emailVerifiedOfCompany().emailVerificationCode || '',
    };
  });
}
