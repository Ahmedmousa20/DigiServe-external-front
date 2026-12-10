import { licenseType, eventDetails, EventOwner, EventVenue, OrderSummary, ServiceAttachment } from '@shared/models/features/internship/forms';
import { EconomicSectionService } from '@core/services/economic-section/economic-section.service';
import { GroupService } from '@core/services/group/group.service';
import { CategoryService } from '@core/services/category/category.service';
import { RegionService } from '@core/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';
import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';
import { Internship } from '@shared/models/features/internship/internship';
import { InternshipService } from '@core/services/internship/internship.service';

export const internshipResolver: ResolveFn<Internship[]> = () => {
  const internshipService = inject(InternshipService);
  return internshipService.load();
};

export const internshipByIdResolver: ResolveFn<Internship> = (route) => {
  const internshipService = inject(InternshipService);
  const id = route.paramMap.get('id');
  if (!id) {
    throw new Error('Internship ID is required');
  }
  return internshipService.getById(+id);
};

export const internshipCompleteResolver: ResolveFn<Internship | null> = (route) => {
  const internshipService = inject(InternshipService);
  const requestNumber = route.paramMap.get('requestNumber');
  
  // If no request number, return null (for new internship creation)
  if (!requestNumber) {
    return null;
  }
  
  return internshipService.getComplete(requestNumber);
};

export const internshipWithLookupsResolver: ResolveFn<{
  internshipData: Internship | null;
  lookups: {
    economicSections: any[];
    groups: any[];
    categories: any[];
    audienceTypes: any[];
    participatingEntities: any[];
    mediaCoverageLevels: any[];
  };
}> = (route) => {
  const internshipService = inject(InternshipService);
  const economicSectionService = inject(EconomicSectionService);
  const groupService = inject(GroupService);
  const categoryService = inject(CategoryService);
  const lookupService = inject(RegionService);
  
  const requestNumber = route.paramMap.get('requestNumber');
  
  // Load internship data (if editing)
  const internshipData$ = requestNumber 
    ? internshipService.getComplete(requestNumber)
    : of(null);
  
  // Load all lookup data in parallel
  const lookups$ = forkJoin({
    economicSections: economicSectionService.getAll().pipe(
      catchError(() => of([]))
    ),
    groups: groupService.getAll().pipe(
      catchError(() => of([]))
    ),
    categories: categoryService.getAll().pipe(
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
    internshipType: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.INTERNSHIP_TYPE).pipe(
      catchError(() => of([]))
    ),
  });
  
  return forkJoin({
    internshipData: internshipData$,
    lookups: lookups$
  }).pipe(
    catchError((error) => {
      return of({
        internshipData: null,
        lookups: {
          economicSections: [],
          groups: [],
          categories: [],
          audienceTypes: [],
          participatingEntities: [],
          mediaCoverageLevels: [],
          internshipType: []
        }
      });
    })
  );
};

export const internshipDraftWithLookupsResolver: ResolveFn<{
  internshipData: Internship | null;
  lookups: {
    economicSections: any[];
    groups: any[];
    categories: any[];
    audienceTypes: any[];
    participatingEntities: any[];
    mediaCoverageLevels: any[];
    internshipType: any[];
  };
  isDraft: boolean;
}> = (route) => {
  const internshipService = inject(InternshipService);
  const economicSectionService = inject(EconomicSectionService);
  const groupService = inject(GroupService);
  const categoryService = inject(CategoryService);
  const lookupService = inject(RegionService);
  
  const requestNumber = route.paramMap.get('requestNumber');
  
  if (!requestNumber) {
    throw new Error('Request number is required for draft access');
  }
  
  // Load draft data
  const internshipData$ = internshipService.getDraft(requestNumber).pipe(
    map((draftResponse: any) => {
      return draftResponse;
    }),
    catchError((error) => {
      return of(null);
    })
  );
  
  // Load all lookup data in parallel
  const lookups$ = forkJoin({
    economicSections: economicSectionService.getAll().pipe(
      catchError(() => of([]))
    ),
    groups: groupService.getAll().pipe(
      catchError(() => of([]))
    ),
    categories: categoryService.getAll().pipe(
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
    internshipType: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.INTERNSHIP_TYPE).pipe(
      catchError(() => of([]))
    ),
  });
  
  // Combine draft data and lookups
  return forkJoin({
    internshipData: internshipData$,
    lookups: lookups$
  }).pipe(
    map(result => ({
      ...result,
      isDraft: true
    })),
    catchError((error) => {
      return of({
        internshipData: null,
        lookups: {
          economicSections: [],
          groups: [],
          categories: [],
          audienceTypes: [],
          participatingEntities: [],
          mediaCoverageLevels: [],
          internshipType: []
        },
        isDraft: true
      });
    })
  );
};

