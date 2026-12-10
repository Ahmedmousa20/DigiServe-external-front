import {
  AfterViewInit,
  Directive,
  ElementRef,
  Renderer2,
  inject,
  OnDestroy,
} from '@angular/core';
import { Subscription } from 'rxjs';
import { LanguageService } from '@core/services/shared/language.service';

@Directive({
  selector: 'form',
  standalone: true,
})
export class AutoPlaceholderDirective implements AfterViewInit, OnDestroy {
  private el = inject(ElementRef);
  private renderer = inject(Renderer2);
  private languageService = inject(LanguageService);
  private langSub?: Subscription;

  ngAfterViewInit() {
    setTimeout(() => this.applyPlaceholders(), 0);

    this.langSub = this.languageService.languageChanged$.subscribe(() => {
      setTimeout(() => this.applyPlaceholders(), 0);
    });
  }

  private applyPlaceholders() {
    const form = this.el.nativeElement as HTMLElement;
    const inputs = form.querySelectorAll(
      'input[formControlName], select[formControlName], textarea[formControlName]'
    );

    inputs.forEach((input: any) => {
      const controlName = input.getAttribute('formControlName');
      if (!controlName) return;

      const labelEl =
        form.querySelector(`label[for="${controlName}"]`) ||
        (input.previousElementSibling?.tagName === 'LABEL'
          ? input.previousElementSibling
          : null);

      if (!labelEl) return;

      let key = this.extractTranslationKey(labelEl);
      if (!key) return;

      const translated =
        this.languageService.translateService.instant(key) || key;

      this.renderer.setAttribute(input, 'placeholder', translated);
    });
  }

  private extractTranslationKey(label: Element): string | null {
    const html = label.innerHTML.trim();

    const match = html.match(/{{\s*'([^']+)'[^}]*}}/);
    if (match && match[1]) {
      return match[1];
    }

    return (label.textContent || '').trim();
  }

  ngOnDestroy() {
    this.langSub?.unsubscribe();
  }
}
