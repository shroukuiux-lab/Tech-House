import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICES, ServiceItem } from '../../data/tech-house.data';

export type ServiceCardVariant = 'standard' | 'wide' | 'horizontal' | 'featured';

@Component({
  selector: 'app-service-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  host: {
    class: 'service-card-host',
  },
  template: `
    <a
      [routerLink]="['/الخدمات', service().slug]"
      class="srv-card"
      [class.is-wide]="variant() === 'wide'"
      [class.is-horizontal]="variant() === 'horizontal'"
      [class.is-featured]="variant() === 'featured'"
    >
      @if (variant() === 'featured') {
        <span class="srv-featured-glow" aria-hidden="true"></span>
      }

      <!-- Top Zone -->
      <div class="srv-card-top-zone">
        <!-- Decorative Hex Grid + Circuit Trace -->
        <div class="srv-card-top-decor" aria-hidden="true">
          <svg class="srv-card-hex-svg" width="100%" height="100%" fill="none">
            <defs>
              <pattern
                [attr.id]="hexPatternId()"
                width="48"
                height="83.14"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M24 0L48 13.86V41.57L24 55.43L0 41.57V13.86ZM24 55.43V83.14"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" [attr.fill]="'url(#' + hexPatternId() + ')'" />
          </svg>

          <svg
            class="srv-card-circuit-svg"
            viewBox="0 0 220 112"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              class="srv-circuit-path"
              pathLength="100"
              d="M0 32 H64 L92 60 H136"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            <circle
              class="srv-circuit-node"
              cx="142"
              cy="60"
              r="4.5"
              stroke="currentColor"
              stroke-width="2"
              fill="none"
            />
            @if (variant() === 'featured') {
              <path
                class="srv-circuit-path is-secondary"
                pathLength="100"
                d="M0 76 H38 L58 96 H94"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
              />
              <circle
                class="srv-circuit-node"
                cx="100"
                cy="96"
                r="4"
                stroke="currentColor"
                stroke-width="2"
                fill="none"
              />
            }
          </svg>
        </div>

        <!-- Icon Tile -->
        <span class="srv-card-icon-tile" aria-hidden="true">
          @switch (service().svgIcon) {
            @case ('palette') {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="13.5" cy="6.5" r="0.5" fill="currentColor" />
                <circle cx="17.5" cy="10.5" r="0.5" fill="currentColor" />
                <circle cx="8.5" cy="7.5" r="0.5" fill="currentColor" />
                <circle cx="6.5" cy="12.5" r="0.5" fill="currentColor" />
                <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
              </svg>
            }
            @case ('megaphone') {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <path d="m3 11 18-5v12L3 14v-3z" />
                <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
              </svg>
            }
            @case ('document') {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                <polyline points="14 2 14 8 20 8" />
                <line x1="16" y1="13" x2="8" y2="13" />
                <line x1="16" y1="17" x2="8" y2="17" />
                <line x1="10" y1="9" x2="8" y2="9" />
              </svg>
            }
            @case ('target') {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="11" cy="11" r="8" />
                <circle cx="11" cy="11" r="4" />
                <path d="m14.5 14.5 5.5 2-2.2 1.2-1.2 2.2z" />
              </svg>
            }
            @case ('video') {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <path d="m22 8-6 4 6 4V8Z" />
                <rect width="14" height="12" x="2" y="6" rx="2" ry="2" />
              </svg>
            }
            @case ('seo') {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="10.5" cy="10.5" r="7.5" />
                <path d="m21 21-4.8-4.8" />
                <path d="M7.5 12.5 9.5 10l2 1.5 2.5-3" />
              </svg>
            }
            @case ('social') {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <path d="M14 9a2 2 0 0 1-2 2H6l-4 4V4c0-1.1.9-2 2-2h8a2 2 0 0 1 2 2v5Z" />
                <path d="M18 9h2a2 2 0 0 1 2 2v11l-4-4h-6a2 2 0 0 1-2-2v-1" />
              </svg>
            }
            @case ('chip') {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <rect x="6" y="6" width="12" height="12" rx="2" />
                <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
                <path d="M12 9.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" />
              </svg>
            }
            @case ('browser') {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <rect width="20" height="16" x="2" y="4" rx="2" />
                <line x1="2" x2="22" y1="9" y2="9" />
                <line x1="6" x2="6.01" y1="6.5" y2="6.5" />
                <line x1="10" x2="10.01" y1="6.5" y2="6.5" />
              </svg>
            }
            @case ('smartphone') {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <rect width="12" height="20" x="6" y="2" rx="2" />
                <path d="M12 18h.01" />
              </svg>
            }
            @case ('nodes') {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="6" cy="6" r="3" />
                <circle cx="18" cy="6" r="3" />
                <circle cx="12" cy="18" r="3" />
                <path d="M8.5 7.5 11 15.5M15.5 7.5 13 15.5M9 6h6" />
              </svg>
            }
            @default {
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="9" />
              </svg>
            }
          }
        </span>

        <!-- Top End: Badge + Ghost Number -->
        <div class="srv-card-top-end" aria-hidden="true">
          @if (variant() === 'featured') {
            <span class="srv-featured-badge">جديد</span>
          }
          <span class="srv-card-ghost">{{ displayNumber() }}</span>
        </div>
      </div>

      <!-- Body -->
      <div class="srv-card-body">
        <h3 class="srv-card-title">{{ service().title }}</h3>

        <p class="srv-card-desc">{{ service().shortDesc }}</p>

        @if (variant() === 'featured') {
          <div class="srv-featured-chat" aria-hidden="true">
            <div class="srv-chat-bubble is-user">السلام عليكم، ابي أحجز موعد</div>
            <div class="srv-chat-bubble is-bot">حيّاك الله، عندنا موعد بكرة 6:00 م ✅</div>
          </div>
        }

        <div class="srv-card-footer">
          <span class="srv-card-cta">عرض التفاصيل</span>
          <span class="srv-card-arrow-circle" aria-hidden="true">
            <svg
              class="srv-card-arrow"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M19 12H5" />
              <path d="m12 19-7-7 7-7" />
            </svg>
          </span>
        </div>
      </div>
    </a>
  `,
})
export class ServiceCardComponent {
  readonly service = input.required<ServiceItem>();
  readonly variant = input<ServiceCardVariant>('standard');
  readonly serviceNumber = input<string | null>(null);

  protected readonly displayNumber = computed(() => {
    const custom = this.serviceNumber();
    if (custom) return custom;
    const idx = SERVICES.findIndex((item) => item.slug === this.service().slug);
    return String(idx >= 0 ? idx + 1 : 1).padStart(2, '0');
  });

  protected readonly hexPatternId = computed(
    () => `srv-hex-${this.variant()}-${this.service().slug}`,
  );
}
