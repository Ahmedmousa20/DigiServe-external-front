import { Component, EventEmitter, inject, Input, OnInit, Output } from '@angular/core';
import { ControlContainer, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { TranslateModule } from '@ngx-translate/core';
import { GenericSelectComponent } from '@shared/generic-select/generic-select.component';
import { RegionService } from '@core/services/lookups/region.service';
 
enum OptionsTarget {
  Cities = 'cities',
}
@Component({
  selector: 'app-region-city-selector',
  standalone: true,
  imports: [GenericSelectComponent, ReactiveFormsModule, TranslateModule],
  templateUrl: './region-city-selector.component.html',
  styleUrl: './region-city-selector.component.scss',
})
export class RegionCitySelectorComponent implements OnInit {
  @Input() regionControlName: string = 'fkRegionId';
  @Input() cityControlName: string = 'fkCityId';
  @Input() regionLabel: string = 'INFORMATIVE.REGION';
  @Input() cityLabel: string = 'INFORMATIVE.CITY_PROVINCE';
  @Input() regionOptions: any[] = [];
  @Input() showLabels: boolean = true;
  @Input() required: boolean = true;
  @Input() useTranslation: boolean = true;
@Output() citiesChange = new EventEmitter<any[]>();
@Output() cities = new EventEmitter<any[]>();
  OptionsTarget = OptionsTarget

  parentForm!: FormGroup; 
  lookupService = inject(RegionService);

  constructor(private container: ControlContainer) {}

  ngOnInit() {
    this.parentForm = this.container.control as FormGroup;
        this.parentForm.get(this.regionControlName)?.valueChanges.subscribe((regionId) => {
      if (!regionId) {
        this.citiesChange.emit([]);
        return;
      }
    });
  
  }

  getCitiesByRegion = (regionId: number) => {
    return this.lookupService.getSubLookupByLookupId(regionId);
  };

 setOptionsData(target: string, options: any[]) {
    (this as any)[target] = options ;
    this.citiesChange.emit(options); 
  }

}
