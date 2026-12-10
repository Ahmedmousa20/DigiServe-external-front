import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-specify-event-type-modal',
  imports: [FormsModule, TranslateModule],
  templateUrl: './specify-event-type-modal.component.html',
  styleUrl: './specify-event-type-modal.component.scss',
})
export class SpecifyEventTypeModalComponent {
  accompanyingExhibitionRadio: boolean = true;
  commercialType: boolean = true;
  selectedService: number = 0;
  SERVICE_TYPE_ENUM = SERVICE_TYPE_ENUM;
  constructor(
    private router: Router,
    private dialogRef: MatDialogRef<SpecifyEventTypeModalComponent>
  ) {}

  submit() {
    if (this.accompanyingExhibitionRadio) {
      if (this.commercialType) {
        this.router.navigate(['/accompanying-commercial']);
      } else {
         this.router.navigate(['/accompanying-consumptive']);
      }
    } else {
      switch (this.selectedService) {
        case SERVICE_TYPE_ENUM.CONFERENCE:
          this.router.navigate(['/conference']);
          break;
        case SERVICE_TYPE_ENUM.FORUM:
          this.router.navigate(['/forum']);
          break;
        case SERVICE_TYPE_ENUM.SEMINAR:
          this.router.navigate(['/seminar']);
          break;
      }
    }
    this.dialogRef.close();
  }
}
