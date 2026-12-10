import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SelectModule } from 'primeng/select';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { DatePickerModule } from 'primeng/datepicker';
import { MultiSelectModule } from 'primeng/multiselect';
import { TableModule } from 'primeng/table';
import { MatDialog } from '@angular/material/dialog';
import { AddNewManagerComponent } from '../../commercial-forum/commercial-forum-owner/add-new-manager/add-new-manager.component';

@Component({
  selector: 'app-owner-forum',
  imports: [
    CommonModule,
    FormsModule,
    SelectModule,
    InputTextModule,
    InputNumberModule,
    DatePickerModule,
    MultiSelectModule,
    TableModule,
    InputNumberModule,
  ],
  templateUrl: './owner-forum.component.html',
  styleUrl: './owner-forum.component.scss'
})
export class OwnerForumComponent {
  value1: number = 50;
  dialog = inject(MatDialog);
  isGovOwner: boolean = true;
  isInsideKingdom: boolean = true;

  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };

  openAddNewManagerModal(): void {
    const dialogRef = this.dialog.open(AddNewManagerComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }
}
