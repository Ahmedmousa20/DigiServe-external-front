import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';
import { AttachmentOneFilePreviewComponent } from "@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component";

@Component({
  selector: 'app-preview-civil-defense',
  imports: [TranslateModule, AttachmentOneFilePreviewComponent],
  templateUrl: './preview-civil-defense.component.html',
  styleUrl: './preview-civil-defense.component.scss',
})
export class PreviewCivilDefenseComponent {
  @Input() data: any | null = null;
}
