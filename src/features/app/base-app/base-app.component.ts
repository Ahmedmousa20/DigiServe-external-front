import { Component, inject, OnInit } from '@angular/core';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LAYOUT_DIRECTION_ENUM } from '@core/enums/layout-direction-enum';
import { AuthService } from '@core/services/auth/auth.service';
import { NavigationEnd, Router } from '@angular/router';
import { filter } from 'rxjs';

@Component({
  selector: 'app-base-app',
  imports: [],
  templateUrl: './base-app.component.html',
  styleUrl: './base-app.component.scss',
})
export class BaseAppComponent implements OnInit {
  declare direction: string;
  private languageService = inject(LanguageService);
  private authService = inject(AuthService);
  private router = inject(Router);

  ngOnInit() {
    this.setLoggedInUser();
    this.router.events.pipe(filter((event) => event instanceof NavigationEnd)).subscribe(() => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  scrollToTopPage() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  setLoggedInUser() {
    this.authService.ensureUser$().subscribe();
  }
}
