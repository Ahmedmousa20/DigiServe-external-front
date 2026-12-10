import { Component, inject, OnDestroy, OnInit, DOCUMENT } from '@angular/core';
import { TranslateModule, TranslateService } from '@ngx-translate/core';
import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { LANGUAGE_BUTTON_LABEL_ENUM } from '@core/enums/language-button-label-enum';
import { LocalStorageService } from '@core/services/shared/local-storage.service';
import { LOCALSTORAGE_ENUM } from '@core/enums/local-storage-enum';
import { LanguageService } from '@core/services/shared/language.service';
import { CommonModule, NgIf } from '@angular/common';
import { SharedService } from '@core/services/shared.service';
import { NavigationEnd, Router, RouterModule } from '@angular/router';
import { PrimeNG } from 'primeng/config';
import { MegaMenu } from 'primeng/megamenu';
import { ButtonModule } from 'primeng/button';
import { SafeUrlPipe } from '@shared/pipes/SafeUrlPipe.pipe';
import { AvatarModule } from 'primeng/avatar';
import { InputTextModule } from 'primeng/inputtext';
import { FormsModule } from '@angular/forms';
import { MegaMenuItem, MenuItem } from 'primeng/api';
import { MenuModule } from 'primeng/menu';
import { PopoverModule } from 'primeng/popover';
import { LinkedAccountService } from '@core/services/Orders/linked-account.service';
import { LinkedAccount } from '@shared/models/Orders/linkedAccount';
import { LinkedAccountStatus } from '@core/enums/linked-account-status';
import { AuthModel } from '@shared/models/features/Login/auth-model';
import { AuthService } from '@core/services/auth/auth.service';
import { ENTITIES_ENUM } from '@core/enums/entities-enum';
import { NotificationAudit, NotificationService } from '@core/services/notification-service';
import { Subscription, filter } from 'rxjs';

type TranslationKey = string;

interface NotificationItem {
  titleKey: TranslationKey;
  descriptionKey: TranslationKey;
  params?: Record<string, any>;
}

