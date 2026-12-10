import { Component } from '@angular/core';
import { DatePickerModule } from 'primeng/datepicker';
import { InputText } from 'primeng/inputtext';

@Component({
  selector: 'app-auction-event-data',
  imports: [DatePickerModule, InputText],
  templateUrl: './auction-event-data.component.html',
  styleUrl: './auction-event-data.component.scss'
})
export class AuctionEventDataComponent {

}
