import { CommonModule } from '@angular/common';
import { Component, inject } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { BreedCrumbComponent } from '../../../shared/breed-crumb/breed-crumb.component';
import { Breadcrumb } from 'primeng/breadcrumb';
import { LanguageService } from '@core/services/shared/language.service';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { AboutUs } from '@shared/models/features/lookups/about-us/aboutUs';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-about-us',
  imports: [CommonModule, BreedCrumbComponent],
  templateUrl: './about-us.component.html',
  styleUrl: './about-us.component.scss',
})
export class AboutUsComponent {
  breadcrumbs: MenuItem[] | undefined;
  home: MenuItem | undefined;
  list: AboutUs[] = [];

  //#region dependency
  languageService = inject(LanguageService);
  route = inject(ActivatedRoute);
  //#endregion

  //#region  helper fn
  getCurrentLanguage(): string {
    return this.languageService.getCurrentLanguage();
  }

getLocalizedValueArAndEn(item: any, baseProperty: string): any {
  if (!item) return null;
  const isEnglish = this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
  const propName = isEnglish ? baseProperty : `${baseProperty}Ar`;
  return item[propName] ?? null;
}

  // function to replace newlines with <br> (according bussniss )
  replaceNewlines(obj: any, propertyName: string) {
    if (!obj) return;
    if (obj[propertyName]) {
      obj[propertyName] = obj[propertyName].replace(/\n/g, '<br>');
    }
  }
  //#endregion

  ngOnInit() {
    const resolvedData = this.route.snapshot.data['list'];
    if (resolvedData) {
      this.list = resolvedData;
    }
    this.replaceNewlines(this.list[0], 'descreptionAr');
    this.replaceNewlines(this.list[0], 'descreption');
    this.breadcrumbs = [{ label: 'ABOUT_US.GENERAL_AUTHORITY' }];
  }
}
