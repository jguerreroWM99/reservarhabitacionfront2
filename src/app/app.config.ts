import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideNativeDateAdapter, MAT_DATE_LOCALE, ErrorStateMatcher } from '@angular/material/core';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { getSpanishPaginatorIntl } from './core/utils/spanishPaginatorIntl';
import { routes } from './app.routes';
import { roleInterceptor } from './core/interceptors/roleInterceptor';
import { SubmitErrorStateMatcher } from './core/utils/submit-error-state-matcher';


export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([roleInterceptor])),
    provideNativeDateAdapter(),
    { provide: MAT_DATE_LOCALE, useValue: 'es-PE' },
    { provide: ErrorStateMatcher, useClass: SubmitErrorStateMatcher },
    { provide: MatPaginatorIntl, useFactory: getSpanishPaginatorIntl }

  ]
};
