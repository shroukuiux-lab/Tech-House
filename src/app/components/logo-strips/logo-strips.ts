import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  inject,
  input,
  signal,
  viewChildren,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CONFIG, PLACEHOLDER_LOGOS } from '../../data/tech-house.data';
import { RevealDirective } from '../../directives/reveal.directive';
import { SectionHeadingComponent } from '../section-heading/section-heading';

@Component({
  selector: 'app-logo-strips',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RevealDirective, SectionHeadingComponent],
  template: `
    <section
      class="logo-section"
      [class.th-tech-band]="patterned()"
      [class.th-tech-band--partners]="patterned()"
    >
      @if (patterned()) {
        <div class="th-tech-band__hex" aria-hidden="true"></div>
        <svg
          class="th-tech-band__circuit th-tech-band__circuit--right"
          viewBox="0 0 280 220"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M280 42 H214 L184 72 H122"
            stroke="#1A1A1A"
            stroke-opacity="0.1"
            stroke-width="1.25"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M280 112 H200 L166 146 H92"
            stroke="#1A1A1A"
            stroke-opacity="0.08"
            stroke-width="1.25"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M280 176 H226 L196 146"
            stroke="#ED2924"
            stroke-opacity="0.24"
            stroke-width="1.25"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <circle cx="122" cy="72" r="3.5" fill="#FFFFFF" stroke="#1A1A1A" stroke-opacity="0.22" stroke-width="1.25" />
          <circle cx="184" cy="72" r="2.25" fill="#ED2924" fill-opacity="0.38" />
          <circle cx="92" cy="146" r="3.5" fill="#FFFFFF" stroke="#ED2924" stroke-opacity="0.45" stroke-width="1.25" />
          <circle cx="92" cy="146" r="1.4" fill="#ED2924" fill-opacity="0.55" />
          <circle cx="196" cy="146" r="2.5" fill="#1A1A1A" fill-opacity="0.14" />
        </svg>
        <svg
          class="th-tech-band__circuit th-tech-band__circuit--left"
          viewBox="0 0 280 220"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M280 54 H210 L178 86 H112"
            stroke="#1A1A1A"
            stroke-opacity="0.1"
            stroke-width="1.25"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M280 128 H196 L168 100 H134"
            stroke="#ED2924"
            stroke-opacity="0.22"
            stroke-width="1.25"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <path
            d="M280 174 H216 L186 144 H116"
            stroke="#1A1A1A"
            stroke-opacity="0.08"
            stroke-width="1.25"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
          <circle cx="112" cy="86" r="3.5" fill="#FFFFFF" stroke="#1A1A1A" stroke-opacity="0.2" stroke-width="1.25" />
          <circle cx="134" cy="100" r="3.5" fill="#FFFFFF" stroke="#ED2924" stroke-opacity="0.42" stroke-width="1.25" />
          <circle cx="134" cy="100" r="1.4" fill="#ED2924" fill-opacity="0.5" />
          <circle cx="116" cy="144" r="2.5" fill="#1A1A1A" fill-opacity="0.16" />
        </svg>
      }
      <div class="th-container flex flex-col gap-[3rem] relative z-[1]">
        @if (show() !== 'clients') {
          <!-- Partners Block -->
          <div class="flex flex-col gap-6">
            <div appReveal>
              <app-section-heading title="شركاؤنا" [centered]="true" />
            </div>

            @if (hasPartnerLogos) {
              <div class="clients-marquee-wrap" aria-label="شركاؤنا">
                <div class="clients-marquee-track partners-marquee-track">
                  @for (seq of [0, 1]; track seq) {
                    <div
                      class="clients-marquee-group"
                      [class.clients-marquee-dup]="seq === 1"
                      [attr.role]="seq === 0 ? 'list' : null"
                      [attr.aria-hidden]="seq === 1 ? 'true' : null"
                    >
                      @for (rep of [0, 1, 2]; track rep) {
                        @for (logo of partnerItems; track logo.src; let idx = $index) {
                          @if (!failedMap()['p-' + idx]) {
                            <img
                              class="clients-marquee-logo"
                              [class.clients-marquee-dup]="rep > 0"
                              [attr.role]="seq === 0 && rep === 0 ? 'listitem' : null"
                              [attr.tabindex]="seq === 0 && rep === 0 ? 0 : -1"
                              [attr.aria-hidden]="seq === 0 && rep === 0 ? null : 'true'"
                              [src]="logo.src"
                              [alt]="seq === 0 && rep === 0 ? logo.alt : ''"
                              [attr.aria-label]="seq === 0 && rep === 0 ? logo.alt : null"
                              referrerpolicy="no-referrer"
                              (error)="markFailed('p-' + idx)"
                            />
                          } @else {
                            <span
                              class="clients-marquee-fallback"
                              [class.clients-marquee-dup]="rep > 0"
                              [attr.role]="seq === 0 && rep === 0 ? 'listitem' : null"
                              [attr.tabindex]="seq === 0 && rep === 0 ? 0 : -1"
                              [attr.aria-hidden]="seq === 0 && rep === 0 ? null : 'true'"
                            >
                              {{ logo.alt }}
                            </span>
                          }
                        }
                      }
                    </div>
                  }
                </div>
              </div>
            } @else {
              <div #logoGrid appReveal class="logo-grid" role="list" aria-label="شركاؤنا">
                <!-- PLACEHOLDER: 8 frameless partner logo placeholders until CONFIG.partnerLogos is populated -->
                @for (item of placeholders; track item.id; let idx = $index) {
                  <span
                    role="listitem"
                    tabindex="0"
                    [style.--i]="cappedIndex(idx)"
                    class="logo-item logo-placeholder tabular-nums"
                    [attr.aria-label]="'شريك ' + item.id"
                  >
                    شريك {{ item.id }}
                  </span>
                }
              </div>
            }
          </div>
        }

        @if (show() !== 'partners') {
          <!-- Clients Block (Slow Auto-Sliding Marquee) -->
          <div class="flex flex-col gap-6">
            <div appReveal>
              <app-section-heading title="عملاؤنا" [centered]="true" />
            </div>

            @if (hasClientLogos) {
              <div class="clients-marquee-wrap" aria-label="عملاؤنا">
                <div class="clients-marquee-track">
                  @for (seq of [0, 1]; track seq) {
                    <div
                      class="clients-marquee-group"
                      [class.clients-marquee-dup]="seq === 1"
                      [attr.role]="seq === 0 ? 'list' : null"
                      [attr.aria-hidden]="seq === 1 ? 'true' : null"
                    >
                      @for (logo of clientItems; track logo.src; let idx = $index) {
                        @if (!failedMap()['c-' + idx]) {
                          <img
                            class="clients-marquee-logo"
                            [attr.role]="seq === 0 ? 'listitem' : null"
                            [attr.tabindex]="seq === 0 ? 0 : -1"
                            [src]="logo.src"
                            [alt]="seq === 0 ? logo.alt : ''"
                            [attr.aria-label]="seq === 0 ? logo.alt : null"
                            referrerpolicy="no-referrer"
                            (error)="markFailed('c-' + idx)"
                          />
                        } @else {
                          <span
                            class="clients-marquee-fallback"
                            [attr.role]="seq === 0 ? 'listitem' : null"
                            [attr.tabindex]="seq === 0 ? 0 : -1"
                          >
                            {{ logo.alt }}
                          </span>
                        }
                      }
                    </div>
                  }
                </div>
              </div>
            } @else {
              <div #logoGrid appReveal class="logo-grid" role="list" aria-label="عملاؤنا">
                <!-- PLACEHOLDER: 8 frameless client logo placeholders until CONFIG.clientLogos is populated -->
                @for (item of placeholders; track item.id; let idx = $index) {
                  <span
                    role="listitem"
                    tabindex="0"
                    [style.--i]="cappedIndex(idx)"
                    class="logo-item logo-placeholder tabular-nums"
                    [attr.aria-label]="'عميل ' + item.id"
                  >
                    عميل {{ item.id }}
                  </span>
                }
              </div>
            }
          </div>
        }
      </div>
    </section>
  `,
})
export class LogoStripsComponent {
  readonly show = input<'both' | 'partners' | 'clients'>('both');
  readonly patterned = input<boolean>(false);

  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly logoGrids = viewChildren<ElementRef<HTMLElement>>('logoGrid');

