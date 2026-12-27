import { ChangeDetectionStrategy, Component } from '@angular/core';
import { ASSETS } from '../../data/tech-house.data';
import { RevealDirective } from '../../directives/reveal.directive';
import {
  DarkHeroSatellite,
  DarkPageHeroComponent,
} from '../../components/dark-page-hero/dark-page-hero';
import { SafeImgComponent } from '../../components/safe-img/safe-img';
import { StatsCounterComponent } from '../../components/stats-counter/stats-counter';
import { SectionHeadingComponent } from '../../components/section-heading/section-heading';
import { BenefitsSectionComponent } from '../../components/benefits-section/benefits-section';
import { ProcessSectionComponent } from '../../components/process-section/process-section';
import { LogoStripsComponent } from '../../components/logo-strips/logo-strips';
import { CtaBandComponent } from '../../components/cta-band/cta-band';

@Component({
  selector: 'app-about-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RevealDirective,
    DarkPageHeroComponent,
    SafeImgComponent,
    StatsCounterComponent,
    SectionHeadingComponent,
    BenefitsSectionComponent,
    ProcessSectionComponent,
    LogoStripsComponent,
    CtaBandComponent,
  ],
  template: `
    <app-dark-page-hero
      headingId="about-hero-title"
      title="من نحن"
      intro="شركة برمجيات وتسويق رقمي في السعودية، نجمع الخبرة التقنية والرؤية التسويقية في فريق واحد."
      icon="house"
      centerImage="/assets/aistudio/TEH_V_2_e16b35a0.png"
      centerImageAlt="بيت التكنولوجيا - Technology House"
      [satellites]="heroSatellites"
    />

    <!-- About Copy + Image + Stats -->
    <section class="th-section">
      <div class="th-container flex flex-col gap-12">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div appReveal class="lg:col-span-6 flex flex-col gap-6">
            <app-section-heading
              eyebrow="بيت التكنولوجيا"
              title="شريكك نحو النجاح الرقمي في المملكة"
            />
            <p class="th-body m-0" style="color: var(--text);">
              شركة برمجيات وتسويق رقمي في السعودية، نقدم حلولًا مبتكرة وخدمات رقمية تشمل تصميم المواقع الإلكترونية، وتحسين محركات البحث، وتطوير تطبيقات الجوال، وحلول الذكاء الاصطناعي، والتسويق عبر المؤثرين والمشاهير، وإدارة وسائل التواصل الاجتماعي، وقد حققنا توسعًا كبيرًا مع عملائنا في المملكة العربية السعودية.
            </p>
            <app-stats-counter />
          </div>

          <div appReveal [appRevealIndex]="1" class="lg:col-span-6">
            <div
              class="overflow-hidden rounded-[1.25rem] border aspect-[4/3] bg-white"
              style="border-color: var(--border); box-shadow: var(--shadow-card);"
            >
              <app-safe-img [src]="assets.about" alt="فريق العمل في بيت التكنولوجيا" />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Benefits Section (مزايا بيت التكنولوجيا) -->
    <app-benefits-section />

    <!-- Process Section (كيف نعمل) -->
    <app-process-section />

    <!-- Logo Strips -->
    <div class="border-t" style="border-color: var(--border);">
      <app-logo-strips />
    </div>

    <!-- CTA Band -->
    <app-cta-band />
  `,
})
export class AboutPage {
  protected readonly assets = ASSETS;

  protected readonly heroSatellites: DarkHeroSatellite[] = [
    { icon: 'award', label: '+8 سنوات خبرة' },
    { icon: 'users', label: 'فريق واحد' },
    { icon: 'map-pin', label: 'الرياض' },
    { icon: 'code', label: 'برمجة وتسويق' },
  ];
}
