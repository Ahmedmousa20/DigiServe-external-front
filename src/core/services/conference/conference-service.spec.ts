import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { fakeAsync, flushMicrotasks, TestBed } from '@angular/core/testing';
import { Conference } from '@shared/models/features/summit/conference/conference';
import { ConferenceModification } from '@shared/models/features/summit/conference/conference-modification/conference-modification';
import { UrlService } from '../url.service';
import { ConferenceModificationService } from './conference-modification-service';
import { ConferenceService } from './conference-service';

describe('Conference submission service routing', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        {
          provide: UrlService,
          useValue: {
            URLS: {
              CONFERENCE: '/conference',
              CONFERENCE_MODIFICATION: '/conference-modification',
            },
          },
        },
      ],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  for (const modificationFirst of [false, true]) {
    it(`routes new conferences and modifications independently when modification loads ${modificationFirst ? 'first' : 'last'}`, fakeAsync(() => {
      if (modificationFirst) {
        TestBed.inject(ConferenceModificationService);
        TestBed.inject(ConferenceService);
      } else {
        TestBed.inject(ConferenceService);
        TestBed.inject(ConferenceModificationService);
      }
      flushMicrotasks();

      // A copied conference uses a new model without the source request's id.
      new Conference().save().subscribe();
      const conferenceRequest = http.expectOne('/conference');
      expect(conferenceRequest.request.method).toBe('POST');
      conferenceRequest.flush({});

      new ConferenceModification().save().subscribe();
      const modificationRequest = http.expectOne('/conference-modification');
      expect(modificationRequest.request.method).toBe('POST');
      modificationRequest.flush({});

      const existingModification = new ConferenceModification();
      existingModification.id = 123;
      existingModification.save().subscribe();
      const updateRequest = http.expectOne('/conference-modification');
      expect(updateRequest.request.method).toBe('PUT');
      updateRequest.flush({});
    }));
  }
});
