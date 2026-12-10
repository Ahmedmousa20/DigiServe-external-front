
import { EconomicSectionService } from '@core/services/economic-section/economic-section.service';

import { RegionService } from '@core/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Lecture } from '@shared/models/features/Lecture/Lecture';
import { LectureService } from '@core/services/Lecture/lecture.service';
import { LectureEventDetails, LectureEventOwner, LectureEventVenue, LecturelicenseType, LectureOrderSummary, LectureServiceAttachment } from '@shared/models/features/Lecture/forms';
import { Speaker } from '@shared/models/features/Lecture/forms/speaker';

export const lectureResolver: ResolveFn<Lecture[]> = () => {
  const lectureService = inject(LectureService);
  return lectureService.load();
};

export const lectureByIdResolver: ResolveFn<Lecture> = (route) => {
  const lectureService = inject(LectureService);
  const id = route.paramMap.get('id');
  if (!id) {
    throw new Error('lecture ID is required');
  }
  return lectureService.getById(+id);
};

export const lectureCompleteResolver: ResolveFn<Lecture | null> = (route) => {
  const lectureService = inject(LectureService);
  const requestNumber = route.paramMap.get('requestNumber');

  // If no request number, return null (for new lecture creation)
  if (!requestNumber) {
    return null;
  }

  return lectureService.getComplete(requestNumber);
};

