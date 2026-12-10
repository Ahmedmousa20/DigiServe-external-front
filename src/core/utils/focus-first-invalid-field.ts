const FOCUSABLE_SELECTOR =
  'input:not([type=hidden]):not([disabled]), textarea:not([disabled]), select:not([disabled]), button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * First invalid input under `root`, in the order it appears on the page.
 * Only leaf controls count (not the <form> or a form group around them).
 * Inputs inside a collapsed section are found too, pass `visibleOnly` to skip them.
 */
export function findFirstInvalidField(root: HTMLElement, visibleOnly = false): HTMLElement | null {
  return (
    Array.from(root.querySelectorAll<HTMLElement>('.ng-invalid')).find(
      (el) =>
        el.tagName !== 'FORM' &&
        !el.hasAttribute('formgroupname') &&
        !el.hasAttribute('formarrayname') &&
        !el.querySelector('.ng-invalid') &&
        (!visibleOnly || el.offsetParent !== null)
    ) ?? null
  );
}

/** Scrolls to the first visible invalid input under `root` and focuses it. Returns it, or null. */
export function focusFirstInvalidField(root: HTMLElement): HTMLElement | null {
  const target = findFirstInvalidField(root, true);
  if (!target) return null;

  const focusable = target.matches(FOCUSABLE_SELECTOR)
    ? target
    : target.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);

  target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  try {
    (focusable ?? target).focus({ preventScroll: true });
  } catch {
    /* ignore */
  }
  return target;
}
