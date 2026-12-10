import { Component, inject } from '@angular/core';
import { InputText } from 'primeng/inputtext';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { MatDialog } from '@angular/material/dialog';
import { TermsAndConditoinSpeakersModalComponent } from '../terms-and-conditoin-speakers-modal/terms-and-conditoin-speakers-modal.component';

@Component({
  selector: 'app-update-speakers-info-modal',
  imports: [TabsModule, InputText, TableModule, PaginatorModule],
  templateUrl: './update-speakers-info-modal.component.html',
  styleUrl: './update-speakers-info-modal.component.scss',
})
export class UpdateSpeakersInfoModalComponent {
  private dialog = inject(MatDialog);

  attendance!: any[];
  first: number = 0;
  rows: number = 10;

  ngOnInit() {
    this.attendance = [{}, {}, {}, {}];
  }

  onPageChange(event: PaginatorState) {
    this.first = event.first ?? 0;
    this.rows = event.rows ?? 10;
  }

  openTermsAndConditionsModal() {
    this.dialog.open(TermsAndConditoinSpeakersModalComponent, {
      width: '1024px',
      maxWidth: '100%',
    });
  }
}