  protected readonly partnerItems = CONFIG.partnerLogos;
  protected readonly clientItems = CONFIG.clientLogos;
  protected readonly hasPartnerLogos = CONFIG.partnerLogos.length > 0;
  protected readonly hasClientLogos = CONFIG.clientLogos.length > 0;
  protected readonly placeholders = PLACEHOLDER_LOGOS;
  protected readonly failedMap = signal<Record<string, boolean>>({});

  private timers: ReturnType<typeof setTimeout>[] = [];

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      const grids = this.logoGrids();
      if (!grids.length) return;

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        for (const g of grids) {
          g.nativeElement.classList.add('is-settled');
        }
        return;
      }

      if (typeof IntersectionObserver === 'undefined') {
        for (const g of grids) {
          g.nativeElement.classList.add('is-settled');
        }
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const target = entry.target as HTMLElement;
              const timer = setTimeout(() => {
                target.classList.add('is-settled');
              }, 1250);
              this.timers.push(timer);
              observer.unobserve(target);
            }
          }
        },
        { threshold: 0.15, rootMargin: '0px 0px -8% 0px' },
      );

      for (const g of grids) {
        observer.observe(g.nativeElement);
      }

      this.destroyRef.onDestroy(() => {
        observer.disconnect();
        for (const t of this.timers) {
          clearTimeout(t);
        }
      });
    });
  }

  protected cappedIndex(idx: number): number {
    return Math.min(Math.max(0, idx), 10);
  }

  protected markFailed(key: string): void {
    this.failedMap.update((prev) => ({ ...prev, [key]: true }));
  }
}
