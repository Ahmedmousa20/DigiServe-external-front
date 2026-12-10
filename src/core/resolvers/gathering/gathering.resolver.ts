import { Gathering } from '@/models/features/gathering/gathering';
import { licenseType, eventDetails, EventOwner, EventVenue, OrderSummary, ServiceAttachment } from '@shared/models/features/gathering/forms';
import { GatheringService } from '@/services/gathering/gathering.service';
import { EconomicSectionService } from '@/services/economic-section/economic-section.service';
import { RegionService } from '@/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@/enums/lookup-type-enum';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export const gatheringResolver: ResolveFn<Gathering[]> = () => {
  const gatheringService = inject(GatheringService);
  return gatheringService.load();
};

export const gatheringByIdResolver: ResolveFn<Gathering> = (route) => {
  const gatheringService = inject(GatheringService);
  const id = route.paramMap.get('id');
  if (!id) {
    throw new Error('Gathering ID is required');
  }
  return gatheringService.getById(+id);
};

export const gatheringCompleteResolver: ResolveFn<Gathering | null> = (route) => {
  const gatheringService = inject(GatheringService);
  const requestNumber = route.paramMap.get('requestNumber');
  
  // If no request number, return null (for new gathering creation)
  if (!requestNumber) {
    return null;
  }
  
  return gatheringService.getComplete(requestNumber);
};

export const gatheringWithLookupsResolver: ResolveFn<{
  gatheringData: Gathering | null;
  lookups: {
    economicSections: any[];
    audienceTypes: any[];
    participatingEntities: any[];
    mediaCoverageLevels: any[];
  };
}> = (route) => {
  const gatheringService = inject(GatheringService);
  const economicSectionService = inject(EconomicSectionService);
  const lookupService = inject(RegionService);
  
  const requestNumber = route.paramMap.get('requestNumber');
  
  // Load gathering data (if editing)
  const gatheringData$ = requestNumber 
    ? gatheringService.getComplete(requestNumber)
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
  
  // Combine gathering data and lookups
  return forkJoin({
    gatheringData: gatheringData$,
    lookups: lookups$
  }).pipe(
    catchError((error) => {
      console.error('Error in gatheringWithLookupsResolver:', error);
      return of({
        gatheringData: null,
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

export const gatheringDraftWithLookupsResolver: ResolveFn<{
  gatheringData: Gathering | null;
  lookups: {
    economicSections: any[];
    audienceTypes: any[];
    participatingEntities: any[];
    mediaCoverageLevels: any[];
  };
  isDraft: boolean;
}> = (route) => {
  const gatheringService = inject(GatheringService);
  const economicSectionService = inject(EconomicSectionService);
  const lookupService = inject(RegionService);
  
  const requestNumber = route.paramMap.get('requestNumber');
  
  if (!requestNumber) {
    throw new Error('Request number is required for draft access');
  }
  
  // Load draft data
  const gatheringData$ = gatheringService.getDraft(requestNumber).pipe(
    map((draftResponse: any) => {
      return draftResponse;
    }),
    catchError((error) => {
      console.error('Error loading draft data:', error);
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
  
  // Combine draft data and lookups
  return forkJoin({
    gatheringData: gatheringData$,
    lookups: lookups$
  }).pipe(
    map(result => ({
      ...result,
      isDraft: true
    })),
    catchError((error) => {
      console.error('Error in gatheringDraftWithLookupsResolver:', error);
      return of({
        gatheringData: null,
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

export const gatheringCloneWithLookupsResolver: ResolveFn<{
  gatheringData: Gathering | null;
  lookups: {
    economicSections: any[];
    audienceTypes: any[];
    participatingEntities: any[];
    mediaCoverageLevels: any[];
  };
  isClone: boolean;
}> = (route) => {
  const gatheringService = inject(GatheringService);
  const economicSectionService = inject(EconomicSectionService);
  const lookupService = inject(RegionService);
  
  const requestNumber = route.paramMap.get('requestNumber');
  
  if (!requestNumber) {
    throw new Error('Request number is required for cloning');
  }
  
  // Load gathering data for cloning
  const gatheringData$ = gatheringService.getComplete(requestNumber).pipe(
    map((originalGathering: Gathering) => {
      
      if (!originalGathering) {
        return null;
      }
      
      // Helper function to recursively remove id properties from any object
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
      
      // Create a new gathering instance for cloning
      const clonedGathering = new Gathering();
      clonedGathering.initializeSubModels();
      
      // Clone and clean all sub-models - ensure proper class instances
      if (originalGathering.meetingRequestCategoryAndAddressModel) {
        const cleanedData = removeIdProperties(originalGathering.meetingRequestCategoryAndAddressModel);
        clonedGathering.meetingRequestCategoryAndAddressModel = Object.assign(
          new licenseType(),
          cleanedData
        );
      }
      
      if (originalGathering.meetingRequestDataModel) {
        const cleanedData = removeIdProperties(originalGathering.meetingRequestDataModel);
        clonedGathering.meetingRequestDataModel = Object.assign(
          new eventDetails(),
          cleanedData
        );
      }
      
      if (originalGathering.meetingRequestOwnerDataModel) {
        const cleanedData = removeIdProperties(originalGathering.meetingRequestOwnerDataModel);
        clonedGathering.meetingRequestOwnerDataModel = Object.assign(
          new EventOwner(),
          cleanedData
        );
      }
      
      if (originalGathering.meetingHostPlaceModel) {
        const cleanedData = removeIdProperties(originalGathering.meetingHostPlaceModel);
        clonedGathering.meetingHostPlaceModel = Object.assign(
          new EventVenue(),
          cleanedData
        );
      }
      
      if (originalGathering.meetingRequestApprovalModel) {
        // For cloning, reset approval model so user has to approve the new request
        clonedGathering.meetingRequestApprovalModel = new OrderSummary();
        // All approval fields will default to false, requiring user to approve again
      }
      
      if (originalGathering.serviceAttachmentModel) {
        const cleanedData = removeIdProperties(originalGathering.serviceAttachmentModel);
        clonedGathering.serviceAttachmentModel = Object.assign(
          new ServiceAttachment(),
          cleanedData
        );
      }
      
      // Clear the main model ID and request number
      clonedGathering.id = 0;
      clonedGathering.requestNumber = '';
      
      return clonedGathering;
    }),
    catchError((error) => {
      console.error('Error loading gathering data for cloning:', error);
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
    gatheringData: gatheringData$,
    lookups: lookups$
  }).pipe(
    map(result => ({
      ...result,
      isClone: true
    })),
    catchError((error) => {
      console.error('Error in gatheringCloneWithLookupsResolver:', error);
      return of({
        gatheringData: null,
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