@Component({
  selector: 'app-header',
  imports: [
    NgIf,
    RouterModule,
    MegaMenu,
    ButtonModule,
    CommonModule,
    AvatarModule,
    SafeUrlPipe,
    InputTextModule,
    FormsModule,
    TranslateModule,
    MenuModule,
    PopoverModule,
  ],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent implements OnInit, OnDestroy {
  // services
  languageService = inject(LanguageService);
  translateService = inject(TranslateService);
  localStorageService = inject(LocalStorageService);
  linkedAccountService = inject(LinkedAccountService);
  authService = inject(AuthService);
  router = inject(Router);

  // variables
  declare currentLanguage: string;
  languageEnum = LANGUAGE_ENUM;
  private document = inject(DOCUMENT);
  isArabicLang: string = 'ar';
  sharedService = inject(SharedService);
  FullName: string = '';
  primeNGConfig = inject(PrimeNG);
  notificationService = inject(NotificationService);


  items: MegaMenuItem[] | undefined;

  // If you still use this anywhere later, keep it translated by key
  menuItems: MenuItem[] = [];

  linkedAccounts!: LinkedAccount[];
  currentLinkedAccount!: LinkedAccount;
  isSwitchingAccount = false;
  linkedAccountStatusEnum = LinkedAccountStatus;

  unreadNotificationCount: number = 0;
  notifications: NotificationAudit[] = [];
  private notificationSub!: Subscription;
  private unreadCountSub!: Subscription;
  private lastThreeSub!: Subscription;
  private routerSub!: Subscription;
  // unreadNotificationCount = 2;

  // notifications: NotificationItem[] = [
  //   {
  //     titleKey: 'NOTIFICATIONS.LICENSE_WORKSHOP_SENT_TITLE',
  //     descriptionKey: 'NOTIFICATIONS.LICENSE_WORKSHOP_SENT_DESC',
  //     params: { requestNo: 'Wrkshp-25-05-342' },
  //   },
  //   {
  //     titleKey: 'NOTIFICATIONS.LICENSE_WORKSHOP_SENT_TITLE',
  //     descriptionKey: 'NOTIFICATIONS.LICENSE_WORKSHOP_SENT_DESC',
  //     params: { requestNo: 'Wrkshp-25-05-342' },
  //   },
  //   {
  //     titleKey: 'NOTIFICATIONS.LICENSE_WORKSHOP_SENT_TITLE',
  //     descriptionKey: 'NOTIFICATIONS.LICENSE_WORKSHOP_SENT_DESC',
  //     params: { requestNo: 'Wrkshp-25-05-342' },
  //   },
  // ];

  constructor() {
    const savedLang = this.localStorageService.get(LOCALSTORAGE_ENUM.LANGUAGE) || 'ar';
    this.changeLanguage(savedLang);
  }

  ngOnInit() {
    this.items = [
      { label: 'HEADER.MAIN', root: true, url: '/' },
      { label: 'HEADER.ABOUT_US', root: true, url: '/about-us' },
      { label: 'HEADER.Requests', root: true, url: '/my-orders' },
      // { label: 'HEADER.HEADER_Contact_US', root: true, url: '/contact-us' },
    ];

    // Converted from hardcoded Arabic labels to translation keys
    this.menuItems = [
      { label: 'USER_MENU.MY_DATA', icon: '/assets/icons/dropdown-user.svg' },
      { label: 'USER_MENU.CHANGE_PASSWORD', icon: '/assets/icons/password-dropdown.svg' },
      { label: 'USER_MENU.LOGOUT', icon: '/assets/icons/logout-dropdown.svg' },
    ];

    this.loadLinkedAccountsFromStorage();
    // Re-read the linked-account state from storage on every navigation so the dropdown
    // reflects an account that was just linked (the storage is updated on the pending page,
    // after this header was first initialised). Only refreshes the two fields — it does not
    // re-open notification connections.
    this.routerSub = this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.loadLinkedAccountsFromStorage());
    if(this.currentLinkedAccount){
      this.notificationService.startConnection(this.currentLinkedAccount);
          this.notificationSub = this.notificationService.notification$
      .subscribe(n => {
        if (n) this.notifications.unshift(n);
      });

    this.unreadCountSub = this.notificationService.unreadCount$
      .subscribe(count => this.unreadNotificationCount = count);

    this.lastThreeSub = this.notificationService.lastThree$
      .subscribe(list => this.notifications = list);
    }

  }
  markAllAsRead(): void {
    if(this.currentLinkedAccount)
    this.notificationService.markAllAsRead(this.currentLinkedAccount.id);
  }
  isExsitingLinkedAccounts(): boolean {
    // Show the linked-accounts section whenever the user has at least one linked account —
    // not only when they've switched into one. A freshly linked (still pending) account has
    // no currentLinkedAccount yet, but must still appear in the dropdown.
    return this.currentLinkedAccount != null || (this.linkedAccounts?.length ?? 0) > 0;
  }

  // functions
  onSwitchAccount(account: LinkedAccount) {
    if (this.isCurrentAccount(account) || this.isSwitchingAccount) return;

    this.isSwitchingAccount = true;
    this.linkedAccountService.refreshLinkedAccount(account.id).subscribe({
      next: (data: AuthModel) => {
        this.isSwitchingAccount = false;

        this.localStorageService.set(
          LOCALSTORAGE_ENUM.CURRENT_LINKED_ACCOUNT,
          data.currentLinkedAccount ?? null
        );
        this.localStorageService.set(LOCALSTORAGE_ENUM.LINKED_ACCOUNTS, data.linkedAccounts ?? []);

        this.linkedAccounts = data.linkedAccounts ?? [];
        this.currentLinkedAccount = data.currentLinkedAccount ?? null;

        // Reload after navigating so the destination re-runs its resolvers, re-reads the new
        // current account, and re-establishes the notification connection for it.
        const navigation = this.currentLinkedAccount
          ? this.navigateBasedOnLinkedAccount(this.currentLinkedAccount)
          : this.router.navigate(['home-individual']);


        navigation.then(() => window.location.reload());
      },
      error: (err) => {
        this.isSwitchingAccount = false;
        console.error('Error switching linked account', err);
      },
    });
  }

  isCurrentAccount(account: LinkedAccount): boolean {
    return this.currentLinkedAccount ? this.currentLinkedAccount.id === account.id : false;
  }

  isSingleLinkedAccount(account: LinkedAccount | null): boolean | null {
    return this.currentLinkedAccount && this.linkedAccounts.length <= 1;
  }

  private loadLinkedAccountsFromStorage() {
    this.linkedAccounts = this.localStorageService.get(LOCALSTORAGE_ENUM.LINKED_ACCOUNTS);
    this.currentLinkedAccount = this.localStorageService.get(
      LOCALSTORAGE_ENUM.CURRENT_LINKED_ACCOUNT
    );
  }

  private navigateBasedOnLinkedAccount(account: LinkedAccount): Promise<boolean> {
    switch (account.statusId) {
      case LinkedAccountStatus.WAITING_FOR_LINKED:
      case LinkedAccountStatus.WAITING_FOR_INVOICE_PAYMENT:
      case LinkedAccountStatus.PENDING_COMPLETION_OF_REQUIREMENTS:
      case LinkedAccountStatus.CANCELED_ACCOUNT:
        return this.router.navigate([`home-account-pending/${account.id}`]);
      // case LinkedAccountStatus.CANCELED_ACCOUNT:
      //   return this.router.navigate(['home-individual']);
      case LinkedAccountStatus.LINKED_ACCOUNT:
        return this.router.navigate(['entity-home'], {
          queryParams: { refresh: Date.now() },
        });
      default:
        return this.router.navigate(['home-individual']);
    }
  }

  getName() {
    return this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH
      ? (this.localStorageService.get(LOCALSTORAGE_ENUM.FULLNAME) ?? '')
      : (this.localStorageService.get(LOCALSTORAGE_ENUM.FULLNAME_AR) ?? '');
  }

  getLanguageButtonText() {
    let lang: string = LANGUAGE_BUTTON_LABEL_ENUM.ENGLISH;
    if (this.translateService.currentLang === LANGUAGE_ENUM.ARABIC) {
      lang = LANGUAGE_BUTTON_LABEL_ENUM.ENGLISH;
    } else {
      lang = LANGUAGE_BUTTON_LABEL_ENUM.ARABIC;
    }
    return lang;
  }

  private setDirection(lang: string) {
    const dir = lang === 'ar' ? 'rtl' : 'ltr';
    this.document.documentElement.dir = dir;
    this.document.documentElement.lang = lang;
  }

  changeLanguage(lang: string) {
    this.isArabicLang = lang;
    this.setDirection(lang);
    this.languageService.setLanguage(lang);
    this.setdatepickerLanguage(lang);
  }

  toggleSideMenu() {
    this.sharedService.toggleSideMenu();
  }

  setdatepickerLanguage(lang: string): void {
    if (lang === 'ar') {
      this.primeNGConfig.setTranslation({
        firstDayOfWeek: 0,
        dayNames: ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'],
        dayNamesShort: ['أحد', 'اثن', 'ثلث', 'أرب', 'خمي', 'جمع', 'سبت'],
        dayNamesMin: ['ح', 'ن', 'ث', 'ر', 'خ', 'ج', 'س'],
        monthNames: [
          'يناير',
          'فبراير',
          'مارس',
          'أبريل',
          'مايو',
          'يونيو',
          'يوليو',
          'أغسطس',
          'سبتمبر',
          'أكتوبر',
          'نوفمبر',
          'ديسمبر',
        ],
        today: 'اليوم',
        clear: 'مسح',
        am: 'ص',
        pm: 'م',
        // Select component translations
        emptyFilterMessage: 'لا توجد نتائج',
        emptyMessage: 'لا توجد خيارات',
        emptySelectionMessage: 'لا يوجد عنصر محدد',
      });
      document.documentElement.lang = 'ar';
      document.documentElement.dir = 'rtl';
    } else {
      this.primeNGConfig.setTranslation({
        firstDayOfWeek: 0,
        dayNames: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        dayNamesShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
        dayNamesMin: ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'],
        monthNames: [
          'January',
          'February',
          'March',
          'April',
          'May',
          'June',
          'July',
          'August',
          'September',
          'October',
          'November',
          'December',
        ],
        today: 'Today',
        clear: 'Clear',
        am: 'AM',
        pm: 'PM',
        // Select component translations
        emptyFilterMessage: 'No results found',
        emptyMessage: 'No options available',
        emptySelectionMessage: 'No item selected',
      });
      document.documentElement.lang = 'en';
      document.documentElement.dir = 'ltr';
    }
  }

  goToHomeIndividual() {
    this.router.navigate(['home-individual']);
  }

  logout() {
    this.localStorageService.set(LOCALSTORAGE_ENUM.STILL_LOGED_IN, false);
    this.authService.logout().subscribe({
      next: () => {
        this.authService.clearSession();
        this.router.navigate(['login']);
      },
      error: () => this.localStorageService.set(LOCALSTORAGE_ENUM.STILL_LOGED_IN, true),
    });
  }

  goToChangePassword() {
    this.router.navigate(['change-password']);
  }

  goToEditProfile() {
    this.router.navigate(['edit-profile']);
  }

  goToProfile() {
    if (this.currentLinkedAccount) {
      const entityId = this.currentLinkedAccount.entityTypeId as ENTITIES_ENUM;
      if (
        entityId === ENTITIES_ENUM.EXHIBITION_AND_CONVENTION_COMPANIES ||
        entityId === ENTITIES_ENUM.PRIVATE_SECTOR_COMPANIES ||
        entityId === ENTITIES_ENUM.AUCTION_COMPANIES
      ) {
        this.router.navigate(['companies-profile']);
      } else if (entityId === ENTITIES_ENUM.HOSTING_VENUE) {
        this.router.navigate(['hosting-venues-profile']);
      } else if (entityId === ENTITIES_ENUM.SPEAKERS) {
        this.router.navigate(['speaker-profile']);
      } else if (entityId === ENTITIES_ENUM.GOVERNMENTAL_ORGANIZATION) {
        this.router.navigate(['government-profile']);
      } else if (entityId === ENTITIES_ENUM.PROFESSIONAL_SCIENTIFIC_HEALTH_ASSOCIATION) {
        this.router.navigate(['professional-scientific-profile']);
      } else if (entityId === ENTITIES_ENUM.CHARITABLE_ORGANIZATION) {
        this.router.navigate(['charitable-organization-profile']);
      }
       else if (entityId === ENTITIES_ENUM.TRAINING_CENTER) {
        this.router.navigate(['training-center-profile']);
      }
      else {
        this.router.navigate(['profile']);
      }
    } else {
      this.router.navigate(['profile']);
    }
  }
  getNotificationMessage(notification: NotificationAudit) {
    if (this.languageService.getCurrentLanguage() == LANGUAGE_ENUM.ARABIC)
      return `تم استلام طلبكم الخاص بترخيص ${notification.serviceAr}. رقم الطلب: ${notification.requestNumber}. الحالة الحالية: ${notification.statusAr}.`;
    else
      return `Your request for License of ${notification.serviceEn} has been received. Request Number: ${notification.requestNumber}. Current Status: ${notification.statusEn}.`;
  }
  ngOnDestroy(): void {
    if (this.routerSub)
      this.routerSub.unsubscribe();
    if (this.notificationSub)
      this.notificationSub.unsubscribe();
    if (this.unreadCountSub)
      this.unreadCountSub.unsubscribe();
    if (this.lastThreeSub)
      this.lastThreeSub.unsubscribe();
    this.notificationService.stopConnection();
  }
}
