import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RevealDirective } from '../../directives/reveal.directive';
import {
  DarkHeroSatellite,
  DarkPageHeroComponent,
} from '../../components/dark-page-hero/dark-page-hero';
import { CtaBandComponent } from '../../components/cta-band/cta-band';

@Component({
  selector: 'app-privacy-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RevealDirective, DarkPageHeroComponent, CtaBandComponent],
  template: `
    <app-dark-page-hero
      headingId="privacy-hero-title"
      title="سياسة الخصوصية"
      intro="التزامنا بحماية بيانات عملائنا وزوار موقع بيت التكنولوجيا."
      icon="check"
      [satellites]="heroSatellites"
    />

    <section class="th-section">
      <div class="th-container">
        <div appReveal class="max-w-[48rem] flex flex-col gap-6">
          <div class="flex flex-col gap-2">
            <h2 class="th-h3 m-0">جمع البيانات واستخدامها</h2>
            <p class="th-body m-0" style="color: var(--text);">
              نجمع في شركة بيت التكنولوجيا البيانات التي تقدمها طوعاً عبر نموذج التواصل مثل الاسم الكامل، البريد الإلكتروني، رقم الجوال، وتفاصيل مشروعك لغرض الرد على استفساراتك وتقديم الاستشارات والخدمات المطلوبة.
            </p>
          </div>

          <div class="flex flex-col gap-2">
            <h2 class="th-h3 m-0">حماية المعلومات وعدم مشاركتها</h2>
            <p class="th-body m-0" style="color: var(--text);">
              نلتزم بالحفاظ على سرية بياناتك وعدم بيعها أو مشاركتها مع أي أطراف خارجية لأغراض تسويقية، مع تطبيق ضوابط الحماية التقنية والإدارية الملائمة داخل المملكة العربية السعودية.
            </p>
          </div>

          <div class="flex flex-col gap-2">
            <h2 class="th-h3 m-0">التواصل والاستفسارات</h2>
            <p class="th-body m-0" style="color: var(--text);">
              في حال رغبتك في تحديث بياناتك أو طلب حذفها أو الاستفسار عن سياسة الخصوصية، يمكنك مراسلتنا عبر البريد الإلكتروني الرسمي
              <a href="mailto:info@techhouseksa.com" class="font-semibold underline" style="color: var(--brand);">
                info&#64;techhouseksa.com
              </a>.
            </p>
          </div>
        </div>
      </div>
    </section>

    <app-cta-band />
  `,
})
export class PrivacyPage {
  protected readonly heroSatellites: DarkHeroSatellite[] = [
    { icon: 'document', label: 'جمع البيانات' },
    { icon: 'check', label: 'حماية المعلومات' },
    { icon: 'users', label: 'السرية التامة' },
    { icon: 'mail', label: 'تواصل مباشر' },
  ];
}
