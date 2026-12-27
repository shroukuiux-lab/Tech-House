import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CONFIG, SERVICES } from '../../data/tech-house.data';
import { BrandLogoComponent } from '../brand-logo/brand-logo';

interface FooterStat {
  id: string;
  target: number;
  label: string;
}

@Component({
  selector: 'app-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, BrandLogoComponent],
  template: `
    <footer
      #footerEl
      class="th-footer"
      [class.is-inview]="isInView()"
    >
      <!-- Decorative background layers (never intercept pointer events) -->
      <div class="th-footer__hex" aria-hidden="true"></div>
      <div class="th-footer__glow" aria-hidden="true"></div>
      <svg
        class="th-footer__circuit"
        viewBox="0 0 1280 420"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        <path
          d="M0 96 H220 L276 152 H490 L536 106 H760"
          stroke="#FFFFFF"
          stroke-width="1.25"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M1280 74 H1030 L962 142 H740"
          stroke="#FFFFFF"
          stroke-width="1.25"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M1280 286 H1068 L1012 230 H820 L780 270 H540"
          stroke="#FFFFFF"
          stroke-width="1.25"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M0 308 H196 L244 260 H420"
          stroke="#FFFFFF"
          stroke-width="1.25"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path
          d="M276 152 V222"
          stroke="#FFFFFF"
          stroke-width="1.25"
          stroke-linecap="round"
        />
        <path
          d="M962 142 V208"
          stroke="#FFFFFF"
          stroke-width="1.25"
          stroke-linecap="round"
        />
        <circle cx="490" cy="152" r="4" stroke="#FFFFFF" stroke-width="1.25" />
        <circle cx="760" cy="106" r="4" fill="#FFFFFF" />
        <circle cx="740" cy="142" r="4" stroke="#FFFFFF" stroke-width="1.25" />
        <circle cx="420" cy="260" r="4" fill="#FFFFFF" />
        <circle cx="540" cy="270" r="4" stroke="#FFFFFF" stroke-width="1.25" />
        <circle cx="276" cy="222" r="3.5" fill="#FFFFFF" />
        <circle cx="962" cy="208" r="3.5" fill="#FFFFFF" />
      </svg>

      <div class="th-footer__watermark" aria-hidden="true">TECHNOLOGY HOUSE</div>

      <div class="th-footer__inner">
        <!-- A. Brand row -->
        <div class="th-footer__brand-row th-footer__reveal" style="--reveal-i: 0;">
          <div class="th-footer__brand-info">
            <a
              routerLink="/"
              class="th-footer__logo-link"
              aria-label="بيت التكنولوجيا - الرئيسية"
            >
              <app-brand-logo variant="light" heightClass="h-auto" />
            </a>

            <p class="th-footer__tagline">
              نحن شريكك الحقيقي من البداية للنهاية، نقدم لك حلول مبتكرة، تقنيات حديثة ودعم مستمر لضمان أن كل خطوة نحو نجاحك الرقمي متقنة ومثمرة
            </p>
          </div>

          <div class="th-footer__stats" aria-label="أرقام بيت التكنولوجيا">
            @for (stat of stats; track stat.id; let idx = $index) {
              <div class="th-footer__stat">
                <span class="th-footer__stat-num" dir="ltr">
                  {{ statValues()[idx] }}
                </span>
                <span class="th-footer__stat-label">{{ stat.label }}</span>
              </div>
            }
          </div>
        </div>

        <hr class="th-footer__rule" aria-hidden="true" />

        <!-- B. Four columns -->
        <div class="th-footer__grid">
          <!-- Col 1: Services (11 links in two sub-columns) -->
          <div class="th-footer__col th-footer__reveal" style="--reveal-i: 1;">
            <h3 class="th-footer__heading">خدماتنا</h3>
            <nav aria-label="خدماتنا">
              <ul class="th-footer__list th-footer__list--services">
                @for (service of services; track service.slug) {
                  <li>
                    <a
                      [routerLink]="['/الخدمات', service.slug]"
                      class="th-footer__link"
                    >
                      <span class="th-footer__link-dot" aria-hidden="true"></span>
                      <span>{{ service.title }}</span>
                    </a>
                  </li>
                }
              </ul>
            </nav>
          </div>

          <!-- Col 2: Quick Links -->
          <div class="th-footer__col th-footer__reveal" style="--reveal-i: 2;">
            <h3 class="th-footer__heading">روابط سريعة</h3>
            <nav aria-label="روابط سريعة">
              <ul class="th-footer__list">
                <li>
                  <a routerLink="/من-نحن" class="th-footer__link">
                    <span class="th-footer__link-dot" aria-hidden="true"></span>
                    <span>من نحن</span>
                  </a>
                </li>
                <li>
                  <a routerLink="/المشاريع" class="th-footer__link">
                    <span class="th-footer__link-dot" aria-hidden="true"></span>
                    <span>المشاريع</span>
                  </a>
                </li>
                <li>
                  <a routerLink="/الوظائف" class="th-footer__link">
                    <span class="th-footer__link-dot" aria-hidden="true"></span>
                    <span>الوظائف</span>
                  </a>
                </li>
                <li>
                  <a routerLink="/المقالات" class="th-footer__link">
                    <span class="th-footer__link-dot" aria-hidden="true"></span>
                    <span>المقالات</span>
                  </a>
                </li>
                <li>
                  <a routerLink="/الخدمات" class="th-footer__link">
                    <span class="th-footer__link-dot" aria-hidden="true"></span>
                    <span>الخدمات</span>
                  </a>
                </li>
                <li>
                  <a routerLink="/اتصل-بنا" class="th-footer__link">
                    <span class="th-footer__link-dot" aria-hidden="true"></span>
                    <span>تواصل معنا</span>
                  </a>
                </li>
              </ul>
            </nav>
          </div>

          <!-- Col 3: Contact + Follow Us -->
          <div class="th-footer__col th-footer__reveal" style="--reveal-i: 3;">
            <h3 class="th-footer__heading">التواصل</h3>
            <ul class="th-footer__contact-list">
              <li>
                <a [href]="'tel:' + config.phone" class="th-footer__contact-row">
                  <span class="th-footer__contact-chip" aria-hidden="true">
                    <span class="material-icons th-footer__contact-icon">call</span>
                  </span>
                  <span dir="ltr" class="th-footer__bidi-isolate">{{ config.phone }}</span>
                </a>
              </li>
              <li>
                <a [href]="'mailto:' + config.email" class="th-footer__contact-row">
                  <span class="th-footer__contact-chip" aria-hidden="true">
                    <span class="material-icons th-footer__contact-icon">mail</span>
                  </span>
                  <span dir="ltr" class="th-footer__bidi-isolate">{{ config.email }}</span>
                </a>
              </li>
              <li>
                <a
                  [href]="config.addressLink"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="th-footer__contact-row"
                >
                  <span class="th-footer__contact-chip" aria-hidden="true">
                    <span class="material-icons th-footer__contact-icon">location_on</span>
                  </span>
                  <span>{{ config.address }}</span>
                </a>
              </li>
            </ul>

            <div class="th-footer__follow">
              <span class="th-footer__follow-label">تابعنا</span>
              <div class="th-footer__socials">
                <a
                  [href]="config.social.instagram"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                  class="th-footer__social-btn"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                  </svg>
                </a>
                <a
                  [href]="config.social.facebook"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                  class="th-footer__social-btn"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
                  </svg>
                </a>
                <a
                  [href]="config.social.linkedin"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  class="th-footer__social-btn"
                >
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
                    <rect width="4" height="12" x="2" y="9" />
                    <circle cx="4" cy="4" r="2" />
                  </svg>
                </a>
                <a
                  [href]="config.social.x"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="X"
                  class="th-footer__social-btn"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>

        <!-- C. Bottom bar -->
        <div class="th-footer__bottom">
          <div class="th-footer__copy">
            <span>جميع الحقوق محفوظة</span>
            <app-brand-logo
              variant="light"
              src="/assets/aistudio/TEH_V_2_e16b35a0.png"
              heightClass="h-8"
            />
            <span class="th-footer__year" dir="ltr">2026</span>
          </div>

          <div class="th-footer__bottom-end">
            <a routerLink="/سياسة-الخصوصية" class="th-footer__privacy-link">
              سياسة الخصوصية
            </a>

            <button
              type="button"
              class="th-footer__top-btn"
              [class.is-visible]="showBackToTop()"
              [attr.tabindex]="showBackToTop() ? 0 : -1"
              aria-label="العودة للأعلى"
              (click)="scrollToTop()"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2.25"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path d="M12 19V5" />
                <path d="m5 12 7-7 7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </footer>
  `,
})
export class FooterComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly footerEl = viewChild<ElementRef<HTMLElement>>('footerEl');

  protected readonly config = CONFIG;
  protected readonly services = SERVICES;
  protected readonly stats: FooterStat[] = [
    { id: 'years', target: 9, label: 'سنوات خبرة' },
    { id: 'clients', target: 20, label: 'عملاء سعداء' },
    { id: 'solutions', target: 100, label: 'حلول مبتكرة' },
  ];

  protected readonly statValues = signal<number[]>([9, 20, 100]);
  protected readonly isInView = signal(false);
  protected readonly showBackToTop = signal(false);

  private hasAnimated = false;
  private rafId: number | null = null;

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;

      const el = this.footerEl()?.nativeElement;
      const reduced = this.prefersReducedMotion();

      const updateScroll = () => {
        this.showBackToTop.set(window.scrollY > 600);
      };
      updateScroll();
      window.addEventListener('scroll', updateScroll, { passive: true });

      if (reduced || !el || typeof IntersectionObserver === 'undefined') {
        this.isInView.set(true);
        this.setFinalStats();
      } else {
        this.statValues.set([0, 0, 0]);
        const observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting && !this.hasAnimated) {
                this.isInView.set(true);
                this.animateStats();
                observer.unobserve(el);
              }
            }
          },
          { threshold: 0.05, rootMargin: '0px 0px -10% 0px' },
        );
        observer.observe(el);

        this.destroyRef.onDestroy(() => {
          observer.disconnect();
        });
      }

      this.destroyRef.onDestroy(() => {
        window.removeEventListener('scroll', updateScroll);
        if (this.rafId !== null) {
          cancelAnimationFrame(this.rafId);
        }
      });
    });
  }

  protected scrollToTop(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    window.scrollTo({
      top: 0,
      behavior: this.prefersReducedMotion() ? 'auto' : 'smooth',
    });
  }

  private prefersReducedMotion(): boolean {
    const el = this.footerEl()?.nativeElement;
    return (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      document.documentElement.classList.contains('no-motion') ||
      document.body.classList.contains('no-motion') ||
      Boolean(el?.closest('.no-motion'))
    );
  }

  private setFinalStats(): void {
    this.hasAnimated = true;
    this.statValues.set(this.stats.map((s) => s.target));
  }

  private animateStats(): void {
    if (this.hasAnimated) return;
    this.hasAnimated = true;

    const duration = 1200;
    const start = performance.now();
    const targets = this.stats.map((s) => s.target);

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // power2.out easing
      const eased = 1 - Math.pow(1 - t, 2);
      this.statValues.set(targets.map((val) => Math.round(val * eased)));

      if (t < 1) {
        this.rafId = requestAnimationFrame(tick);
      } else {
        this.setFinalStats();
      }
    };

    this.rafId = requestAnimationFrame(tick);
  }
}
