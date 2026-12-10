import {
  Component,
  Input,
  Output,
  EventEmitter,
  ViewChild,
  OnDestroy,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { TranslateModule } from '@ngx-translate/core';
import { Subscription } from 'rxjs';
import { ConfigStepperComponent } from './config-stepper.component';

/**
 * Reusable stepper footer component with consistent button layout and styling.
 * Can be used in any stepper implementation for consistent UX.
 */
@Component({
  selector: 'stepper-footer',
  standalone: true,
  imports: [CommonModule, ButtonModule, TranslateModule],
  template: `
    <div class="flex justify-between px-6 pb-6 footer-actions">
      <button type="button" class="cancel-btn" (click)="onCancel()">
        {{ cancelLabel | translate }}
      </button>
      <div class="flex gap-4">
        <button
          type="button"
          class="cancel-btn !border-0"
          (click)="onSaveDraft()"
          *ngIf="showSaveDraft"
        >
          {{ saveDraftLabel | translate }}
        </button>
        <p-button
          [label]="previousLabel | translate"
          severity="secondary"
          [disabled]="isFirstStep"
          (onClick)="onPrevious()"
          *ngIf="showPrevious && !isFirstStep"
          class="tnddd"
        >
        </p-button>
        <p-button [label]="nextLabel | translate" (onClick)="onNext()"> </p-button>
      </div>
    </div>
  `,
})
export class StepperFooterComponent implements OnDestroy {
  @Input() isFirstStep = false;
  @Input() isLastStep = false;
  @Input() showSaveDraft = true;
  @Input() showPrevious = true;

  @Input() cancelLabel = 'COMMON.CANCEL';
  @Input() saveDraftLabel = 'COMMON.SAVE_DRAFT';
  @Input() previousLabel = 'COMMON.PREVIOUS';
  @Input() nextLabel = 'COMMON.NEXT';

  @Output() cancel = new EventEmitter<void>();
  @Output() saveDraft = new EventEmitter<void>();
  @Output() previous = new EventEmitter<void>();
  @Output() next = new EventEmitter<void>();

  @ViewChild('topAnchor', { static: true }) topAnchor!: { nativeElement: HTMLElement };

  // the footer is projected inside <config-stepper>, so the stepper is an ancestor
  private stepper = inject(ConfigStepperComponent, { optional: true });
  private navigationWatch?: Subscription;

  /** Returns a function that cancels the scroll if it did not run yet. */
  private scrollToTop(): () => void {
    // Frames مزدوجة عشان نضمن إن الـ DOM اتثبت بعد render + Prime layout
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        this.topAnchor?.nativeElement?.scrollIntoView({ behavior: 'smooth', block: 'start' });

        // Fallback إضافي (لو في حالات scrollIntoView مش بيأثر)
        document.documentElement.scrollTop = 0;
        document.body.scrollTop = 0;
      });
    });
    return () => cancelAnimationFrame(frame);
  }

  /**
   * Scroll to the top only once the stepper really moved to another step. When the move is
   * blocked (invalid form, guard) the page stays where the stepper put it: on the first error.
   */
  private scrollToTopOnStepChange(): void {
    this.navigationWatch?.unsubscribe();
    if (!this.stepper) {
      this.scrollToTop();
      return;
    }

    const watch = new Subscription();
    let cancelScroll: (() => void) | null = null;
    watch.add(
      this.stepper.stepChange.subscribe(() => {
        cancelScroll ??= this.scrollToTop();
      })
    );
    // the submit check can move to the invalid step and then report it blocked:
    // keep the scroll to the invalid field the stepper does then
    watch.add(
      this.stepper.navigationBlocked.subscribe(() => {
        cancelScroll?.();
        watch.unsubscribe();
      })
    );
    this.navigationWatch = watch;
  }

  ngOnDestroy(): void {
    this.navigationWatch?.unsubscribe();
  }

  onCancel(): void {
    this.cancel.emit();
  }

  onSaveDraft(): void {
    this.saveDraft.emit();
  }

  onPrevious(): void {
    this.scrollToTopOnStepChange();
    this.previous.emit();
  }

  onNext(): void {
    this.scrollToTopOnStepChange();
    this.next.emit();
  }
}
