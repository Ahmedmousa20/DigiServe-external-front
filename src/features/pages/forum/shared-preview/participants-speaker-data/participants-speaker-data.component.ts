import { Component } from '@angular/core';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
@Component({
  selector: 'app-participants-speaker-data',
  imports: [TableModule,TabsModule],
  templateUrl: './participants-speaker-data.component.html',
  styleUrl: './participants-speaker-data.component.scss'
})
export class ParticipantsSpeakerDataComponent {
  attendance: any[] = [];
 ngOnInit() {
    this.attendance = [{}];
  }
}
