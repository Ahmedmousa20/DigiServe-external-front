export class MeetingHostPlace {
  declare fkRegionId: number;
  declare fkCityId: number;
  declare fkLocationCategoryId: number;
  declare fkLocationId: number;

  declare numberRegions: number;
  declare amountOfRentedArea: number;

  declare hallIds: number[];

  constructor() {
    this.fkRegionId = 0;
    this.fkCityId = 0;
    this.fkLocationCategoryId = 0;
    this.fkLocationId = 0;

    this.numberRegions = 0;
    this.amountOfRentedArea = 0;

    this.hallIds = [];
  }
}
