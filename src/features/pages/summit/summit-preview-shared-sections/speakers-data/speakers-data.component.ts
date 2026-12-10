import { Component, inject, Input } from '@angular/core';
import { LanguageService } from '@core/services/shared/language.service';
import { TranslatePipe } from '@ngx-translate/core';
import { TableModule } from 'primeng/table';
import { TabsModule } from 'primeng/tabs';
import { SUMMIT_SPEAKER_COLUMNS } from '@shared/models/features/summit/summit-shared-model/summit-speaker-columns';

@Component({
  selector: 'app-speakers-data',
  imports: [TableModule, TabsModule, TranslatePipe],
  templateUrl: './speakers-data.component.html',
  styleUrl: './speakers-data.component.scss',
})
export class SpeakersDataComponent {
  readonly speakerColumns = SUMMIT_SPEAKER_COLUMNS;
  readonly speakerDetailColumns = SUMMIT_SPEAKER_COLUMNS.slice(4);
  attendance: any[] = [];
  @Input() data: any | null = null;
  languageService = inject(LanguageService);

  ngOnInit() {
    this.attendance = [{}];
  }

  getPropretyArAndEnDynamic(item: any, baseProperty: string) {
    return this.languageService.getPropretyArAndEnDynamic(item, baseProperty);
  }
}
