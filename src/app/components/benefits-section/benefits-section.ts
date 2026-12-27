import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  signal,
  viewChildren,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BENEFITS } from '../../data/tech-house.data';
import { EditorialSectionHeaderComponent } from '../editorial-section-header/editorial-section-header';

@Component({
  selector: 'app-benefits-section',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EditorialSectionHeaderComponent],
  template: `
    <section
      id="benefits"
      aria-labelledby="benefits-title"
      class="th-section benefits-section"
      style="background-color: var(--bg-soft);"
    >
      <!-- Faint SVG Hexagon Pattern in top-left corner (hexagons 4rem wide) -->
      <div class="benefits-hex-bg" aria-hidden="true">
        <svg class="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern
              id="benefits-hex-pattern"
              width="64"
              height="110"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M32 0L64 18.33V55L32 73.33L0 55V18.33ZM32 73.33V110"
                fill="none"
                stroke="#E6E6E6"
                stroke-opacity="0.6"
                stroke-width="1"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#benefits-hex-pattern)" />
        </svg>
      </div>

      <div class="th-container relative z-[1]">
        <div class="th-editorial-stack">
          <app-editorial-section-header
            headingId="benefits-title"
            eyebrow="المزايا"
            title="مزايا بيت التكنولوجيا"
            intro="ست ركائز تجعل شراكتنا مختلفة من الفكرة حتى النتيجة."
          />

          <ul class="benefits-grid">
            @for (item of benefits; track item.num; let idx = $index) {
              <li
                #benefitItemEl
                class="benefit-item"
                [class.is-revealed]="revealedItems()[idx]"
                [class.is-settled]="settledItems()[idx]"
                [style.--i]="idx > 8 ? 8 : idx"
                [attr.data-index]="idx"
              >
                <div class="benefit-item-inner">
                  <div class="benefit-rule" aria-hidden="true"></div>

                  <div class="benefit-body">
                    <div class="benefit-top-row">
                      <span class="benefit-icon" aria-hidden="true">
                        @switch (item.icon) {
                          @case ('award') {
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="1.6"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            >
                              <circle cx="12" cy="8" r="6" />
                              <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
                            </svg>
                          }
                          @case ('cpu') {
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="1.6"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            >
                              <rect x="4" y="4" width="16" height="16" rx="2" />
                              <rect x="9" y="9" width="6" height="6" rx="1" />
                              <path d="M15 2v2" />
                              <path d="M15 20v2" />
                              <path d="M2 15h2" />
                              <path d="M2 9h2" />
                              <path d="M20 15h2" />
                              <path d="M20 9h2" />
                              <path d="M9 2v2" />
                              <path d="M9 20v2" />
                            </svg>
                          }
                          @case ('shield-check') {
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="1.6"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            >
                              <path
                                d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"
                              />
                              <path d="m9 12 2 2 4-4" />
                            </svg>
                          }
                          @case ('handshake') {
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="1.6"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            >
                              <path d="m11 17 2 2a1 1 0 1 0 3-3" />
                              <path
                                d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4"
                              />
                              <path d="m21 3 1 11h-2" />
                              <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
                              <path d="M3 4h8" />
                            </svg>
                          }
                          @case ('lock') {
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="1.6"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            >
                              <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
                              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                            </svg>
                          }
                          @case ('lightbulb') {
                            <svg
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="1.6"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            >
                              <path
                                d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"
                              />
                              <path d="M9 18h6" />
                              <path d="M10 22h4" />
                            </svg>
                          }
                        }
                      </span>

                      <span class="benefit-num tabular-nums">{{ item.num }}</span>
                    </div>

                    <h3 class="benefit-title m-0">{{ item.title }}</h3>
                    <p class="benefit-desc m-0">{{ item.desc }}</p>
                  </div>
                </div>
              </li>
            }
          </ul>
        </div>
      </div>
    </section>
  `,
})
export class BenefitsSectionComponent {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly itemEls = viewChildren<ElementRef<HTMLElement>>('benefitItemEl');

  protected readonly benefits = BENEFITS;
  protected readonly revealedItems = signal<boolean[]>(BENEFITS.map(() => false));
  protected readonly settledItems = signal<boolean[]>(BENEFITS.map(() => false));

  private settleTimers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) {
        this.revealAllImmediate();
        return;
      }

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.revealAllImmediate();
        return;
      }

      const nodes = this.itemEls();
      if (!nodes.length || typeof IntersectionObserver === 'undefined') {
        this.revealAllImmediate();
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const target = entry.target as HTMLElement;
            const idx = Number(target.dataset['index'] ?? -1);
            if (idx >= 0) {
              this.revealItem(idx);
            }
            observer.unobserve(target);
          }
        },
        { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
      );

      for (const ref of nodes) {
        observer.observe(ref.nativeElement);
      }

      this.destroyRef.onDestroy(() => {
        observer.disconnect();
        for (const t of this.settleTimers) clearTimeout(t);
        this.settleTimers = [];
      });
    });
  }

  private revealAllImmediate(): void {
    this.revealedItems.set(BENEFITS.map(() => true));
    this.settledItems.set(BENEFITS.map(() => true));
  }

  private revealItem(idx: number): void {
    this.revealedItems.update((prev) => {
      const next = [...prev];
      next[idx] = true;
      return next;
    });

    const delayMs = Math.min(idx, 8) * 90 + 720;
    const t = setTimeout(() => {
      this.settledItems.update((prev) => {
        const next = [...prev];
        next[idx] = true;
        return next;
      });
    }, delayMs);
    this.settleTimers.push(t);
  }
}
