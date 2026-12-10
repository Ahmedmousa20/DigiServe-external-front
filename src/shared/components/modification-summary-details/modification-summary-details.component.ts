import { Component, input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-modification-summary-details',
  imports: [TranslateModule],
  host: { class: 'contents' },
  template: `
    @if (rentedArea() != null) {
      <div>
        <span class="text-[var(--color-smoke)] text-sm">
          {{ 'WORKSHOP_MOD.HOST_RENTED_AREA_LABEL' | translate }}
        </span>
        <h5 class="text-[var(--color-onyx)] text-base font-semibold mt-2">{{ rentedArea() }}</h5>
      </div>
    }
    @if (editReason(); as reason) {
      <div class="col-span-full">
        <span class="text-[var(--color-smoke)] text-sm">
          {{ 'WORKSHOP_MODIFICATION.MODIFICATION_REASON_LABEL' | translate }}
        </span>
        <p class="text-[var(--color-onyx)] text-base font-semibold mt-2 whitespace-pre-wrap break-words">
          {{ reason }}
        </p>
      </div>
    }
  `,
})
export class ModificationSummaryDetailsComponent {
  readonly rentedArea = input<number | string | null>();
  readonly editReason = input<string | null>();
}
