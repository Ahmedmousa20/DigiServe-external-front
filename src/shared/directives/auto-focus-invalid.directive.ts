import {
  Directive,
  ElementRef,
  Renderer2,
  inject,
  NgZone,
  OnDestroy,
  AfterViewInit
} from '@angular/core';
import { NgForm, FormGroupDirective, AbstractControl } from '@angular/forms';
import { Subscription } from 'rxjs';

@Directive({
  selector: 'form',
  standalone: true,
})
export class AutoFocusInvalidDirective implements AfterViewInit, OnDestroy {
  private el = inject(ElementRef<HTMLFormElement>);
  private renderer = inject(Renderer2);
  private ngZone = inject(NgZone);

  private formGroupDir = inject(FormGroupDirective, { optional: true });
  private ngForm = inject(NgForm, { optional: true });
  private sub?: Subscription;

  ngAfterViewInit() {
    const formElement = this.el.nativeElement;
    const form = this.formGroupDir?.form || this.ngForm?.form;

    if (!form) return;

    this.renderer.listen(formElement, 'submit', () => {
      if (form.valid) return;

      // نخلي Angular يخلص التحديثات أولاً
      this.sub = this.ngZone.onStable.subscribe(() => {
        this.sub?.unsubscribe(); // نتأكد إنها تشتغل مرة واحدة فقط

        this.markAllAsTouched(form);

        const invalidControl = this.findFirstInvalidInput(formElement);
        if (invalidControl) {
          this.ngZone.runOutsideAngular(() => {
            requestAnimationFrame(() => {
              invalidControl.scrollIntoView({ behavior: 'smooth', block: 'center' });
              invalidControl.focus({ preventScroll: true });
            });
          });
        }
      });
    });
  }

  ngOnDestroy() {
    this.sub?.unsubscribe();
  }

  private markAllAsTouched(control: AbstractControl) {
    if ((control as any).controls) {
      const group = control as any;
      for (const key in group.controls) {
        if (group.controls[key]) this.markAllAsTouched(group.controls[key]);
      }
    }
    control.markAsTouched();
  }

  private findFirstInvalidInput(formElement: HTMLElement): HTMLElement | null {
    const invalidElements = Array.from(
      formElement.querySelectorAll('input.ng-invalid, select.ng-invalid, textarea.ng-invalid')
    ) as HTMLElement[];

    for (const el of invalidElements) {
      if (!el.hasAttribute('disabled') && el.offsetParent !== null) {
        return el;
      }
    }

    return null;
  }
}
