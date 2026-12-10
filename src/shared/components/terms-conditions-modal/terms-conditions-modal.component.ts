import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-terms-conditions-modal',
  imports: [CommonModule, TranslateModule],
  templateUrl: './terms-conditions-modal.component.html',
  styleUrl: './terms-conditions-modal.component.scss',
})
export class TermsConditionsModalComponent {
  private dialogRef = inject(MatDialogRef<TermsConditionsModalComponent>);
  private translateService = inject(TranslateService);
  data = inject(MAT_DIALOG_DATA);

  // Static terms and conditions content
  staticTermsContent = {
    ar: {
      title: 'الشروط والأحكام',
      description: 'يرجى قراءة الشروط والأحكام التالية بعناية قبل استخدام هذا الموقع أو التسجيل في أي من فعالياتنا.',
      terms: [
        {
          title: 'القبول',
          content: 'باستخدامك لهذا الموقع، فإنك توافق على الالتزام بهذه الشروط والأحكام وسياسات الخصوصية المعمول بها في المملكة العربية السعودية.'
        },
        {
          title: 'التسجيل والمشاركة',
          content: 'التسجيل في المعارض أو المؤتمرات من خلال الموقع يتطلب تقديم معلومات صحيحة وحديثة. تحتفظ إدارة الموقع بالحق في رفض أو إلغاء أي تسجيل مخالف.'
        },
        {
          title: 'الملكية الفكرية',
          content: 'جميع المحتويات المعروضة على الموقع (نصوص، صور، شعارات، إلخ) هي ملك للسم الجهة المنظمة ولا يجوز إعادة استخدامها بدون إذن مسبق.'
        },
        {
          title: 'السلوك العام',
          content: 'يُمنع استخدام الموقع لأي أغراض غير قانونية أو تحل بالآداب العامة أو تضر بالمستخدمين أو بالجهة المنظمة.'
        }
      ]
    },
    en: {
      title: 'Terms and Conditions',
      description: 'Please read the following terms and conditions carefully before using this website or registering for any of our events.',
      terms: [
        {
          title: 'Acceptance',
          content: 'By using this website, you agree to be bound by these terms and conditions and the privacy policies applicable in the Kingdom of Saudi Arabia.'
        },
        {
          title: 'Registration and Participation',
          content: 'Registering for exhibitions or conferences through this website requires providing accurate and up-to-date information. Website management reserves the right to refuse or cancel any non-compliant registration.'
        },
        {
          title: 'Intellectual Property',
          content: 'All content displayed on the website (texts, images, logos, etc.) is owned by the organizing entity and may not be reused without prior permission.'
        },
        {
          title: 'General Conduct',
          content: 'Using the website for any illegal purposes or those that violate public morals or harm users or the organizing entity is prohibited.'
        }
      ]
    }
  };

  getTermsContent() {
    const currentLang = this.translateService.currentLang || this.translateService.defaultLang;
    return currentLang === 'en' ? this.staticTermsContent.en : this.staticTermsContent.ar;
  }

  close(): void {
    this.dialogRef.close();
  }

  accept(): void {
    this.dialogRef.close(true);
  }
}