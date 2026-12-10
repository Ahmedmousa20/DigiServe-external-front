import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { MenuItem } from 'primeng/api';
import { Breadcrumb } from 'primeng/breadcrumb';

@Component({
  selector: 'app-breed-crumb',
  imports: [Breadcrumb, TranslateModule, CommonModule],
  templateUrl: './breed-crumb.component.html',
  styleUrl: './breed-crumb.component.scss',
})
export class BreedCrumbComponent {
  @Input() breadcrumbs: any = [];
  @Input() home?: MenuItem;
  @Input() homeTitle?: string;
  @Input() title: string = '';
  @Input() items: any = [];
  updatedBreadcrumbs: any[] = [];

  ngOnInit() {
    this.setupBreadcrumbs();
  }

  setupBreadcrumbs() {
    const homeCrumb = { label: this.homeTitle };

    if (this.breadcrumbs?.length) {
      this.updatedBreadcrumbs = [
        homeCrumb,
        ...this.breadcrumbs.map((b: { label: any; icon: any; routerLink: any }) => ({
          label: b.label || '',
          icon: b.icon,
          routerLink: b.routerLink,
        })),
      ];
    } else {
      this.updatedBreadcrumbs = [homeCrumb];
    }
  }

  labelRouteMap: { [key: string]: string } = {
    Main: '/',
    NEWS: '/h-news-list',
    Services: '/services',
    EventsList: '/EventsList',
    RECRUITMENT: '/landing-job',
  };
}
