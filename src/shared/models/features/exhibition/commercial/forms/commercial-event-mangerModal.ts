import { EventManagerModal } from "../../informative/forms/informativeEventManagerModal";

export class CommercialManagerModal extends EventManagerModal {

}
// export class CommercialManagerModal extends EventManagerModal {
//   declare commercialRegisterNumber: string;
//   declare companyName: string;

//   override buildForm() {
//     const form = super.buildForm();

//     delete form.replacementPhoneNumber;
//     delete form.fkEducationLevelId;

//     form.commercialRegisterNumber = [
//       this.commercialRegisterNumber,
//       [Validators.required],
//     ];

//     form.companyName = [
//       this.companyName,
//       [
//         Validators.required,
//         Validators.minLength(3),
//       ],
//     ];

//     return form;
//   }
// }
