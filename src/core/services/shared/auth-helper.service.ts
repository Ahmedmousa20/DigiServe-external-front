import { Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';
import { AuthService } from '@core/services/auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class AuthHelperService {
  constructor(private authService: AuthService) {}

  // From the in-memory user; use isLoggedIn$() where the user may not be loaded yet (guards).
  isLoggedIn(): boolean {
    return !!this.authService.getUser().value;
  }

  isLoggedIn$(): Observable<boolean> {
    return this.authService.ensureUser$().pipe(map((user) => !!user));
  }
}
