import { LANGUAGE_ENUM } from '@core/enums/language-enum';
import { Service, SubServices } from '@shared/models/features/Master/Service/service';
import { ServiceService } from '@core/services/Master/Service/service.service';
import { SupportService } from '@core/services/Master/SupportService';
import { GlobalFileUploadService } from '@core/services/shared/file-upload.service';
import { LanguageService } from '@core/services/shared/language.service';
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, inject, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslateModule } from '@ngx-translate/core';
import { SpecifyEventTypeModalComponent } from './specify-event-type-modal/specify-event-type-modal.component';
import { MatDialog } from '@angular/material/dialog';
import { SERVICE_TYPE_ENUM } from '@core/enums/service-type-enum';
import { distinctUntilChanged, filter, map, switchMap } from 'rxjs';
import { ApplicantInboxRequestService } from '@core/services/services/applicantInboxRequest.service';
import { LICENSES_TYPES_ENUM } from '@core/enums/licenses-types-enum';

//#region  Description
// service
// subservice
//EntityType
// ServiceEntityType =>   subserviceId,EntityTypeId
//#endregion

@Component({
  selector: 'app-entity-home',
  imports: [CommonModule, TranslateModule],
  templateUrl: './entity-home.component.html',
  styleUrl: './entity-home.component.scss',
})
export class EntityHomeComponent implements OnInit {
  //#region variables
  EntityTypeLogined: any;
  fallbackUrl: string = '';
  list: Service[] = [];
  Services: Service[] = [];
  mainServices: Service[] = [];
  subservice: SubServices[] = [];
  entityTypes: any;
  supportServices?: SupportService[];
  currentInboxRequestsCount: number = 0;
  cd: any = inject(ChangeDetectorRef);
  //#endregion

  //#region injects
  activatedRoute = inject(ActivatedRoute);
  router = inject(Router);
  langService = inject(LanguageService);
  serviceService = inject(ServiceService);
  fileService: GlobalFileUploadService = inject(GlobalFileUploadService);
  applicantInboxRequestService: ApplicantInboxRequestService = inject(ApplicantInboxRequestService);
  //#endregion
  selectedServiceIndex = 0;
  getImageUrldata(iconPath: string): any {
    return this.fileService.showFile(iconPath);
  }
  GoToMyOrders() {
    this.router.navigate(['/my-orders']);
  }

  GoToSpecificRouteBasedOnServiceId(Subservice: SubServices) {
    if(Subservice.parentServiceId===LICENSES_TYPES_ENUM.CONFERENCES_LICENSE){
      this.openConferenceSubservicesChoicePopup();
    }
    
    this.serviceService.ServiceRoutes(Subservice);
  }

  FilteredSubseviceBasedOnEntityType() {
    //  Filter to only those that include fkEntityTypeId = 1
    this.subservice = this.subservice.filter(
      (sub: any) =>
        sub.serviceEntityTypes &&
        sub.serviceEntityTypes.some((et: any) => et.fkEntityTypeId === this.EntityTypeLogined)
    );
  }

  GetEntityTypesInOneArray() {
    // Flatten all serviceEntityTypes into one array
    this.entityTypes = this.subservice
      // Combines all nested arrays of serviceEntityTypes into one single flat array.
      .flatMap((sub: any) => sub.serviceEntityTypes || [])
      // Extracts only fkEntityTypeId .
      .map((et: any) => et.fkEntityTypeId);
  }

  getClickedLabel(ClickedLabel: any) {
    //Get all subservice inside clicked main service
    this.subservice = Array.isArray(ClickedLabel[0]) ? ClickedLabel[0] : ClickedLabel;
    this.FilteredSubseviceBasedOnEntityType();
    this.GetEntityTypesInOneArray();
  }

  SupportServiceByEntityTypeId() {
    this.serviceService
      .SupportServiceByEntityTypeId(this.EntityTypeLogined)
      .subscribe((res: SupportService | SupportService[]) => {
        // Normalize to array
        this.supportServices = Array.isArray(res) ? res : [res];
        console.log(this.supportServices);
      });
  }

  IsCurrentLangEnglish(): any {
    const isEnglish = this.langService.getCurrentLanguage() === LANGUAGE_ENUM.ENGLISH;
    return isEnglish;
  }

  ngOnInit() {
    const raw = localStorage.getItem('CURRENT_LINKED_ACCOUNT');
    if (!raw) return;
    const account = JSON.parse(raw); // now it's an object
    this.EntityTypeLogined = account.entityTypeId; // 1
    this.list = this.activatedRoute.snapshot.data['list']?.data;
    this.Services = this.list;
    // this.SupportServiceByEntityTypeId();
    this.getClickedLabel([this.Services[0].subServices]); //When Load Fetch The First Time Default Click On The First Main Service
    this.setCurrentOrderCount();
    this.listenOnAccountRefreshed();
  }
  dialogSize = {
    width: '100%',
    maxWidth: '1024px',
  };
  dialog = inject(MatDialog);
  openConferenceSubservicesChoicePopup(): void {
    const dialogRef = this.dialog.open(SpecifyEventTypeModalComponent as any, this.dialogSize);
    dialogRef.afterClosed().subscribe();
  }
  setCurrentOrderCount() {
    this.applicantInboxRequestService.getCurrentInboxRequestsCount().subscribe({
      next: (count) => (this.currentInboxRequestsCount = count),
      error: (err) => console.error(err),
    });
  }
  listenOnAccountRefreshed() {
    this.activatedRoute.queryParamMap
      .pipe(
        map((q) => q.get('refresh')),
        filter(Boolean),
        distinctUntilChanged(),
        switchMap(() => this.serviceService.ServiceWithItsSubservicesAndEntityType())
      )
      .subscribe({
        next: (res: any) => {
          this.Services = res.data;
          this.SupportServiceByEntityTypeId();
          this.applicantInboxRequestService.getCurrentInboxRequestsCount().subscribe({
            next: (count) => (this.currentInboxRequestsCount = count),
            error: (err) => console.error(err),
          });
          this.getClickedLabel([this.Services[0].subServices]);
          this.cd.detectChanges();
        },
        error: (err) => console.error(err),
      });
  }
}
