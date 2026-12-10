import { Injectable } from '@angular/core';
import { CanActivate } from '@angular/router';
import { ActivatedRouteSnapshot } from '@angular/router';
import { LazyTranslateService } from '@core/services/shared/lazy-translate.service';
@Injectable({ providedIn: 'root' })
export class I18nGuard implements CanActivate {
  constructor(private lazyTranslate: LazyTranslateService) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    const scopes = route.data['i18n'];

    if (Array.isArray(scopes)) {
      scopes.forEach((scope) => this.lazyTranslate.load(scope));
    } else if (typeof scopes === 'string') {
      this.lazyTranslate.load(scopes);
    }

    return true;
  }
}
