import { inject, Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { WriteGovernmentalModel } from '@shared/models/accounts/governmentals/write-models/write-government-model';

@Injectable({ providedIn: 'root' })
export class GovernmentalRegisterHelper {
  router = inject(Router);
  cancelGovernmentalRequest() {
    this.router.navigate(['home-individual']);
  }
}
