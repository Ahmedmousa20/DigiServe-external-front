import { inject, Injectable } from '@angular/core';
import { AbstractControl, FormGroup } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { AddEventToCalendarModalComponent } from '@shared/add-event-to-calendar-modal/add-event-to-calendar-modal.component';
import { FileUploadService } from '@shared/file-upload/services/file-upload.service';
import {
  CalendarAttachmentsResult,
  ServicesCalendarDeclarations,
  ServicesCalendarDoc,
} from '@shared/models/Services/services-calendar';

/** Summary-form control holding the calendar declaration */
const DECLARATION_CONTROL: keyof ServicesCalendarDeclarations = 'calenderDeclaration';

/**
 * Drives the "add the event to the portal calendar" checkbox that every
 * exhibition and summit order summary step shows, so they behave identically.
 *
 * The summary form holds a `calenderDocs` control next to the approval
 * checkbox, and that control is the whole story the backend gets: on submit it
 * stores whatever is in it and drops whatever was there before.
 *
 * Nothing is deleted while the applicant is still editing. Removing a stored
 * document's file early would leave the request pointing at a file that is no
 * longer there if they walked away without resubmitting, so files are only
 * ever removed once the request has actually been submitted - the backend
 * removes the ones it has rows for, and this service removes the uploads made
 * during this visit that ended up being dropped.
 */
@Injectable({
  providedIn: 'root',
})
export class CalendarAttachmentsService {
  private dialog = inject(MatDialog);
  private fileUploadService = inject(FileUploadService);

  /** Documents uploaded through the modal during this visit */
  private sessionDocIds = new Set<string>();

  /** Uploads from this visit that were dropped, to delete once submitted */
  private discardedDocIds = new Set<string>();

  /**
   * Documents the request already had when its summary form was restored. They
   * are told apart from this visit's uploads because only the latter are this
   * service's to delete once dropped - the backend clears the request's own.
   */
  private requestDocIds = new Set<string>();

  /**
   * Opens the attachments modal when the box is ticked, and keeps the checkbox
   * in sync with what actually came back: it stays ticked only when the modal
   * was saved with a poster.
   *
   * @param approvalControlName the checkbox control, named
   * `addedToElectronicPortalCalendar` on the exhibition and summit forms
   * @param onSettled called once the form reflects how the modal was closed.
   * The steps live inside the OnPush stepper while the modal closes outside of
   * it, so nothing marks the step dirty by itself: unless the step does it
   * here, the link to the documents only shows up on the next click inside the
   * stepper.
   */
  handleApprovalChange(
    event: Event,
    form: FormGroup,
    approvalControlName: string,
    onSettled: () => void
  ): void {
    const approvalControl = form.get(approvalControlName);
    const docsControl = form.get('calenderDocs');

    if (!(event.target as HTMLInputElement).checked) {
      approvalControl?.setValue(false);
      this.dropDocs(docsControl);
      this.setDeclarations(form, false);
      return;
    }

    this.dialog
      .open(AddEventToCalendarModalComponent, {
        width: '100%',
        maxWidth: '1024px',
        autoFocus: false,
      })
      .afterClosed()
      .subscribe((result?: CalendarAttachmentsResult) => {
        const docs = result?.docs ?? [];

        if (docs.length) {
          docs.forEach((doc) => this.sessionDocIds.add(doc.docId));
          docsControl?.setValue(docs);
        } else {
          // Cancelled: the modal has already deleted its own uploads.
          this.dropDocs(docsControl);
        }

        this.setDeclarations(form, result?.docs.length ? result : false);
        approvalControl?.setValue(docs.length > 0);
        onSettled();
      });
  }

  /** Whether the summary form holds any calendar documents */
  hasDocs(form: FormGroup): boolean {
    return ((form.get('calenderDocs')?.value ?? []) as ServicesCalendarDoc[]).length > 0;
  }

  /**
   * Opens the modal on the documents currently held by the form, for editing.
   *
   * Whether they came with the request or were picked in this visit, the
   * poster, images and video can be replaced without unticking the checkbox
   * and starting over - the modal gives back the same tab-by-tab flow as
   * adding, only pre-filled.
   */
  openDocs(form: FormGroup, approvalControlName: string): void {
    const docs = (form.get('calenderDocs')?.value ?? []) as ServicesCalendarDoc[];
    if (!docs.length) return;

    this.dialog
      .open(AddEventToCalendarModalComponent, {
        width: '100%',
        maxWidth: '1024px',
        autoFocus: false,
        data: { docs, mode: 'edit', ...this.getDeclarations(form) },
      })
      .afterClosed()
      .subscribe((result?: CalendarAttachmentsResult) => {
        // Dismissed: the modal has deleted whatever it uploaded and left the
        // documents it started on alone, so the form still describes them.
        if (!result) return;

        this.applyEditedDocs(form, approvalControlName, docs, result.docs);
        this.setDeclarations(form, result.docs.length > 0 ? result : false);
      });
  }