export const lectureWithLookupsResolver: ResolveFn<{
  lectureData: Lecture | null;
  lookups: {
    economicSections: any[];
    audienceTypes: any[];
    participatingEntities: any[];
    mediaCoverageLevels: any[];
  };
}> = (route) => {
  const lectureService = inject(LectureService);
  const economicSectionService = inject(EconomicSectionService);
  const lookupService = inject(RegionService);

  const requestNumber = route.paramMap.get('requestNumber');

  // Load lecture data (if editing)
  const lectureData$ = requestNumber
    ? lectureService.getComplete(requestNumber).pipe(
        map((originalLecture: Lecture) => {
          if (!originalLecture) {
            return null;
          }

          // Create a proper Lecture instance with all class methods
          const lecture = new Lecture();
          lecture.initializeSubModels();

          // Extract sub-models from API data
          const {
            meetingRequestCategoryAndAddressModel,
            meetingRequestDataModel,
            meetingRequestOwnerDataModel,
            meetingHostPlaceModel,
            serviceAttachmentModel,
            meetingRequestApprovalModel,
            meetingHostExternalSpeakerModel,
            ...rootProperties
          } = originalLecture as any;

          // Copy root-level properties (id, requestNumber, etc.)
          Object.assign(lecture, rootProperties);

          // Create proper class instances for each sub-model
          if (meetingRequestCategoryAndAddressModel) {
            lecture.meetingRequestCategoryAndAddressModel = Object.assign(
              new LecturelicenseType(),
              meetingRequestCategoryAndAddressModel
            );
          }

          if (meetingRequestDataModel) {
            lecture.meetingRequestDataModel = Object.assign(
              new LectureEventDetails(),
              meetingRequestDataModel
            );
          }

          if (meetingRequestOwnerDataModel) {
            lecture.meetingRequestOwnerDataModel = Object.assign(
              new LectureEventOwner(),
              meetingRequestOwnerDataModel
            );
          }

          if (meetingHostPlaceModel) {
            lecture.meetingHostPlaceModel = Object.assign(
              new LectureEventVenue(),
              meetingHostPlaceModel
            );
          }

          if (serviceAttachmentModel) {
            lecture.serviceAttachmentModel = Object.assign(
              new LectureServiceAttachment(),
              serviceAttachmentModel
            );
          }

          if (meetingRequestApprovalModel) {
            lecture.meetingRequestApprovalModel = Object.assign(
              new LectureOrderSummary(),
              meetingRequestApprovalModel
            );
          }

          if (meetingHostExternalSpeakerModel) {
            lecture.meetingHostExternalSpeakerModel = Object.assign(
              new Speaker(),
              meetingHostExternalSpeakerModel
            );
          }

          return lecture;
        }),
        catchError((error) => {
          console.error('Error loading lecture data:', error);
          return of(null);
        })
      )
    : of(null);

  // Load only essential lookup data in parallel
  // Groups and categories are loaded dynamically based on user selections
  const lookups$ = forkJoin({
    economicSections: economicSectionService.getAll().pipe(
      catchError(() => of([]))
    ),
    audienceTypes: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.AUDIENCE_TYPE).pipe(
      catchError(() => of([]))
    ),
    participatingEntities: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PARTICIPATING_ENTITIES).pipe(
      catchError(() => of([]))
    ),
    mediaCoverageLevels: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.MEDIA_COVERAGE_LEVEL).pipe(
      catchError(() => of([]))
    ),
  });

  // Combine lecture data and lookups
  return forkJoin({
    lectureData: lectureData$,
    lookups: lookups$
  }).pipe(
    catchError((error) => {
      console.error('Error in lectureWithLookupsResolver:', error);
      return of({
        lectureData: null,
        lookups: {
          economicSections: [],
          audienceTypes: [],
          participatingEntities: [],
          mediaCoverageLevels: []
        }
      });
    })
  );
};
export const lectureDraftWithLookupsResolver: ResolveFn<{
  lectureData: Lecture | null;
  lookups: {
    economicSections: any[];
    audienceTypes: any[];
    participatingEntities: any[];
    mediaCoverageLevels: any[];
  };
  isDraft: boolean;
}> = (route) => {
  const lectureService = inject(LectureService);
  const economicSectionService = inject(EconomicSectionService);
  const lookupService = inject(RegionService);

  const requestNumber = route.paramMap.get('requestNumber');

  if (!requestNumber) {
    throw new Error('Request number is required for loading draft');
  }

  // Load draft data
  const lectureData$ = lectureService.getDraft(requestNumber).pipe(
    map((originalLecture: Lecture) => {
      if (!originalLecture) {
        return null;
      }

      // Create a proper Lecture instance with all class methods
      const lecture = new Lecture();
      lecture.initializeSubModels();

      // Extract sub-models from API data
      const {
        meetingRequestCategoryAndAddressModel,
        meetingRequestDataModel,
        meetingRequestOwnerDataModel,
        meetingHostPlaceModel,
        serviceAttachmentModel,
        meetingRequestApprovalModel,
        meetingHostExternalSpeakerModel,
        ...rootProperties
      } = originalLecture as any;

      // Copy root-level properties (id, requestNumber, etc.)
      Object.assign(lecture, rootProperties);

      // Create proper class instances for each sub-model
      if (meetingRequestCategoryAndAddressModel) {
        lecture.meetingRequestCategoryAndAddressModel = Object.assign(
          new LecturelicenseType(),
          meetingRequestCategoryAndAddressModel
        );
      }

      if (meetingRequestDataModel) {
        lecture.meetingRequestDataModel = Object.assign(
          new LectureEventDetails(),
          meetingRequestDataModel
        );
      }

      if (meetingRequestOwnerDataModel) {
        lecture.meetingRequestOwnerDataModel = Object.assign(
          new LectureEventOwner(),
          meetingRequestOwnerDataModel
        );
      }

      if (meetingHostPlaceModel) {
        lecture.meetingHostPlaceModel = Object.assign(
          new LectureEventVenue(),
          meetingHostPlaceModel
        );
      }

      if (serviceAttachmentModel) {
        lecture.serviceAttachmentModel = Object.assign(
          new LectureServiceAttachment(),
          serviceAttachmentModel
        );
      }

      if (meetingRequestApprovalModel) {
        lecture.meetingRequestApprovalModel = Object.assign(
          new LectureOrderSummary(),
          meetingRequestApprovalModel
        );
      }

      if (meetingHostExternalSpeakerModel) {
        lecture.meetingHostExternalSpeakerModel = Object.assign(
          new Speaker(),
          meetingHostExternalSpeakerModel
        );
      }

      return lecture;
    }),
    catchError((error) => {
      console.error('Error loading draft data:', error);
      return of(null);
    })
  );

  // Load only essential lookup data in parallel
  const lookups$ = forkJoin({
    economicSections: economicSectionService.getAll().pipe(
      catchError(() => of([]))
    ),
    audienceTypes: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.AUDIENCE_TYPE).pipe(
      catchError(() => of([]))
    ),
    participatingEntities: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PARTICIPATING_ENTITIES).pipe(
      catchError(() => of([]))
    ),
    mediaCoverageLevels: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.MEDIA_COVERAGE_LEVEL).pipe(
      catchError(() => of([]))
    ),
  });

  // Combine draft data and lookups
  return forkJoin({
    lectureData: lectureData$,
    lookups: lookups$
  }).pipe(
    map(result => ({
      ...result,
      isDraft: true
    })),
    catchError((error) => {
      console.error('Error in lectureDraftWithLookupsResolver:', error);
      return of({
        lectureData: null,
        lookups: {
          economicSections: [],
          audienceTypes: [],
          participatingEntities: [],
          mediaCoverageLevels: []
        },
        isDraft: true
      });
    })
  );
};

