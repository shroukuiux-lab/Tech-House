import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CONFIG } from '../../data/tech-house.data';
import { RevealDirective } from '../../directives/reveal.directive';

export interface CtaBandPrimaryButton {
  label: string;
  routerLink?: string;
  href?: string;
  external?: boolean;
}

export interface CtaBandSecondaryButton {
  label: string;
  routerLink?: string;
  href?: string;
  external?: boolean;
  icon?: 'whatsapp';
}

@Component({
  selector: 'app-cta-band',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RevealDirective],
  template: `
    <section
      [attr.aria-labelledby]="headingId() || null"
      class="th-section pt-0"
    >
      <div class="th-container">
        <div
          #ctaBandRef
          appReveal
          class="cta-band px-6 py-12 md:px-14 md:py-16 text-center text-white"
          [class.is-drawn]="inView()"
        >
          <!-- z=0: Base gradient -->
          <div class="cta-layer cta-layer-base" aria-hidden="true"></div>

          <!-- z=1: Glow circles -->
          <div class="cta-layer cta-layer-glow" aria-hidden="true">
            <div class="cta-glow-tr"></div>
            <div class="cta-glow-bl"></div>
          </div>

          <!-- z=2: Masked Hexagon grid -->
          <div class="cta-layer cta-layer-hex" aria-hidden="true"></div>

          <!-- z=3: Masked Dot grid (lower half) -->
          <div class="cta-layer cta-layer-dots" aria-hidden="true"></div>

          <!-- z=4: House watermark (behind circuit art, hidden <1024px) -->
          <svg
            class="cta-house-watermark"
            viewBox="0 0 260 240"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M16 112 L130 22 L176 58 M204 80 L244 112 M36 96 V214 H224 V96"
              stroke="#ffffff"
              stroke-opacity="0.07"
              stroke-width="14"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <rect
              x="86"
              y="114"
              width="60"
              height="52"
              rx="4"
              stroke="#ffffff"
              stroke-opacity="0.07"
              stroke-width="14"
              stroke-linejoin="round"
            />
            <line
              x1="116"
              y1="114"
              x2="116"
              y2="166"
              stroke="#ffffff"
              stroke-opacity="0.07"
              stroke-width="14"
            />
          </svg>

          <!-- z=5: Circuit art (left, anchored bottom-left) -->
          <svg
            class="cta-circuit cta-circuit-left"
            viewBox="0 0 360 320"
            fill="none"
            aria-hidden="true"
          >
            <path
              class="cta-trace cta-trace-thin"
              pathLength="100"
              d="M0 290 H145 L220 215 V140 L275 85 H325"
              stroke="#ffffff"
              stroke-opacity="0.25"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              class="cta-trace cta-trace-1"
              pathLength="100"
              d="M0 250 H120 L170 200 H282"
              stroke="#ffffff"
              stroke-opacity="0.22"
              stroke-width="10"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              class="cta-trace cta-trace-2"
              pathLength="100"
              d="M0 170 H80 L130 120 H232"
              stroke="#ffffff"
              stroke-opacity="0.22"
              stroke-width="10"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              class="cta-trace cta-trace-3"
              pathLength="100"
              d="M0 90 H60 L100 50 H172"
              stroke="#ffffff"
              stroke-opacity="0.22"
              stroke-width="10"
              stroke-linecap="round"
              stroke-linejoin="round"
            />

            <g class="cta-node cta-node-1">
              <circle
                class="cta-node-ring cta-node-ring-1"
                cx="300"
                cy="200"
                r="18"
                stroke="#ffffff"
                stroke-width="10"
                fill="none"
              />
              <circle cx="300" cy="200" r="5" fill="#ffffff" fill-opacity="0.5" />
            </g>

            <g class="cta-node cta-node-2">
              <circle
                class="cta-node-ring cta-node-ring-2"
                cx="250"
                cy="120"
                r="18"
                stroke="#ffffff"
                stroke-width="10"
                fill="none"
              />
              <circle cx="250" cy="120" r="5" fill="#ffffff" fill-opacity="0.5" />
            </g>

            <g class="cta-node cta-node-3">
              <circle
                class="cta-node-ring cta-node-ring-3"
                cx="190"
                cy="50"
                r="18"
                stroke="#ffffff"
                stroke-width="10"
                fill="none"
              />
              <circle cx="190" cy="50" r="5" fill="#ffffff" fill-opacity="0.5" />
            </g>
          </svg>

          <!-- z=6: Circuit art (right, mirrored scale(-1,-1) top-right) -->
          <svg
            class="cta-circuit cta-circuit-right"
            viewBox="0 0 360 320"
            fill="none"
            aria-hidden="true"
          >
            <path
              class="cta-trace cta-trace-thin"
              pathLength="100"
              d="M0 290 H145 L220 215 V140 L275 85 H325"
              stroke="#ffffff"
              stroke-opacity="0.25"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              class="cta-trace cta-trace-1"
              pathLength="100"
              d="M0 250 H120 L170 200 H282"
              stroke="#ffffff"
              stroke-opacity="0.22"
              stroke-width="10"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              class="cta-trace cta-trace-2"
              pathLength="100"
              d="M0 170 H80 L130 120 H232"
              stroke="#ffffff"
              stroke-opacity="0.22"
              stroke-width="10"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <path
              class="cta-trace cta-trace-3"
              pathLength="100"
              d="M0 90 H60 L100 50 H172"
              stroke="#ffffff"
              stroke-opacity="0.22"
              stroke-width="10"
              stroke-linecap="round"
              stroke-linejoin="round"
            />

            <g class="cta-node cta-node-1">
              <circle
                class="cta-node-ring cta-node-ring-1"
                cx="300"
                cy="200"
                r="18"
                stroke="#ffffff"
                stroke-width="10"
                fill="none"
              />
              <circle cx="300" cy="200" r="5" fill="#ffffff" fill-opacity="0.5" />
            </g>

            <g class="cta-node cta-node-2">
              <circle
                class="cta-node-ring cta-node-ring-2"
                cx="250"
                cy="120"
                r="18"
                stroke="#ffffff"
                stroke-width="10"
                fill="none"
              />
              <circle cx="250" cy="120" r="5" fill="#ffffff" fill-opacity="0.5" />
            </g>

            <g class="cta-node cta-node-3">
              <circle
                class="cta-node-ring cta-node-ring-3"
                cx="190"
                cy="50"
                r="18"
                stroke="#ffffff"
                stroke-width="10"
                fill="none"
              />
              <circle cx="190" cy="50" r="5" fill="#ffffff" fill-opacity="0.5" />
            </g>
          </svg>

          <!-- Foreground content (above all pattern layers) -->
          <div class="cta-content relative flex flex-col items-center gap-6 max-w-[40rem] mx-auto">
            <h2
              [attr.id]="headingId() || null"
              class="text-white font-bold m-0 text-[1.75rem] sm:text-[2.125rem] lg:text-[2.5rem] leading-[1.3] [text-wrap:balance]"
            >
              {{ headline() }}
            </h2>
            @if (description()) {
              <p class="th-body m-0 text-white max-w-xl">
                {{ description() }}
              </p>
            }
            <div class="flex flex-wrap items-center justify-center gap-4 pt-2">
              @if (primary(); as pri) {
                @if (pri.routerLink) {
                  <a [routerLink]="pri.routerLink" class="th-btn cta-btn-primary">
                    <span>{{ pri.label }}</span>
                    <svg
                      class="th-arrow w-4 h-4 shrink-0"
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
                } @else if (pri.href) {
                  <a
                    [href]="pri.href"
                    [attr.target]="pri.external ? '_blank' : null"
                    [attr.rel]="pri.external ? 'noopener noreferrer' : null"
                    class="th-btn cta-btn-primary"
                  >
                    <span>{{ pri.label }}</span>
                    <svg
                      class="th-arrow w-4 h-4 shrink-0"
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
                } @else {
                  <button
                    type="button"
                    (click)="primaryClick.emit($event)"
                    class="th-btn cta-btn-primary"
                  >
                    <span>{{ pri.label }}</span>
                    <svg
                      class="th-arrow w-4 h-4 shrink-0"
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
                  </button>
                }
              }

              @if (secondary(); as sec) {
                @if (sec.routerLink) {
                  <a [routerLink]="sec.routerLink" class="th-btn cta-btn-secondary">
                    @if (sec.icon === 'whatsapp') {
                      <svg
                        class="w-[1.125rem] h-[1.125rem] shrink-0 text-white"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3s.75-2.12 1.01-2.41c.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .9 2.14.07.15.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.31.38-.44.51-.14.14-.3.3-.13.59.17.29.76 1.25 1.63 2.02 1.12.99 2.06 1.3 2.35 1.45.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
                      </svg>
                    }
                    <span>{{ sec.label }}</span>
                  </a>
                } @else if (sec.href) {
                  <a
                    [href]="sec.href"
                    [attr.target]="sec.external ? '_blank' : null"
                    [attr.rel]="sec.external ? 'noopener noreferrer' : null"
                    class="th-btn cta-btn-secondary"
                  >
                    @if (sec.icon === 'whatsapp') {
                      <svg
                        class="w-[1.125rem] h-[1.125rem] shrink-0 text-white"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3s.75-2.12 1.01-2.41c.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .9 2.14.07.15.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.31.38-.44.51-.14.14-.3.3-.13.59.17.29.76 1.25 1.63 2.02 1.12.99 2.06 1.3 2.35 1.45.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
                      </svg>
                    }
                    <span>{{ sec.label }}</span>
                  </a>
                } @else {
                  <button
                    type="button"
                    (click)="secondaryClick.emit($event)"
                    class="th-btn cta-btn-secondary"
                  >
                    @if (sec.icon === 'whatsapp') {
                      <svg
                        class="w-[1.125rem] h-[1.125rem] shrink-0 text-white"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                      >
                        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3s.75-2.12 1.01-2.41c.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .9 2.14.07.15.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.31.38-.44.51-.14.14-.3.3-.13.59.17.29.76 1.25 1.63 2.02 1.12.99 2.06 1.3 2.35 1.45.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
                      </svg>
                    }
                    <span>{{ sec.label }}</span>
                  </button>
                }
              }
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
})
export class CtaBandComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly ctaBandRef = viewChild<ElementRef<HTMLElement>>('ctaBandRef');

  readonly headingId = input<string | undefined>(undefined);
  readonly headline = input('لديك مشروع؟ اجعله ينطلق في عالم التكنولوجيا');
  readonly description = input(
    'احجز جلستك الاستشارية مع فريق بيت التكنولوجيا في الرياض لنرسم معاً خارطة الطريق التقنية والتسويقية الأنسب لنمو أعمالك.',
  );
  readonly primary = input<CtaBandPrimaryButton>({
    label: 'احجز موعدك',
    routerLink: '/اتصل-بنا',
  });
  readonly secondary = input<CtaBandSecondaryButton>({
    label: 'تواصل عبر واتساب',
    href: CONFIG.whatsapp,
    external: true,
    icon: 'whatsapp',
  });
  readonly primaryClick = output<Event>();
  readonly secondaryClick = output<Event>();

  protected readonly inView = signal(false);

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.inView.set(true);
        return;
      }

      const el = this.ctaBandRef()?.nativeElement;
      if (!el || typeof IntersectionObserver === 'undefined') {
        this.inView.set(true);
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
              this.inView.set(true);
              observer.disconnect();
              break;
            }
          }
        },
        { threshold: [0.3] },
      );

      observer.observe(el);
      this.destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
