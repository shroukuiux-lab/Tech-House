import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Title } from '@angular/platform-browser';
import { SERVICES, ServiceItem } from '../../data/tech-house.data';
import { CtaBandComponent } from '../../components/cta-band/cta-band';
import { ServiceCardComponent } from '../../components/service-card/service-card';
import {
  DarkHeroButton,
  DarkHeroSatellite,
  DarkPageHeroComponent,
} from '../../components/dark-page-hero/dark-page-hero';

interface ServiceWithReveal {
  service: ServiceItem;
  revealIndex: number;
}

@Component({
  selector: 'app-services-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DarkPageHeroComponent, ServiceCardComponent, CtaBandComponent],
  template: `
    <!-- 1. Shared Dark Page Hero -->
    <app-dark-page-hero
      headingId="srv-hero-title"
      title="الخدمات"
      intro="خدمات تسويق وبرمجة وذكاء اصطناعي يغطيها فريق واحد."
      [buttons]="heroButtons"
      icon="layers"
      artMode="constellation-6"
      [satellites]="heroSatellites"
    />

    <!-- 3. Services (Two Groups, Bento Grid) -->
    <div class="srv-catalog-section">
      <div class="srv-catalog-hex" aria-hidden="true"></div>

      <div class="th-container relative z-[1]">
        <div id="srv-catalog-panel" class="srv-catalog-panel">
          <!-- Group 1: Digital Marketing (7) -->
          <section
            class="srv-group"
            aria-labelledby="srv-group-marketing-title"
          >
              <header class="srv-group-header">
                <div class="th-editorial-eyebrow-row">
                  <span #dashRevealEl class="th-editorial-dash srv-dash-reveal" aria-hidden="true"></span>
                  <p class="th-editorial-eyebrow m-0">التسويق الرقمي</p>
                </div>
                <h2 id="srv-group-marketing-title" class="srv-group-title m-0">
                  {{ marketingCount() }} خدمات لنمو علامتك
                </h2>
              </header>

              <ul class="srv-bento-grid is-marketing">
                @for (entry of marketingEntries(); track entry.service.slug; let idx = $index) {
                  <li
                    #cardRevealEl
                    class="srv-bento-item srv-card-reveal"
                    [class.srv-span-4]="idx < 3"
                    [class.srv-span-6]="idx >= 3"
                    [style.--i]="entry.revealIndex"
                  >
                    <app-service-card
                      [service]="entry.service"
                      [variant]="idx < 3 ? 'standard' : 'wide'"
                    />
                  </li>
                }
              </ul>
            </section>

          <!-- Group 2: Tech & Programming (4) -->
          <section
            class="srv-group has-top-gap"
            aria-labelledby="srv-group-tech-title"
          >
              <header class="srv-group-header">
                <div class="th-editorial-eyebrow-row">
                  <span #dashRevealEl class="th-editorial-dash srv-dash-reveal" aria-hidden="true"></span>
                  <p class="th-editorial-eyebrow m-0">البرمجة والتقنية</p>
                </div>
                <h2 id="srv-group-tech-title" class="srv-group-title m-0">
                  {{ techCount() }} خدمات لبناء تقنيتك
                </h2>
              </header>

              <ul class="srv-bento-grid is-tech">
                @for (entry of techEntries(); track entry.service.slug) {
                  <li
                    #cardRevealEl
                    class="srv-bento-item srv-card-reveal"
                    [class.srv-bento-featured]="!!entry.service.featured"
                    [class.srv-bento-tech-row]="!entry.service.featured"
                    [style.--i]="entry.revealIndex"
                  >
                    <app-service-card
                      [service]="entry.service"
                      [variant]="entry.service.featured ? 'featured' : 'horizontal'"
                    />
                  </li>
                }
              </ul>
            </section>
        </div>
      </div>
    </div>

    <!-- 6. Existing CTA Band -->
    <app-cta-band />
  `,
})
export class ServicesPage {
  protected readonly heroButtons: DarkHeroButton[] = [
    { label: 'احجز موعدك', variant: 'primary', routerLink: '/اتصل-بنا' },
  ];

  protected readonly heroSatellites: DarkHeroSatellite[] = [
    { icon: 'palette', label: 'بناء الهوية' },
    { icon: 'seo', label: 'تحسين SEO' },
    { icon: 'megaphone', label: 'إعلانات ممولة' },
    { icon: 'browser', label: 'تطوير المواقع' },
    { icon: 'smartphone', label: 'تطبيقات الجوال' },
    { icon: 'chip', label: 'الذكاء الاصطناعي' },
  ];

  private readonly platformId = inject(PLATFORM_ID);
  private readonly titleSvc = inject(Title);

  private readonly cardRevealEls = viewChildren<ElementRef<HTMLElement>>('cardRevealEl');
  private readonly dashRevealEls = viewChildren<ElementRef<HTMLElement>>('dashRevealEl');

  private readonly allServices = SERVICES;
  private readonly marketingList = computed(() =>
    this.allServices.filter((s) => s.group === 'marketing'),
  );
  private readonly techList = computed(() =>
    this.allServices.filter((s) => s.group === 'tech'),
  );

  protected readonly marketingCount = computed(() => this.marketingList().length);
  protected readonly techCount = computed(() => this.techList().length);

  protected readonly marketingEntries = computed<ServiceWithReveal[]>(() =>
    this.marketingList().map((service, idx) => ({
      service,
      revealIndex: Math.min(idx, 8),
    })),
  );

  protected readonly techEntries = computed<ServiceWithReveal[]>(() =>
    this.techList().map((service, idx) => ({
      service,
      revealIndex: Math.min(idx, 8),
    })),
  );

  private readonly browserReady = signal(false);
  private isReducedMotion = false;

  constructor() {
    this.titleSvc.setTitle('الخدمات | بيت التكنولوجيا');

    // Observe cards and section dashes
    effect((onCleanup) => {
      if (!this.browserReady()) return;

      const cards = this.cardRevealEls().map((el) => el.nativeElement);
      const dashes = this.dashRevealEls().map((el) => el.nativeElement);

      if (this.isReducedMotion || typeof IntersectionObserver === 'undefined') {
        for (const el of cards) el.classList.add('is-revealed');
        for (const el of dashes) el.classList.add('is-drawn');
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const target = entry.target as HTMLElement;
            if (target.classList.contains('srv-dash-reveal')) {
              target.classList.add('is-drawn');
            } else {
              target.classList.add('is-revealed');
            }
            observer.unobserve(target);
          }
        },
        { threshold: 0.15 },
      );

      for (const el of cards) observer.observe(el);
      for (const el of dashes) observer.observe(el);

      onCleanup(() => observer.disconnect());
    });

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }

      this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.browserReady.set(true);
    });
  }
}
