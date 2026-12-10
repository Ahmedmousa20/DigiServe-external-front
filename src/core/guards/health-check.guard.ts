import { Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AlertService } from '@core/services/shared/alert.service';
import { HealthCheckService } from '@core/services/shared/health-check.service';
import { catchError, map, Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class HealthGuard implements CanActivate {
  constructor(
    private healthCheckService: HealthCheckService,
    private router: Router,
    private alertService: AlertService
  ) {}

  canActivate(): Observable<boolean> {
    return this.healthCheckService.check().pipe(
      map((res) => {
        if (res) return true;

        this.fail();
        return false;
      }),
      catchError((error) => {
        this.fail();
        return of(false);
      })
    );
  }

  private fail() {
    this.alertService.showErrorMessage({ messages: ['الخادم به مشكلة، برجاء المحاولة لاحقًا'] });
    this.router.navigate(['/login']);
  }
}
