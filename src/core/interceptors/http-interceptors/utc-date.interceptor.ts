import { HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { map } from 'rxjs';

const UTC_TIMESTAMP_FIELDS = new Set(['creationdate', 'lastupdatedate']);
const DATE_TIME_WITHOUT_TIMEZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?$/;

/**
 * .NET can serialize a UTC DateTime without `Z` when DateTime.Kind is Unspecified.
 * Browsers treat that value as local time, so mark known audit timestamps as UTC
 * before Angular's DatePipe (or new Date()) converts them to the user's timezone.
 */
function normalizeUtcTimestamps(value: unknown, fieldName?: string): unknown {
  if (typeof value === 'string') {
    if (
      fieldName &&
      UTC_TIMESTAMP_FIELDS.has(fieldName.toLowerCase()) &&
      DATE_TIME_WITHOUT_TIMEZONE.test(value)
    ) {
      return `${value}Z`;
    }

    return value;
  }

  if (Array.isArray(value)) {
    return value.map((item) => normalizeUtcTimestamps(item));
  }

  if (
    value !== null &&
    typeof value === 'object' &&
    (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)
  ) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, normalizeUtcTimestamps(item, key)])
    );
  }

  return value;
}

export const utcDateInterceptor: HttpInterceptorFn = (request, next) =>
  next(request).pipe(
    map((event) => {
      if (
        !(event instanceof HttpResponse) ||
        event.body === null ||
        request.responseType !== 'json'
      ) {
        return event;
      }

      return event.clone({ body: normalizeUtcTimestamps(event.body) });
    })
  );
