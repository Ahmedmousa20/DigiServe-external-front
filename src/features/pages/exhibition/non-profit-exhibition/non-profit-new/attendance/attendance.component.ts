import { Component } from '@angular/core';
import { GenericAttendanceComponent } from '@features/pages/exhibition/shared/attendance/generic-attendance.component';

@Component({
  selector: 'app-attendance',
  imports: [GenericAttendanceComponent ],
  templateUrl: './attendance.component.html',
  styleUrl: './attendance.component.scss',
})
export class AttendanceComponent {}
