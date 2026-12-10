import { SharedService } from '@core/services/shared.service';
import { Component, ElementRef, inject, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { SidebarModule } from 'primeng/sidebar';
import { PanelMenuModule } from 'primeng/panelmenu';
import { Router, RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MenuItem } from 'primeng/api';
import { Subscription } from 'rxjs';
import { AuthService } from '@core/services/auth/auth.service';
import { TranslateModule } from '@ngx-translate/core';
import { PrivilegeToPageEnum } from '@core/enums/privilege-to-page-enum';

@Component({
  selector: 'app-side-menu',
  standalone: true,
  imports: [SidebarModule, PanelMenuModule, RouterModule, CommonModule, TranslateModule],
  templateUrl: './side-menu.component.html',
})
export class SideMenuComponent {
  @ViewChild('sidebarContainer', { static: true }) sidebarContainer!: ElementRef;
  authService = inject(AuthService);
  router = inject(Router);
  sidebarVisible = false;
  isMobile = false;
  openedSubmenus = new Set<MenuItem>();
  openedMenuItem: any = null;
  private toggleSubscription!: Subscription;
  sharedService = inject(SharedService);

  menuItems: MenuItem[] = [
    {
      label: 'SIDE_MENU.E_SERVICES',
      iconUrl: '/assets/icons/sidemenu/1.svg',
      routerLink: ['/main-service'],
      privilegeId: PrivilegeToPageEnum.Electronic_Services,
    },
    {
      label: 'SIDE_MENU.EVENTS',
      iconUrl: '/assets/icons/sidemenu/2.svg',
      privilegeId: PrivilegeToPageEnum.EventsSchedule,
      children: [
        { label: 'SIDE_MENU.EVENT_TYPES', routerLink: ['/event-type'] },
        { label: 'SIDE_MENU.EVENTS_LIST', routerLink: ['/event'] },
      ],
    },
    {
      label: 'SIDE_MENU.MEDIA_CENTER',
      iconUrl: '/assets/icons/sidemenu/3.svg',
      privilegeId: PrivilegeToPageEnum.Media_Center,
      children: [{ label: 'SIDE_MENU.NEWS', routerLink: ['/news'] }],
    },
    {
      label: 'SIDE_MENU.RECRUITMENT',
      iconUrl: '/assets/icons/sidemenu/4.svg',
      privilegeId: PrivilegeToPageEnum.Recruitment,
      children: [
        { label: 'SIDE_MENU.VACANCIES', routerLink: ['/vacancy'] },
        { label: 'SIDE_MENU.CV_LIST', routerLink: ['/cv'], badge: 25 },
      ],
    },
    {
      label: 'SIDE_MENU.USAGE_POLICY',
      iconUrl: '/assets/icons/sidemenu/5.svg',
      privilegeId: PrivilegeToPageEnum.Usage_Policy,
      children: [
        { label: 'SIDE_MENU.TERMS_AND_CONDITIONS', routerLink: ['/terms-and-conditions'] },
        { label: 'SIDE_MENU.PRIVACY_POLICY', routerLink: ['/privacy-policy'] },
        { label: 'SIDE_MENU.ABOUT_US', routerLink: ['/about-us'] },
      ],
    },
    {
      label: 'SIDE_MENU.SUPPORT_CENTER',
      iconUrl: '/assets/icons/sidemenu/6.svg',
      privilegeId: PrivilegeToPageEnum.Support_Center,
      children: [
        { label: 'SIDE_MENU.CONTACT_US', routerLink: ['/contact-us'] },
        { label: 'SIDE_MENU.FAQ', routerLink: ['/common-question'] },
        { label: 'SIDE_MENU.MESSAGE_HEADER_TYPES', routerLink: ['/message-header-type'] },
        {
          label: 'SIDE_MENU.CONTACT_US_MESSAGES',
          routerLink: ['/contact-us-message'],
          badge: '+99',
        },
      ],
    },
    {
      label: 'SIDE_MENU.MAIL_AND_SUBSCRIPTIONS',
      iconUrl: '/assets/icons/sidemenu/7.svg',
      privilegeId: PrivilegeToPageEnum.Mail_Subscriptions,
      children: [
        { label: 'SIDE_MENU.NEWSLETTER', routerLink: ['/newsletter'] },
        {
          label: 'SIDE_MENU.NEWSLETTER_SUBSCRIBERS',
          routerLink: ['/newsletter-subscriber'],
          badge: 99,
        },
      ],
    },
    {
      label: 'SIDE_MENU.SETTINGS',
      iconUrl: '/assets/icons/sidemenu/8.svg',
      privilegeId: PrivilegeToPageEnum.Setting,
      children: [
        { label: 'SIDE_MENU.MAIN_PAGE', routerLink: ['/main-page-setting'] },
        { label: 'SIDE_MENU.SOCIAL_MEDIA_LINKS', routerLink: ['/social-media-links-setting'] },
        {
          label: 'SIDE_MENU.PAGE_CONTENT_EVALUATION',
          routerLink: ['/evaluate-page-content-setting'],
        },
        { label: 'SIDE_MENU.PAGE_EVALUATIONS_LIST', routerLink: ['/page-content-evaluate'] },
        { label: 'SIDE_MENU.HOME_PAGE_REVIEWS', routerLink: ['/home-page-review'] },
      ],
    },
    {
      label: 'SIDE_MENU.PROMOTION',
      iconUrl: '/assets/icons/sidemenu/9.svg',
      privilegeId: PrivilegeToPageEnum.Pormotion,
      children: [
        { label: 'SIDE_MENU.QUESTIONNAIRES', routerLink: ['/questionnaire'] },
        { label: 'SIDE_MENU.MAIL_MESSAGE_TEMPLATES', routerLink: ['/mail-message-template'] },
      ],
    },
    {
      label: 'SIDE_MENU.USER_LIST',
      iconUrl: '/assets/icons/sidemenu/8.svg',
      privilegeId: PrivilegeToPageEnum.User_Management,
      children: [{ label: 'SIDE_MENU.USER_LIST_MANAGEMENT', routerLink: ['/userlist'] }],
    },
  ];

  private resizeListener = () => this.checkScreenSize();

  constructor() {
    window.addEventListener('resize', this.resizeListener);
  }

  ngOnInit(): void {
    this.checkScreenSize();
    this.filterMenuByPrivileges();
    this.toggleSubscription = this.sharedService.sideMenuToggle$.subscribe(() => {
      this.toggleSidebar();
    });
  }

  // filterMenuByPrivileges() {
  //   this.menuItems = this.menuItems.filter(item =>
  //     !item['privilegeId'] || this.authService.hasPrivilege(item['privilegeId'])
  //   );
  // }
  filterMenuByPrivileges() {
    const privileges = this.authService.getUserPrivileges();
    this.menuItems = this.menuItems.filter(
      (item) => !item['privilegeId'] || privileges.includes(item['privilegeId'])
    );
  }

  ngOnDestroy(): void {
    window.removeEventListener('resize', this.resizeListener);
    if (this.toggleSubscription) {
      this.toggleSubscription.unsubscribe();
    }
  }

  checkScreenSize(): void {
    this.isMobile = window.innerWidth <= 767;
    this.sidebarVisible = !this.isMobile;
  }

  toggleSidebar(): void {
    this.sidebarVisible = !this.sidebarVisible;
  }

  closeSidebar(): void {
    this.sidebarVisible = false;
  }

  toggleSubmenu(item: any): void {
    this.openedMenuItem = this.openedMenuItem === item ? null : item;
  }

  isSubmenuOpen(item: any): boolean {
    return this.openedMenuItem === item;
  }

  logout() {
    this.authService.logout().subscribe({
      next: () => {
        this.authService.clearSession();
        this.router.navigate(['login']);
      },
    });
  }
}
