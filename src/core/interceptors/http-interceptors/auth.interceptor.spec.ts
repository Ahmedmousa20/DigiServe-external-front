import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { importProvidersFrom } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { MatDialogModule } from '@angular/material/dialog';
import { provideRouter } from '@angular/router';
import { MultiHttpLoaderFactory } from '@core/config/multi-translate-loader';
import { ConfigService } from '@core/services/config.service';
import { TranslateLoader, TranslateModule, TranslateService } from '@ngx-translate/core';
import { AuthInterceptor } from './auth.interceptor';

describe('AuthInterceptor', () => {
  const apiBaseUrl = 'https://example.test/api';
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([AuthInterceptor])),
        provideHttpClientTesting(),
        importProvidersFrom(
          MatDialogModule,
          TranslateModule.forRoot({
            defaultLanguage: 'en',
            loader: {
              provide: TranslateLoader,
              useFactory: MultiHttpLoaderFactory,
              deps: [HttpClient],
            },
          })
        ),
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads runtime config and default translations without entering the auth interceptor dependencies', () => {
    const config = TestBed.inject(ConfigService);
    config.load().subscribe();
    const configRequest = http.expectOne('resources/environment.json');
    expect(configRequest.request.withCredentials).toBeFalse();
    configRequest.flush({
      ENVIRONMENTS_URLS: { TEST: apiBaseUrl },
      BASE_ENVIRONMENT: 'TEST',
      API_VERSION: '',
    });

    const translate = TestBed.inject(TranslateService);
    const translationRequest = http.expectOne('/assets/i18n/en.json');
    expect(translationRequest.request.withCredentials).toBeFalse();
    translationRequest.flush({ COMMON: { OK: 'OK' } });
    expect(translate.instant('COMMON.OK')).toBe('OK');
  });

  it('sends credentials for requests to the configured API', () => {
    TestBed.inject(ConfigService).BASE_URL = apiBaseUrl;
    const url = `${apiBaseUrl}/orders`;
    TestBed.inject(HttpClient).get(url).subscribe();

    const request = http.expectOne(url);
    expect(request.request.withCredentials).toBeTrue();
    request.flush([]);
    http.expectOne('/assets/i18n/en.json').flush({});
  });
});
