import { LanguageService } from '@/services/shared/language.service';
import { CommonModule } from '@angular/common';
import { Component, EventEmitter, inject, Input, Output } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-summit-modification-event-name',
  imports: [TranslatePipe,CommonModule],
  templateUrl: './summit-modification-event-name.component.html',
  styleUrl: './summit-modification-event-name.component.scss',
})
export class SummitModificationEventNameComponent {
  @Input() data: any | null = null;



}