  /**
   * Puts the calendar state of a request being edited back into its summary
   * form.
   *
   * The summary step's form is built from a blank model in the host's
   * constructor, and the host deliberately does not patch the summary from the
   * API - the applicant has to tick the consents again. The calendar pair is
   * the exception: documents already stored against the request must show up,
   * ticked, or resubmitting would silently drop them.
   */
  restoreFromRequest(
    summaryForm: FormGroup | undefined,
    approvalControlName: string,
    request:
      | {
          requestNumber?: string | null;
          termsAndConditionsAgreement?:
            | ({ calenderDocs?: ServicesCalendarDoc[] | null } & Partial<ServicesCalendarDeclarations>)
            | null;
        }
      | null
      | undefined
  ): void {
    // Whatever the last request left behind says nothing about this one.
    this.requestDocIds.clear();

    // A request being cloned has had its number stripped: its documents belong
    // to the original, and pointing a second request at the same files would
    // mean deleting one breaks the other.
    if (!request?.requestNumber) return;

    const docs = request.termsAndConditionsAgreement?.calenderDocs ?? [];
    if (!summaryForm || !docs.length) return;

    docs.forEach((doc) => this.requestDocIds.add(doc.docId));

    // A request stored with documents was necessarily saved with the
    // declaration accepted, so a missing flag cannot mean "not agreed".
    const agreement = request.termsAndConditionsAgreement;
    summaryForm.patchValue(
      {
        [approvalControlName]: true,
        calenderDocs: docs,
        [DECLARATION_CONTROL]: agreement?.calenderDeclaration ?? true,
      },
      { emitEvent: false }
    );
  }

  /**
   * Deletes the uploads this visit made and then dropped. Called once the
   * request has been submitted, at which point the backend has reconciled the
   * documents it stores and these are the only files left unaccounted for.
   */
  flushDiscardedUploads(): void {
    for (const docId of this.discardedDocIds) {
      this.fileUploadService.remove(docId).subscribe({
        error: (error) => console.error('Discarding a calendar attachment failed', error),
      });
    }

    this.discardedDocIds.clear();
    // Whatever is still on the form went out with the request, so it belongs
    // to the backend from here on.
    this.sessionDocIds.clear();
    this.requestDocIds.clear();
  }

  /**
   * Takes the result of an edit back onto the form.
   *
   * Documents the edit dropped fall into two camps. Ones this visit uploaded
   * are only known here, so they are queued for deletion on submit. Ones the
   * request came with are the backend's: it drops every row it stores, files
   * included, before writing the new set, so removing them early would only
   * break the request if the applicant walked away without resubmitting.
   */
  private applyEditedDocs(
    form: FormGroup,
    approvalControlName: string,
    previousDocs: ServicesCalendarDoc[],
    editedDocs: ServicesCalendarDoc[]
  ): void {
    const keptDocIds = new Set(editedDocs.map((doc) => doc.docId));

    for (const doc of previousDocs) {
      if (keptDocIds.has(doc.docId)) continue;
      if (this.sessionDocIds.delete(doc.docId)) this.discardedDocIds.add(doc.docId);
    }

    for (const doc of editedDocs) {
      if (!this.requestDocIds.has(doc.docId)) this.sessionDocIds.add(doc.docId);
    }

    form.get('calenderDocs')?.setValue(editedDocs);
    form.get(approvalControlName)?.setValue(editedDocs.length > 0);
  }

  /** The declaration currently held by the summary form */
  private getDeclarations(form: FormGroup): ServicesCalendarDeclarations {
    return { calenderDeclaration: !!form.get(DECLARATION_CONTROL)?.value };
  }

  /**
   * Writes the declaration back onto the summary form: the one the modal was
   * saved with, or `false` once the calendar is given up.
   */
  private setDeclarations(
    form: FormGroup,
    value: Partial<ServicesCalendarDeclarations> | false
  ): void {
    form.get(DECLARATION_CONTROL)?.setValue(value ? !!value[DECLARATION_CONTROL] : false);
  }

  /**
   * Empties the control, remembering this visit's uploads so their files can
   * be deleted on submit. Documents already stored against the request are
   * left out: the backend removes those, files included, when it reconciles.
   */
  private dropDocs(docsControl: AbstractControl | null): void {
    const docs: ServicesCalendarDoc[] = docsControl?.value ?? [];

    for (const doc of docs) {
      if (this.sessionDocIds.delete(doc.docId)) {
        this.discardedDocIds.add(doc.docId);
      }
    }

    // The request's own submission is given up along with everything else: from
    // here on the applicant is building a new one, so it is no longer editable
    // as "the documents of the request".
    this.requestDocIds.clear();

    docsControl?.setValue([]);
  }
}
