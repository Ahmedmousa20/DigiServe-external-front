import { LANGUAGE_ENUM } from '@/enums/language-enum';
import { LanguageService } from '@/services/shared/language.service';
import { CommonModule } from '@angular/common';
import { Component, inject, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { AccordionModule } from 'primeng/accordion';
import { TableModule } from 'primeng/table';
import { AttachmentOneFilePreviewComponent } from '@shared/components/shared-components/attachment-one-file-preview/attachment-one-file-preview.component';
import { RegionService } from '@core/services/lookups/region.service';
import { LOOKUP_TYPE_ENUM } from '@core/enums/lookup-type-enum';

@Component({
  selector: 'app-summit-data-and-participant',
  imports: [TranslatePipe, AccordionModule, TableModule, CommonModule, AttachmentOneFilePreviewComponent],
  templateUrl: './summit-data-and-participant.component.html',
  styleUrl: './summit-data-and-participant.component.scss',
})
export class SummitDataAndParticipantComponent {
  @Input() data: any | null = null;
  targetEntityAr = '';
  targetEntityEn = '';
  languageService = inject(LanguageService);
  private lookupService = inject(RegionService);
  productTypes: any[] = [];
  consumptiveProducts: any[] = [];

  ngOnChanges() {
    this.setLookupsStrings();
    const products = Array.isArray(this.data?.accompanyingConsumptiveProducts)
      ? this.data.accompanyingConsumptiveProducts
      : [];
    const otherProduct = this.data?.otherProduct?.trim();
    this.consumptiveProducts = otherProduct ? [...products, { otherProduct }] : products;
  }

  ngOnInit() {
    // Saved consumptive products may only carry fkProductType, so names come from the lookup.
    if (this.consumptiveProducts.some((p: any) => !p?.productType && p?.fkProductType)) {
      this.lookupService
        .getLookupTypeId(LOOKUP_TYPE_ENUM.PRODUCT_TYPE)
        .subscribe((types: any) => (this.productTypes = types ?? []));
    }
  }

  setLookupsStrings() {
    this.targetEntityAr = (this.data?.summitTargetEntities ?? [])
      .map((x: any) => x?.targetEntity?.lookupAr)
      .filter(Boolean)
      .join(' + ');

    this.targetEntityEn = (this.data?.summitTargetEntities ?? [])
      .map((x: any) => x?.targetEntity?.lookupEn)
      .filter(Boolean)
      .join(' + ');
  }

  get targetEntityText(): string {
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? this.targetEntityAr
        : this.targetEntityEn) || '-'
    );
  }

  getProductTypeName(product: any): string {
    if (product?.otherProduct) return product.otherProduct;

    const lookup =
      product?.productType ?? this.productTypes.find((t) => t?.id === product?.fkProductType);
    return (
      (this.languageService.getCurrentLanguage() === LANGUAGE_ENUM.ARABIC
        ? lookup?.lookupAr
        : lookup?.lookupEn) || '-'
    );
  }
}
