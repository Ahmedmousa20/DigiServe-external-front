import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { UrlService } from '../url.service';
import { ToastService } from './toast.service';
import { Router } from '@angular/router';

@Injectable({ providedIn: 'root' })
export class HealthCheckService {
  constructor() {}
  protected http = inject(HttpClient);
  protected urlService = inject(UrlService);
  protected toastService = inject(ToastService);
  protected router = inject(Router);

  getUrlSegment(): string {
    return this.urlService.URLS.healthcheck;
  }
  check() {
    return this.http.get<{ status: boolean }>(`${this.getUrlSegment()}`);
  }
  fail() {
    this.toastService.show('error', 'COMMON.SERVER_ISSUE');
    this.router.navigate(['/login']);
  }
}
