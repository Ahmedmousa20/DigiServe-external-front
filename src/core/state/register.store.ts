import { userProfile } from '@shared/models/features/Login/Profile';
import { signal } from '@angular/core';

export const registerUser = signal<(userProfile & { termsAccepted?: boolean; phoneVerified?: boolean; emailVerified?: boolean }) | null>(null);

export function setRegisterUser(data: userProfile & { termsAccepted?: boolean; phoneVerified?: boolean; emailVerified?: boolean }) {
  registerUser.set(data);
}

export function updateRegisterUser(partial: Partial<userProfile & { termsAccepted?: boolean; phoneVerified?: boolean; emailVerified?: boolean }>) {
  const current = registerUser();
  if (!current) return;
  Object.assign(current, partial);
  registerUser.set(current);
}

export function clearRegisterUser() {
  registerUser.set(null);
}
