//#region Imports
import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { Group } from '@shared/models/features/group/group';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { ListResponseData } from '@shared/models/shared/response/list-response-data';
import { Injectable } from '@angular/core';
import { CastResponse, CastResponseContainer } from 'cast-response';
import { Observable, of, switchMap } from 'rxjs';
//#endregion

//#region Service Configuration
/**
 * GroupService - Comprehensive service for managing group entities and their relationships
 * 
 * This service provides full CRUD operations for groups and specialized methods for
 * retrieving group data based on economic sections and regional filtering.
 * 
 * @example Basic Usage
 * ```typescript
 * constructor(private groupService: GroupService) {}
 * 
 * // Get all groups
 * this.groupService.getAll().subscribe(groups => {
 *   console.log('All groups:', groups);
 * });
 * 
 * // Get groups by section ID
 * this.groupService.getGroupingBySectionId(1).subscribe(groups => {
 *   console.log('Groups for section 1:', groups);
 * });
 * ```
 * 
 * @example API Endpoints
 * - GET /api/group - Retrieve all groups
 * - GET /api/group/GetGroupingBySectionId?sectionId={id} - Get groups by section
 * - POST /api/group - Create new group
 * - PUT /api/group/{id} - Update existing group
 * - DELETE /api/group/{id} - Delete group
 * 
 * @example cURL Commands
 * ```bash
 * # Get all groups
 * curl -X 'GET' \
 *   'https://localhost:5000/api/group' \
 *   -H 'accept: *\/*' \
 *   -H 'Authorization: Bearer {token}'
 * 
 * # Get groups by section ID
 * curl -X 'GET' \
 *   'https://localhost:5000/api/group/GetGroupingBySectionId?sectionId=1' \
 *   -H 'accept: *\/*' \
 *   -H 'Authorization: Bearer {token}'
 * ```
 */
@CastResponseContainer({
  $default: {
    model: () => Group,
  },
  $list: {
    model: () => Group,
    unwrap: 'data',
    shape: { 'data.*': () => Group },
  },
  $pagination: {
    model: () => PaginatedList<Group>,
    unwrap: 'data',
    shape: { 'list.*': () => Group },
  },
})
@Injectable({
  providedIn: 'root',
})
export class GroupService extends BaseCrudService<any> {
  //#endregion

  //#region Service Properties
  /**
   * Service identifier for dependency injection and logging
   */
  override serviceName: string = 'GroupService';
  //#endregion

  //#region URL Configuration
  /**
   * Returns the base URL segment for group-related API endpoints
   * 
   * @returns {string} The URL segment '/group' from endpoints configuration
   * 
   * @example
   * ```typescript
   * const urlSegment = this.getUrlSegment(); // Returns '/group'
   * ```
   */
  override getUrlSegment(): string {
    return this.urlService.URLS.GROUP;
  }
  //#endregion

