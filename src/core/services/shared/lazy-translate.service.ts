import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Injectable({ providedIn: 'root' })
export class LazyTranslateService {
  private loaded = new Set<string>();
  private activeScopes = new Set<string>();

  constructor(
    private translate: TranslateService,
    private http: HttpClient
  ) {
    this.translate.onLangChange.subscribe(() => {
      this.loaded.clear();

      this.activeScopes.forEach((scope) => {
        this.load(scope);
      });
    });
  }

  load(scope: string) {
    this.activeScopes.add(scope);

    const lang = this.translate.currentLang || this.translate.defaultLang;
    const key = `${scope}-${lang}`;

    if (this.loaded.has(key)) return;

    this.loaded.add(key);

    this.http.get(`/assets/i18n/${scope}/${lang}.json`).subscribe((translations) => {
      this.translate.setTranslation(lang, translations, true);
    });
  }
}