export const lectureCloneWithLookupsResolver: ResolveFn<{
  lectureData: Lecture | null;
  lookups: {
    economicSections: any[];
    audienceTypes: any[];
    participatingEntities: any[];
    mediaCoverageLevels: any[];
  };
  isClone: boolean;
}> = (route) => {
  const lectureService = inject(LectureService);
  const economicSectionService = inject(EconomicSectionService);
  const lookupService = inject(RegionService);

  const requestNumber = route.paramMap.get('requestNumber');

  if (!requestNumber) {
    throw new Error('Request number is required for cloning');
  }

  // Load lecture data for cloning
  const lectureData$ = lectureService.getComplete(requestNumber).pipe(
    map((originallecture: Lecture) => {

      if (!originallecture) {
        return null;
      }

      // Helper function to recursively remove id properties from any object
      // This ensures that all nested objects and arrays also have their IDs cleared
      const removeIdProperties = (obj: any): any => {
        if (obj === null || obj === undefined) {
          return obj;
        }

        if (Array.isArray(obj)) {
          return obj.map(item => removeIdProperties(item));
        }

        if (typeof obj === 'object') {
          const cleaned: any = {};
          for (const key in obj) {
            if (obj.hasOwnProperty(key)) {
              if (key === 'id') {
                cleaned[key] = 0; // Set id to 0 to ensure it's treated as new
              } else if (key === 'requestNumber') {
                cleaned[key] = ''; // Clear request number
              } else {
                cleaned[key] = removeIdProperties(obj[key]);
              }
            }
          }
          return cleaned;
        }

        return obj;
      };

      // Create a new lecture instance for cloning
      const clonedlecture = new Lecture();
      clonedlecture.initializeSubModels();

      // Clone and clean all sub-models - ensure proper class instances
      if (originallecture.meetingRequestCategoryAndAddressModel) {
        const cleanedData = removeIdProperties(originallecture.meetingRequestCategoryAndAddressModel);
        clonedlecture.meetingRequestCategoryAndAddressModel = Object.assign(
          new LecturelicenseType(),
          cleanedData
        );
      }

      if (originallecture.meetingRequestDataModel) {
        const cleanedData = removeIdProperties(originallecture.meetingRequestDataModel);
        clonedlecture.meetingRequestDataModel = Object.assign(
          new LectureEventDetails(),
          cleanedData
        );
      }

      if (originallecture.meetingRequestOwnerDataModel) {
        const cleanedData = removeIdProperties(originallecture.meetingRequestOwnerDataModel);
        clonedlecture.meetingRequestOwnerDataModel = Object.assign(
          new LectureEventOwner(),
          cleanedData
        );
      }

      if (originallecture.meetingHostPlaceModel) {
        const cleanedData = removeIdProperties(originallecture.meetingHostPlaceModel);
        clonedlecture.meetingHostPlaceModel = Object.assign(
          new LectureEventVenue(),
          cleanedData
        );
      }

      if (originallecture.meetingRequestApprovalModel) {
        // For cloning, reset approval model so user has to approve the new request
        clonedlecture.meetingRequestApprovalModel = new LectureOrderSummary();
        // All approval fields will default to false, requiring user to approve again
      }

      if (originallecture.serviceAttachmentModel) {
        const cleanedData = removeIdProperties(originallecture.serviceAttachmentModel);
        clonedlecture.serviceAttachmentModel = Object.assign(
          new LectureServiceAttachment(),
          cleanedData
        );
      }

      if (originallecture.meetingHostExternalSpeakerModel) {
        const cleanedData = removeIdProperties(originallecture.meetingHostExternalSpeakerModel);
        clonedlecture.meetingHostExternalSpeakerModel = Object.assign(
          new Speaker(),
          cleanedData
        );
      }

      // Clear the main model ID and request number
      clonedlecture.id = 0;
      clonedlecture.requestNumber = '';

      return clonedlecture;
    }),
    catchError((error) => {
      console.error('Error loading lecture data for cloning:', error);
      return of(null);
    })
  );

  // Load only essential lookup data in parallel
  // Groups and categories are loaded dynamically based on user selections
  const lookups$ = forkJoin({
    economicSections: economicSectionService.getAll().pipe(
      catchError(() => of([]))
    ),
    audienceTypes: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.AUDIENCE_TYPE).pipe(
      catchError(() => of([]))
    ),
    participatingEntities: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.PARTICIPATING_ENTITIES).pipe(
      catchError(() => of([]))
    ),
    mediaCoverageLevels: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.MEDIA_COVERAGE_LEVEL).pipe(
      catchError(() => of([]))
    ),
  });

  // Combine cloned data and lookups
  return forkJoin({
    lectureData: lectureData$,
    lookups: lookups$
  }).pipe(
    map(result => ({
      ...result,
      isClone: true
    })),
    catchError((error) => {
      console.error('Error in lectureCloneWithLookupsResolver:', error);
      return of({
        lectureData: null,
        lookups: {
          economicSections: [],
          audienceTypes: [],
          participatingEntities: [],
          mediaCoverageLevels: []
        },
        isClone: true
      });
    })
  );
};
