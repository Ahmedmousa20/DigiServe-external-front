import { Injectable } from '@angular/core';
import { BaseCrudService } from '@core/abstracts/base-crud-service';
import { EventManager } from '@shared/models/event-manager';
import { PaginatedList } from '@shared/models/shared/response/paginated-list';
import { Observable } from 'rxjs';
import { CastResponseContainer } from 'cast-response';

@CastResponseContainer({
  $default: {
    model: () => EventManager,
  },
  $pagination: {
    model: () => PaginatedList<EventManager>,
    unwrap: 'data',
    shape: { 'list.*': () => EventManager },
  },
})
@Injectable({
  providedIn: 'root',
})
export class EventManagerService extends BaseCrudService<EventManager> {
  override serviceName: string = 'EventManagerService';

  override getUrlSegment(): string {
    return this.urlService.URLS.EVENT_MANAGER;
  }

  /**
   * Get all event managers
   */
  getManagers(): Observable<EventManager[]> {
    return this.load();
  }

  /**
   * Get event manager by ID
   */
  getManagerById(id: number): Observable<EventManager> {
    return this.getById(id);
  }

  /**
   * Create new event manager
   */
  createManager(manager: EventManager): Observable<EventManager> {
    return this.create(manager);
  }

  /**
   * Update existing event manager
   */
  updateManager(manager: EventManager): Observable<EventManager> {
    return this.update(manager);
  }

  /**
   * Delete event manager
   */
  deleteManager(id: number): Observable<EventManager> {
    return this.delete(id);
  }

  /**
   * Search managers by name
   */
  searchManagers(searchTerm: string): Observable<EventManager[]> {
    return this.http.get<EventManager[]>(`${this.getUrlSegment()}/search`, {
      params: { q: searchTerm }
    });
  }
}
