import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from '@core/routes/app.routes';
import { GeneralInterceptor } from '@core/interceptors/model-interceptors/general-interceptor';
import configInit from '../inits/config.init';
import { HttpClient, provideHttpClient, withFetch, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { providePrimeNG } from 'primeng/config';
import Aura from '@primeng/themes/aura';
import { loadingInterceptor } from '@core/interceptors/http-interceptors/loading.interceptor';
import { SpinnerService } from '@core/services/shared/spinner.service';
import { TranslateLoader, TranslateModule } from '@ngx-translate/core';
import { MultiHttpLoaderFactory } from './multi-translate-loader';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { provideInterceptors } from 'cast-response';
import { AuthInterceptor } from '@core/interceptors/http-interceptors/auth.interceptor';
import { utcDateInterceptor } from '@core/interceptors/http-interceptors/utc-date.interceptor';
import { MessageService } from 'primeng/api';
import { MatDialogModule } from '@angular/material/dialog';

// The server stamps a per-request CSP nonce onto <app-root ngCspNonce="...">.
// Angular reads it from there itself; PrimeNG needs it passed explicitly so its
// runtime <style> tags are allowed by a style-src-elem policy without 'unsafe-inline'.
const CSP_NONCE_PLACEHOLDER = '__CSP_NONCE__';
function readCspNonce(): string | undefined {
  const nonce = document.querySelector('app-root')?.getAttribute('ngCspNonce');
  return nonce && nonce !== CSP_NONCE_PLACEHOLDER ? nonce : undefined;
}

export const appConfig: ApplicationConfig = {
  providers: [
    configInit,
    SpinnerService,

    // Use both approaches
    provideHttpClient(
      withFetch(),
      withInterceptors([loadingInterceptor, AuthInterceptor
        ,utcDateInterceptor
      ]) // Functional interceptors
    ),
    provideRouter(routes),
    MessageService,
    // provideClientHydration(),
    provideInterceptors([GeneralInterceptor]),
    // PrimeNG overlays append themselves when their opening animation starts.
    // Register the renderer at bootstrap so the first Popover/overlay can
    // reliably open after the Angular 20 upgrade.
    provideAnimations(),
    providePrimeNG({
      theme: {
        preset: Aura,
      },
      csp: { nonce: readCspNonce() },
    }),
    importProvidersFrom(
      TranslateModule.forRoot({
        defaultLanguage: LANGUAGE_ENUM.ENGLISH,
        loader: {
          provide: TranslateLoader,
          useFactory: MultiHttpLoaderFactory,
          deps: [HttpClient],
        },
      }),
      MatDialogModule
    ),
  ],
};
