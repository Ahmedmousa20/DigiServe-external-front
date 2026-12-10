import { Component } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { AuthService } from '@core/services/auth/auth.service';

@Component({
  selector: 'app-unauthorized',
  imports: [RouterModule, TranslateModule],
  templateUrl: './unauthorized.component.html',
  styleUrl: './unauthorized.component.scss',
})
export class UnauthorizedComponent {
  
  constructor(private router: Router, private authService: AuthService) { }
  loginUrl = "/login";

  navigateToLogin() {
    // The auth cookies are HttpOnly: only the API can clear them.
    this.authService.logout().subscribe({
      complete: () => this.clearAndNavigate(),
      error: () => this.clearAndNavigate(),
    });
  }

  private clearAndNavigate() {
    localStorage.clear();
    sessionStorage.clear();
    this.authService.setUser(undefined);
    this.router.navigate([this.loginUrl]);
  }}