  //#region Basic CRUD Operations
  /**
   * Retrieves all groups from the server
   * 
   * This method fetches all available groups and returns them as an observable array.
   * The response is automatically cast to Group model instances using the CastResponse decorator.
   * 
   * @returns {Observable<Group[]>} Observable array of all groups
   * 
   * @example Component Usage
   * ```typescript
   * ngOnInit() {
   *   this.groupService.getAll().subscribe({
   *     next: (groups) => {
   *       this.groups = groups;
   *       console.log(`Loaded ${groups.length} groups`);
   *     },
   *     error: (error) => {
   *       console.error('Failed to load groups:', error);
   *     }
   *   });
   * }
   * ```
   * 
   * @example API Call
   * ```bash
   * curl -X 'GET' \
   *   'https://localhost:5000/api/group' \
   *   -H 'accept: *\/*' \
   *   -H 'Authorization: Bearer {your-jwt-token}' \
   *   -H 'Content-Type: application/json'
   * ```
   * 
   * @example Response Format
   * ```json
   * {
   *   "data": [
   *     {
   *       "id": 1,
   *       "nameAr": "المجموعة الأولى",
   *       "nameEn": "First Group",
   *       "isActive": true
   *     },
   *     {
   *       "id": 2,
   *       "nameAr": "المجموعة الثانية", 
   *       "nameEn": "Second Group",
   *       "isActive": true
   *     }
   *   ],
   *   "success": true,
   *   "message": "Groups retrieved successfully"
   * }
   * ```
   */
  @CastResponse(undefined, { fallback: '$list' })
  getAll(): Observable<Group[]> {
    return this.http
      .get<ListResponseData<Group>>(this.getUrlSegment(), {
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<Group>) => {
          return of(response.data);
        })
      );
  }
  //#endregion

  //#region Regional and Section-Based Operations
  /**
   * Retrieves groups filtered by economic section ID
   * 
   * This method fetches groups that belong to a specific economic section,
   * enabling regional and sectoral filtering of group data. This is particularly
   * useful for organizing groups by their economic activities or geographical regions.
   * 
   * @param {number} sectionId - The ID of the economic section to filter by
   * @returns {Observable<Group[]>} Observable array of groups belonging to the specified section
   * 
   * @example Component Usage
   * ```typescript
   * loadGroupsBySection(sectionId: number) {
   *   this.groupService.getGroupingBySectionId(sectionId).subscribe({
   *     next: (groups) => {
   *       this.sectionGroups = groups;
   *       console.log(`Loaded ${groups.length} groups for section ${sectionId}`);
   *       
   *       // Process groups for display
   *       this.processGroupsForDisplay(groups);
   *     },
   *     error: (error) => {
   *       console.error(`Failed to load groups for section ${sectionId}:`, error);
   *       this.handleLoadError(error);
   *     }
   *   });
   * }
   * 
   * // Usage in template or component
   * onSectionChange(sectionId: number) {
   *   if (sectionId) {
   *     this.loadGroupsBySection(sectionId);
   *   }
   * }
   * ```
   * 
   * @example API Call
   * ```bash
   * curl -X 'GET' \
   *   'https://localhost:5000/api/group/GetGroupingBySectionId?sectionId=1' \
   *   -H 'accept: *\/*' \
   *   -H 'Authorization: Bearer {your-jwt-token}' \
   *   -H 'Content-Type: application/json'
   * ```
   * 
   * @example Response Format
   * ```json
   * {
   *   "data": [
   *     {
   *       "id": 3,
   *       "nameAr": "مجموعة التكنولوجيا",
   *       "nameEn": "Technology Group",
   *       "isActive": true,
   *       "sectionId": 1,
   *       "sectionName": "Information Technology"
   *     },
   *     {
   *       "id": 7,
   *       "nameAr": "مجموعة البرمجيات",
   *       "nameEn": "Software Group", 
   *       "isActive": true,
   *       "sectionId": 1,
   *       "sectionName": "Information Technology"
   *     }
   *   ],
   *   "success": true,
   *   "message": "Groups retrieved successfully for section"
   * }
   * ```
   * 
   * @example Advanced Usage with Error Handling
   * ```typescript
   * async loadGroupsWithRetry(sectionId: number, maxRetries: number = 3): Promise<Group[]> {
   *   for (let attempt = 1; attempt <= maxRetries; attempt++) {
   *     try {
   *       const groups = await this.groupService.getGroupingBySectionId(sectionId).toPromise();
   *       console.log(`Successfully loaded groups on attempt ${attempt}`);
   *       return groups || [];
   *     } catch (error) {
   *       console.warn(`Attempt ${attempt} failed:`, error);
   *       if (attempt === maxRetries) {
   *         throw new Error(`Failed to load groups after ${maxRetries} attempts`);
   *       }
   *       // Wait before retry
   *       await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
   *     }
   *   }
   *   return [];
   * }
   * ```
   * 
   * @throws {Error} When sectionId is invalid or server returns an error
   * @throws {HttpErrorResponse} When network request fails
   * 
   * @see {@link EconomicSectionService} For managing economic sections
   * @see {@link RegionService} For regional data management
   */
  @CastResponse(undefined, { fallback: '$list' })
  getGroupingBySectionId(sectionId: number): Observable<Group[]> {
    const url = `${this.getUrlSegment()}/GetGroupingBySectionId`;
    const params = { sectionId: sectionId.toString() };
    
    return this.http
      .get<ListResponseData<Group>>(url, {
        params,
        withCredentials: true,
      })
      .pipe(
        switchMap((response: ListResponseData<Group>) => {
          // Extract the data array from the wrapped response
          return of(response.data || []);
        })
      );
  }

  //#endregion
}
