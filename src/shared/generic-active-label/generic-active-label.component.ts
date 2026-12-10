import { Component, Input } from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

@Component({
  selector: 'app-generic-active-badge',
  imports: [TranslateModule],
  templateUrl: './generic-active-label.component.html',
  styleUrl: './generic-active-label.component.scss'
})
export class GenericActiveLabelBadge {
  @Input() status!: string | boolean;
  @Input() activeKey: string = 'USER_PROFILE.ACTIVE_STATUS';
  @Input() inactiveKey: string = 'USER_PROFILE.IN_ACTIVE_STATUS';

  
  get isActive(): boolean {
    if (typeof this.status === 'boolean') return this.status;
    return this.status?.toString().toLowerCase() === 'active';
  }

}
