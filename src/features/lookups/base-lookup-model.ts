export class BaseLookupModel {
  id?: number;
  nameAr?: string;
  name?: string;
  // Alias for compatibility with region-city-selector
  get lookupAr(): string | undefined {
    return this.nameAr;
  }
  get lookupEn(): string | undefined {
    return this.name;
  }
}

export class LookupTypeModel {
  id?: number;
  lookupAr?: string;
  lookupEn?: string;
  // Alias for compatibility with region-city-selector (cities)
  get subLookupAr(): string | undefined {
    return this.lookupAr;
  }
  get subLookupEn(): string | undefined {
    return this.lookupEn;
  }
}
