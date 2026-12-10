import { Component, inject } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { ReturnedRequestNoteService } from '@core/services/shared/returned-request-note.service';

/**
 * Banner shown at the top of a registration stepper's first step when the request was
 * returned by the licensing authority for completion. Renders only when a note is present.
 */
@Component({
  selector: 'app-returned-request-note',
  standalone: true,
  imports: [TranslateModule],
  templateUrl: './returned-request-note.component.html',
})
export class ReturnedRequestNoteComponent {
  private readonly returnedRequestNoteService = inject(ReturnedRequestNoteService);
  readonly note = this.returnedRequestNoteService.note;
}