export const internshipCloneWithLookupsResolver: ResolveFn<{
  internshipData: Internship | null;
  lookups: {
    economicSections: any[];
    groups: any[];
    categories: any[];
    audienceTypes: any[];
    participatingEntities: any[];
    mediaCoverageLevels: any[];
    internshipType: any[];
  };
  isClone: boolean;
}> = (route) => {
  const internshipService = inject(InternshipService);
  const economicSectionService = inject(EconomicSectionService);
  const groupService = inject(GroupService);
  const categoryService = inject(CategoryService);
  const lookupService = inject(RegionService);
  
  const requestNumber = route.paramMap.get('requestNumber');
  
  if (!requestNumber) {
    throw new Error('Request number is required for cloning');
  }
  
  // Load internship data for cloning
  const internshipData$ = internshipService.getComplete(requestNumber).pipe(
    map((originalInternship: Internship) => {
      
      if (!originalInternship) {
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
      
      
      const clonedInternship = new Internship();
      clonedInternship.initializeSubModels();
      
      // Clone and clean all sub-models - ensure proper class instances
      if (originalInternship.internshipRequestCategoryAndAddressModel) {
        const cleanedData = removeIdProperties(originalInternship.internshipRequestCategoryAndAddressModel);
        clonedInternship.internshipRequestCategoryAndAddressModel = Object.assign(
          new licenseType(),
          cleanedData
        );
      }
      
      if (originalInternship.meetingRequestDataModel) {
        const cleanedData = removeIdProperties(originalInternship.meetingRequestDataModel);
        clonedInternship.meetingRequestDataModel = Object.assign(
          new eventDetails(),
          cleanedData
        );
      }
      
      if (originalInternship.meetingRequestOwnerDataModel) {
        const cleanedData = removeIdProperties(originalInternship.meetingRequestOwnerDataModel);
        clonedInternship.meetingRequestOwnerDataModel = Object.assign(
          new EventOwner(),
          cleanedData
        );
      }
      
      if (originalInternship.meetingHostPlaceModel) {
        const cleanedData = removeIdProperties(originalInternship.meetingHostPlaceModel);
        clonedInternship.meetingHostPlaceModel = Object.assign(
          new EventVenue(),
          cleanedData
        );
      }
      
      if (originalInternship.meetingRequestApprovalModel) {
        // For cloning, reset approval model so user has to approve the new request
        clonedInternship.meetingRequestApprovalModel = new OrderSummary();
        // All approval fields will default to false, requiring user to approve again
      }
      
      if (originalInternship.serviceAttachmentModel) {
        const cleanedData = removeIdProperties(originalInternship.serviceAttachmentModel);
        clonedInternship.serviceAttachmentModel = Object.assign(
          new ServiceAttachment(),
          cleanedData
        );
      }
      
      // Clear the main model ID and request number
      clonedInternship.id = 0;
      clonedInternship.requestNumber = '';
      
      return clonedInternship;
    }),
    catchError((error) => {
      return of(null);
    })
  );
  
  // Load all lookup data in parallel
  const lookups$ = forkJoin({
    economicSections: economicSectionService.getAll().pipe(
      catchError(() => of([]))
    ),
    groups: groupService.getAll().pipe(
      catchError(() => of([]))
    ),
    categories: categoryService.getAll().pipe(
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
    internshipType: lookupService.getLookupTypeId(LOOKUP_TYPE_ENUM.INTERNSHIP_TYPE).pipe(
      catchError(() => of([]))
    ),
  });
  
  // Combine cloned data and lookups
  return forkJoin({
    internshipData: internshipData$,
    lookups: lookups$
  }).pipe(
    map(result => ({
      ...result,
      isClone: true
    })),
    catchError((error) => {
      return of({
        internshipData: null,
        lookups: {
          economicSections: [],
          groups: [],
          categories: [],
          audienceTypes: [],
          participatingEntities: [],
          mediaCoverageLevels: [],
          internshipType: []
        },
        isClone: true
      });
    })
  );
};