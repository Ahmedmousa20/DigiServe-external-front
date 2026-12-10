import { userProfile } from '@shared/models/features/Login/Profile';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { Breadcrumb } from 'primeng/breadcrumb';
import { MenuItem, SharedModule } from 'primeng/api';
import { TranslateModule } from '@ngx-translate/core';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LanguageService } from '@core/services/shared/language.service';

@Component({
  selector: 'app-profile',
  imports: [Breadcrumb, CommonModule, TranslateModule,
    RouterLink,
    SharedModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss',
})
export class ProfileComponent implements OnInit {

  // start variables

  breadcrumbs!: MenuItem[] | undefined;
  home: MenuItem | undefined;
  userProfile!: userProfile;


  // end variables

  // start injection
  router = inject(ActivatedRoute);
  languageService = inject(LanguageService);
  dynamicLanguageService = this.languageService.getPropretyArAndEnDynamic





  // end injection
  ngOnInit() {
    this.detectBreadcrumbsLanguage();
    this.languageService.translateService.onLangChange.subscribe(() => this.detectBreadcrumbsLanguage());
    this.userProfile = this.router.snapshot.data['list'].data;
    console.log(this.userProfile);
  }

  detectBreadcrumbsLanguage() {
    this.breadcrumbs = [
      { label: this.languageService.translateService.instant('USER_PROFILE.FIRST_BREADCRUMB'), routerLink: '/entity-home' },
      { label: this.languageService.translateService.instant('USER_PROFILE.SECOND_BREADCRUMB') }
    ];
  };

  getLocalizedValueArAndEn(item: any, baseProperty: string): any {
    const isEnglish = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
    const propName = isEnglish ? baseProperty : `${baseProperty}Ar`;
    return item[propName];
  }
}
