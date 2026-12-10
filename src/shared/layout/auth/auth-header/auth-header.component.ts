import { AvatarModule } from 'primeng/avatar';
import { MegaMenu } from 'primeng/megamenu';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { CommonModule, NgIf } from '@angular/common';
import { Component, inject, DOCUMENT } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { ButtonModule } from 'primeng/button';
import { SafeUrlPipe } from '@shared/pipes/SafeUrlPipe.pipe';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MegaMenuItem } from 'primeng/api';
import { PopoverModule } from 'primeng/popover';

@Component({
  selector: 'app-auth-header',
  imports: [
    NgIf,
    MegaMenu,
    ButtonModule,
    CommonModule,
    AvatarModule,
    SafeUrlPipe,
    PopoverModule,

    InputTextModule,
    FormsModule,

    TranslateModule,
    CommonModule,
    RouterLink,
  ],
  templateUrl: './auth-header.component.html',
  styleUrl: './auth-header.component.scss',
})
export class AuthHeaderComponent {
  languageService = inject(LanguageService);
  translateService = inject(TranslateService);
  localStorageService = inject(LocalStorageService);
  declare currentLanguage: string;
  languageEnum = LANGUAGE_ENUM;
  private document = inject(DOCUMENT);
  isArabicLang: string = 'ar';
  constructor() {
    const savedLang = this.localStorageService.get(LOCALSTORAGE_ENUM.LANGUAGE) || 'ar';
    this.changeLanguage(savedLang);
  }

  private setDirection(lang: string) {
    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    this.document.documentElement.dir = dir; // sets <html dir="rtl|ltr">
    this.document.documentElement.lang = lang; // sets <html lang="ar|en">
  }

  changeLanguage(lang: string) {
    this.isArabicLang = lang;
    this.setDirection(lang);
    this.languageService.setLanguage(lang);
  }
  items: MegaMenuItem[] | undefined;

  unreadNotificationCount = 2;

  notifications = [
    {
      title: 'تم ارسال طلب الترخيص لورشة عمل برقم Wrkshp-25-05-342 بنجاح',
      description:
        'تم استلام طلب ترخيص ورشة عمل بنجاح, رقم الطلب هو (Wrkshp-25-05-342), و هو الآن قيد الدراسة, يمكنك متابعة حالته من خلال لوحة الطلبات.',
    },
    {
      title: 'تم ارسال طلب الترخيص لورشة عمل برقم Wrkshp-25-05-342 بنجاح',
      description:
        'تم استلام طلب ترخيص ورشة عمل بنجاح, رقم الطلب هو (Wrkshp-25-05-342), و هو الآن قيد الدراسة, يمكنك متابعة حالته من خلال لوحة الطلبات.',
    },
    {
      title: 'تم ارسال طلب الترخيص لورشة عمل برقم Wrkshp-25-05-342 بنجاح',
      description:
        'تم استلام طلب ترخيص ورشة عمل بنجاح, رقم الطلب هو (Wrkshp-25-05-342), و هو الآن قيد الدراسة, يمكنك متابعة حالته من خلال لوحة الطلبات.',
    },
  ];

  ngOnInit() {
    this.items = [
      // {
      //   label: 'HEADER.ABOUT_US',
      //   root: true,
      //   url: '/about-us',
      // },
    ];
  }
}
