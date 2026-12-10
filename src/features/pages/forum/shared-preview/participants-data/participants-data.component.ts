import { Component } from '@angular/core';
import { TableModule } from 'primeng/table';

@Component({
  selector: 'app-participants-data',
  imports: [TableModule],
  templateUrl: './participants-data.component.html',
  styleUrl: './participants-data.component.scss'
})
export class ParticipantsDataComponent {
  attendance: any[] = [];
  ngOnInit(): void {
    this.attendance = [{}];
  }
}
