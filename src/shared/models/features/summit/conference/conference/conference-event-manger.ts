import { EventManagerModal } from "@shared/models/features/exhibition/informative/forms/informativeEventManagerModal";

export class ConferenceManagerModal extends EventManagerModal {

}
// export class ForumManagerModal extends EventManagerModal {
//   declare ForumRegisterNumber: string;
//   declare companyName: string;

//   override buildForm() {
//     const form = super.buildForm();

//     delete form.replacementPhoneNumber;
//     delete form.fkEducationLevelId;

//     form.ForumRegisterNumber = [
//       this.ForumRegisterNumber,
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
