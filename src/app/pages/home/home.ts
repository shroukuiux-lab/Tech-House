import {
  ChangeDetectionStrategy,
  Component,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  ARTICLES,
  ASSETS,
  CONFIG,
  MARQUEE_PHRASE,
  PROJECTS,
  SERVICES,
} from '../../data/tech-house.data';
import { RevealDirective } from '../../directives/reveal.directive';
import { SafeImgComponent } from '../../components/safe-img/safe-img';
import { SectionHeadingComponent } from '../../components/section-heading/section-heading';
import { LogoStripsComponent } from '../../components/logo-strips/logo-strips';
import { StatsCounterComponent } from '../../components/stats-counter/stats-counter';
import { ComparisonBlockComponent } from '../../components/comparison-block/comparison-block';
import { AiSpotlightComponent } from '../../components/ai-spotlight/ai-spotlight';
import { CtaBandComponent } from '../../components/cta-band/cta-band';
import { ContactSectionComponent } from '../../components/contact-section/contact-section';
import { HeroStageComponent } from '../../components/hero-stage/hero-stage';
import { WorkCardComponent } from '../../components/work-card/work-card';
import { ServiceCardComponent } from '../../components/service-card/service-card';
import { TestimonialsDeckComponent } from '../../components/testimonials-deck/testimonials-deck';

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    RevealDirective,
    SafeImgComponent,
    SectionHeadingComponent,
    LogoStripsComponent,
    StatsCounterComponent,
    ComparisonBlockComponent,
    AiSpotlightComponent,
    CtaBandComponent,
    ContactSectionComponent,
    HeroStageComponent,
    WorkCardComponent,
    ServiceCardComponent,
    TestimonialsDeckComponent,
  ],
  template: `
    <!-- H1. Hero -->
    <section
      class="home-hero relative overflow-hidden pb-14 md:pb-20 lg:pb-24"
      style="background: radial-gradient(circle at 15% 20%, rgba(237, 41, 36, 0.08), transparent 45%), #FFFFFF;"
    >
      <div class="th-container">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <!-- Right column (RTL): Text & Actions -->
          <div class="lg:col-span-6 flex flex-col gap-6">
            <p class="th-eyebrow m-0">شركة برمجيات وتسويق رقمي في السعودية</p>

            <h1 class="th-h1 m-0">ابتكارات تسويقية رقمية تصنع الفرق لشركتك.</h1>

            <p class="th-body m-0 max-w-xl" style="color: var(--muted);">
              بخبرة تتجاوز 8 سنوات في السوق السعودي، وشراكات مع أبرز العلامات التجارية في المملكة.
            </p>

            <div class="flex flex-wrap items-center gap-4 pt-1">
              <a routerLink="/اتصل-بنا" class="th-btn th-btn-primary">
                <span>احجز استشارتك المجانية</span>
                <svg
                  class="th-arrow w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                >
                  <path d="M19 12H5" />
                  <path d="m12 19-7-7 7-7" />
                </svg>
              </a>
            </div>
          </div>

          <!-- Left column (RTL): Layered Hero Showcase Stage -->
          <div class="lg:col-span-6">
            <app-hero-stage />
          </div>
        </div>
      </div>
    </section>

    <!-- H2. Marquee Strip -->
    <section
      class="h-[3.5rem] flex items-center text-white overflow-hidden"
      style="background-color: var(--ink);"
      aria-label="شعار بيت التكنولوجيا"
    >
      <div class="th-marquee-wrap">
        <div class="th-marquee-track th-marquee-rtl items-center">
          @for (seq of [0, 1]; track seq) {
            <div class="flex items-center" [class.th-marquee-duplicate]="seq === 1">
              @for (item of marqueeItems; track $index) {
                <div class="inline-flex items-center gap-4 px-5 whitespace-nowrap">
                  <span class="text-sm sm:text-base font-semibold text-white">{{ marqueePhrase }}</span>
                  <span
                    class="w-2 h-2 rounded-full shrink-0"
                    style="background-color: var(--brand);"
                    aria-hidden="true"
                  ></span>
                </div>
              }
            </div>
          }
        </div>
      </div>
    </section>

    <!-- H4. About Us (--bg-soft) -->
    <section class="th-section" style="background-color: var(--bg-soft);">
      <div class="th-container">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <!-- Text column on Right (RTL start) -->
          <div appReveal class="lg:col-span-6 flex flex-col gap-6">
            <app-section-heading title="من نحن" />

            <p class="th-body m-0" style="color: var(--text);">
              شركة برمجيات وتسويق رقمي في السعودية، نقدم حلولًا مبتكرة وخدمات رقمية تشمل تصميم المواقع الإلكترونية، وتحسين محركات البحث، وتطوير تطبيقات الجوال، وحلول الذكاء الاصطناعي، والتسويق عبر المؤثرين والمشاهير، وإدارة وسائل التواصل الاجتماعي، وقد حققنا توسعًا كبيرًا مع عملائنا في المملكة العربية السعودية.
            </p>

            <app-stats-counter />

            <div class="pt-1">
              <a routerLink="/من-نحن" class="th-btn th-btn-primary">
                <span>معرفة المزيد</span>
                <svg
                  class="th-arrow w-4 h-4 shrink-0"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                  aria-hidden="true"
                >
                  <path d="M19 12H5" />
                  <path d="m12 19-7-7 7-7" />
                </svg>
              </a>
            </div>
          </div>

          <!-- Image column on Left (RTL end) -->
          <div appReveal [appRevealIndex]="1" class="lg:col-span-6">
            <div
              class="overflow-hidden rounded-[1.25rem] border aspect-[4/3] bg-white"
              style="border-color: var(--border); box-shadow: var(--shadow-card);"
            >
              <app-safe-img
                [src]="assets.about"
                alt="فريق بيت التكنولوجيا في الرياض"
              />
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Partners Logo Grid -->
    <app-logo-strips show="partners" [patterned]="true" />

    <!-- H5. Why Tech House (Comparison Table) -->
    <app-comparison-block [patterned]="true" />

    <!-- H6. Services (6 cards grid) -->
    <section class="th-section" style="background-color: var(--bg-soft);">
      <div class="th-container">
        <div class="flex flex-col gap-10">
          <div appReveal>
            <app-section-heading
              title="ما نقدمه"
              subtitle="العديد من المجالات يغطيها فريق واحد، من الاستشارة حتى التشغيل والدعم."
              actionLabel="خدمات اكثر"
              actionRoute="/الخدمات"
              [hideActionOnMobile]="true"
            />
          </div>

          <ul class="service-cards-grid home-services-scroll">
            @for (service of homeServices; track service.slug; let idx = $index) {
              <li
                class="service-cards-grid__item"
                appReveal
                [appRevealIndex]="idx"
              >
                <app-service-card [service]="service" />
              </li>
            }
          </ul>
        </div>

        <div class="more-link--bottom" appReveal [appRevealIndex]="homeServices.length">
          @if (homeServices.length < totalServices) {
            <p class="th-section-more-count hidden-on-mobile-count" aria-hidden="true">
              عرض {{ homeServices.length }} من {{ totalServices }} خدمة
            </p>
          }
          <a routerLink="/الخدمات" class="th-more-btn">
            <span>خدمات اكثر</span>
            <svg
              class="more-link-arrow"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
          </a>
        </div>
      </div>
    </section>

    <!-- H7. AI Spotlight -->
    <app-ai-spotlight />

    <!-- H8. Projects (2 Oxira-style work cards on Home) -->
    <section class="th-section">
      <div class="th-container">
        <div class="flex flex-col gap-10">
          <div appReveal>
            <app-section-heading
              title="من أعمالنا"
              subtitle="نماذج من المواقع والمنصات التي صممناها ونفذناها لعملائنا."
              actionLabel="كل الأعمال"
              actionRoute="/المشاريع"
              [hideActionOnMobile]="true"
            />
          </div>

          <div class="work-grid home-work-scroll">
            @for (project of homeProjects; track project.slug; let idx = $index) {
              <app-work-card [project]="project" [index]="idx" headingLevel="h3" />
            }
          </div>
        </div>

        <div class="more-link--bottom" appReveal [appRevealIndex]="homeProjects.length">
          @if (homeProjects.length < totalProjects) {
            <p class="th-section-more-count hidden-on-mobile-count" aria-hidden="true">
              عرض {{ homeProjects.length }} من {{ totalProjects }} مشاريع
            </p>
          }
          <a routerLink="/المشاريع" class="th-more-btn">
            <span>كل الأعمال</span>
            <svg
              class="more-link-arrow"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
          </a>
        </div>
      </div>
    </section>

    <!-- Clients Logo Grid -->
    <app-logo-strips show="clients" />

    <!-- H9. Testimonials Stacked-Deck Carousel -->
    <section
      class="testimonials-section"
      aria-labelledby="testimonials-heading"
    >
      <div class="th-container">
        <div appReveal>
          <app-section-heading headingId="testimonials-heading" title="اراء العملاء" />
        </div>

        <app-testimonials-deck />
      </div>
    </section>

    <!-- H10. Articles -->
    <section class="th-section">
      <div class="th-container">
        <div class="flex flex-col gap-10">
          <div appReveal>
            <app-section-heading
              title="المقالات"
              actionLabel="مقالات اكثر"
              actionRoute="/المقالات"
              [hideActionOnMobile]="true"
            />
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 home-articles-scroll">
            @for (article of articles; track article.slug; let idx = $index) {
              <a
                [routerLink]="['/المقالات', article.slug]"
                appReveal
                [appRevealIndex]="idx"
                class="home-articles-scroll__item th-card th-card-hover overflow-hidden flex flex-col group"
              >
                <!-- Article image -->
                <div
                  class="aspect-[16/10] overflow-hidden border-b relative"
                  style="background-color: var(--bg-soft); border-color: var(--border);"
                >
                  <app-safe-img
                    [src]="article.image"
                    [alt]="article.imageAlt"
                    imgClass="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div class="p-6 flex flex-col gap-3 flex-1 justify-between">
                  <div class="flex flex-col gap-2">
                    <div class="flex items-center gap-2 th-small" style="color: var(--muted);">
                      <span>{{ article.date }}</span>
                      <span aria-hidden="true">·</span>
                      <span>{{ article.readTime }}</span>
                    </div>
                    <h3 class="th-h3 m-0 text-xl leading-snug transition-colors group-hover:text-[var(--brand)]">
                      {{ article.title }}
                    </h3>
                  </div>

                  <span class="inline-flex items-center gap-1.5 text-sm font-semibold pt-2" style="color: var(--brand);">
                    <span>اقرأ المقال</span>
                    <svg
                      class="w-4 h-4 transition-transform duration-150 group-hover:-translate-x-1"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="2"
                      aria-hidden="true"
                    >
                      <path d="M19 12H5" />
                      <path d="m12 19-7-7 7-7" />
                    </svg>
                  </span>
                </div>
              </a>
            }
          </div>
        </div>

        <div class="more-link--bottom" appReveal [appRevealIndex]="articles.length">
          @if (articles.length < totalArticles) {
            <p class="th-section-more-count" aria-hidden="true">
              عرض {{ articles.length }} من {{ totalArticles }} مقالات
            </p>
          }
          <a routerLink="/المقالات" class="th-more-btn">
            <span>مقالات اكثر</span>
            <svg
              class="more-link-arrow"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              aria-hidden="true"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
          </a>
        </div>
      </div>
    </section>

    <!-- H11. CTA Band -->
    <app-cta-band />

    <!-- H12. Contact Us + Map -->
    <app-contact-section />
  `,
})
export class HomePage {
  protected readonly assets = ASSETS;
  protected readonly config = CONFIG;
  protected readonly totalServices = SERVICES.length;
  protected readonly totalProjects = PROJECTS.length;
  protected readonly totalArticles = ARTICLES.length;
  protected readonly homeServices = SERVICES.slice(0, 6);
  protected readonly homeProjects = PROJECTS.slice(0, 2);
  protected readonly articles = ARTICLES;
  protected readonly marqueePhrase = MARQUEE_PHRASE;
  protected readonly marqueeItems = Array.from({ length: 10 }, (_, i) => i);
}
