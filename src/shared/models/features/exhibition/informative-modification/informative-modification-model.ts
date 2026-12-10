
import { Invoice } from '@features/payment/invoice';
import { userProfile } from "../../Login/Profile";
import { Service } from "../../workshop/workshop-details";

export class InformativeModificationModel {
  // Root modification fields
  declare informativeId: number;
  declare nameAr: string;
  declare nameEn: string;
  declare serviceNameEn: string;
  declare serviceNameAr: string;
  declare statusNameEn: string;
  declare statusNameAr: string;
  declare requestNumber: string;
  declare fkServiceId: number;
  declare service: Service;
  declare creationUser: userProfile;
  declare durationDays: number;
  declare assigneeName: string;
  declare assigneeNameAr: string;
  declare invoice: Invoice | null;
}