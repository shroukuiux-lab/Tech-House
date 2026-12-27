import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { CONFIG } from '../../data/tech-house.data';

interface CalendarCell {
  chip?: 'red' | 'black' | 'white';
}

const CALENDAR_DAYS = ['سبت', 'أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة'];

// 3 rows x 7 cols: 9 chips (4 red, 3 black, 2 white) + empty cells (>=5)
const CALENDAR_CELLS: CalendarCell[] = [
  { chip: 'red' },
  {},
  { chip: 'black' },
  { chip: 'white' },
  {},
  { chip: 'red' },
  {},
  {},
  { chip: 'black' },
  { chip: 'red' },
  {},
  { chip: 'white' },
  {},
  { chip: 'black' },
  { chip: 'red' },
  {},
  {},
  {},
  {},
  {},
  {},
];

@Component({
  selector: 'app-hero-stage',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="hero-stage-outer">
      <!-- Soft --brand radial glow at 8% opacity -->
      <div class="hero-stage-glow" aria-hidden="true"></div>

      <div
        class="hero-stage"
        role="img"
        aria-label="نماذج لمواقع ولوحات تحكم ومحتوى سوشيال ميديا من أعمال بيت التكنولوجيا"
      >
        <!-- z=1: Main showcase card (desktop monitor + bottom hexagon pattern) -->
        <div
          class="stage-layer stage-main-card"
          style="--enter-delay: 0ms;"
          aria-hidden="true"
        >
          <div class="stage-hover w-full h-full">
            <div class="stage-card-shell stage-hex-bg w-full h-full">
              <!-- z=2: Desktop monitor screen (built company website mockup) -->
              <div class="stage-desktop-screen">
                <div class="mock-desktop">
                  <!-- Top white nav bar -->
                  <div class="mock-nav">
                    <div class="mock-nav-brand">
                      <span class="mock-nav-logo">
                        <svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M3 10.5 12 3l9 7.5" />
                          <path d="M5 9.5V20h14V9.5" />
                          <path d="M10 20v-5h4v5" />
                        </svg>
                      </span>
                      <span class="mock-nav-title">بيت التكنولوجيا</span>
                    </div>

                    <div class="mock-nav-actions">
                      <div class="mock-nav-links">
                        <span></span>
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                      <span class="mock-nav-cta">تواصل معنا</span>
                    </div>
                  </div>

                  <!-- Black hero area -->
                  <div class="mock-hero">
                    <div class="mock-hero-copy">
                      <span class="mock-hero-eyebrow">شريكك نحو النجاح الرقمي</span>
                      <div class="mock-hero-headline">
                        <span>نصنع حضورك الرقمي</span>
                        <span>بإبداع وتقنية</span>
                      </div>
                      <div class="mock-hero-lines">
                        <span class="mock-hero-line-lg"></span>
                        <span class="mock-hero-line-sm"></span>
                      </div>
                      <span class="mock-hero-btn">ابدأ مشروعك</span>
                    </div>

                    <div class="mock-hero-visual">
                      <div class="mock-hero-box">
                        <svg viewBox="0 0 64 64" fill="none" class="mock-circuit-svg">
                          <path d="M12 46 L26 32 L44 32" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" />
                          <path d="M14 22 L30 22 L42 14" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" />
                          <path d="M24 52 L38 42 L50 48" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" />
                          <circle cx="46" cy="32" r="3.2" fill="#FFFFFF" />
                          <circle cx="44" cy="13" r="3.2" fill="#FFFFFF" />
                          <circle cx="51" cy="49" r="3.2" fill="#FFFFFF" />
                        </svg>
                      </div>
                      <div class="mock-hero-float-badge">
                        <span class="mock-badge-dot"></span>
                        <div class="mock-badge-lines">
                          <span></span>
                          <span></span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Bottom 3 feature cards -->
                  <div class="mock-features">
                    <div class="mock-feature-card">
                      <span class="mock-feature-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="#ED2924" stroke-width="2" stroke-linecap="round">
                          <rect x="3" y="4" width="18" height="14" rx="2" />
                          <path d="M8 20h8" />
                        </svg>
                      </span>
                      <span class="mock-line-dark"></span>
                      <span class="mock-line-light"></span>
                    </div>
                    <div class="mock-feature-card">
                      <span class="mock-feature-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="#ED2924" stroke-width="2" stroke-linecap="round">
                          <path d="M4 18V8" />
                          <path d="M10 18V4" />
                          <path d="M16 18v-6" />
                          <path d="M22 18v-9" />
                        </svg>
                      </span>
                      <span class="mock-line-dark"></span>
                      <span class="mock-line-light"></span>
                    </div>
                    <div class="mock-feature-card">
                      <span class="mock-feature-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="#ED2924" stroke-width="2" stroke-linecap="round">
                          <circle cx="12" cy="12" r="8" />
                          <path d="M12 8v4l2.5 2.5" />
                        </svg>
                      </span>
                      <span class="mock-line-dark"></span>
                      <span class="mock-line-light"></span>
                    </div>
                  </div>
                </div>

                @if (stage.desktop && !failed().desktop) {
                  <img
                    [src]="stage.desktop"
                    alt=""
                    class="stage-overlay-img"
                    referrerpolicy="no-referrer"
                    (error)="markFailed('desktop')"
                  />
                }
              </div>
            </div>
          </div>
        </div>

        <!-- z=3: Phone (social media profile mockup) -->
        <div
          class="stage-layer stage-phone"
          style="--enter-delay: 120ms;"
          aria-hidden="true"
        >
          <div class="stage-hover w-full h-full">
            <div class="stage-phone-frame">
              <div class="stage-phone-notch"></div>
              <div class="stage-phone-screen">
                <div class="mock-phone">
                  <!-- Status bar -->
                  <div class="mock-phone-status">
                    <span class="mock-status-bar-sm"></span>
                    <span class="mock-status-bar-xs"></span>
                  </div>

                  <!-- Profile header -->
                  <div class="mock-phone-profile">
                    <span class="mock-phone-avatar">
                      <svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M3 10.5 12 3l9 7.5" />
                        <path d="M5 9.5V20h14V9.5" />
                      </svg>
                    </span>
                    <div class="mock-phone-identity">
                      <span class="mock-phone-name">بيت التكنولوجيا</span>
                      <span class="mock-phone-sub"></span>
                    </div>
                  </div>

                  <!-- Stats row (black bars + labels, no real numbers) -->
                  <div class="mock-phone-stats">
                    <div class="mock-phone-stat">
                      <span class="mock-stat-bar"></span>
                      <span class="mock-stat-label">منشورات</span>
                    </div>
                    <div class="mock-phone-stat">
                      <span class="mock-stat-bar"></span>
                      <span class="mock-stat-label">متابعون</span>
                    </div>
                    <div class="mock-phone-stat">
                      <span class="mock-stat-bar"></span>
                      <span class="mock-stat-label">تفاعل</span>
                    </div>
                  </div>

                  <!-- Follow CTA -->
                  <div class="mock-phone-follow">متابعة</div>

                  <!-- 3x3 Post grid -->
                  <div class="mock-phone-grid">
                    <!-- 1: Red -->
                    <div class="mock-tile mock-tile-red"></div>
                    <!-- 2: Black -->
                    <div class="mock-tile mock-tile-black"></div>
                    <!-- 3: #F6F6F6 with red circle -->
                    <div class="mock-tile mock-tile-soft">
                      <span class="mock-tile-circle-red"></span>
                    </div>
                    <!-- 4: Black with white play triangle -->
                    <div class="mock-tile mock-tile-black">
                      <svg viewBox="0 0 16 16" fill="#FFFFFF" class="mock-tile-svg">
                        <polygon points="5,3 13,8 5,13" />
                      </svg>
                    </div>
                    <!-- 5: Red with white text lines -->
                    <div class="mock-tile mock-tile-red mock-tile-lines">
                      <span></span>
                      <span class="short"></span>
                    </div>
                    <!-- 6: #E6E6E6 -->
                    <div class="mock-tile mock-tile-gray"></div>
                    <!-- 7: White with red bar chart -->
                    <div class="mock-tile mock-tile-white">
                      <div class="mock-tile-bars">
                        <span class="b1"></span>
                        <span class="b2"></span>
                        <span class="b3"></span>
                      </div>
                    </div>
                    <!-- 8: Black with red dot -->
                    <div class="mock-tile mock-tile-black">
                      <span class="mock-tile-dot-red"></span>
                    </div>
                    <!-- 9: Red-to-black gradient -->
                    <div class="mock-tile mock-tile-grad"></div>
                  </div>
                </div>

                @if (stage.phone && !failed().phone) {
                  <img
                    [src]="stage.phone"
                    alt=""
                    class="stage-overlay-img"
                    referrerpolicy="no-referrer"
                    (error)="markFailed('phone')"
                  />
                }
              </div>
            </div>
          </div>
        </div>

        <!-- z=3: Laptop (analytics dashboard mockup) -->
        <div
          class="stage-layer stage-laptop"
          style="--enter-delay: 200ms;"
          aria-hidden="true"
        >
          <div class="stage-hover w-full h-full flex flex-col">
            <div class="stage-laptop-screen">
              <div class="mock-laptop">
                <!-- Slim black sidebar (10% width on right in RTL) -->
                <div class="mock-laptop-sidebar">
                  <span class="mock-side-icon active"></span>
                  <span class="mock-side-icon"></span>
                  <span class="mock-side-icon"></span>
                  <span class="mock-side-icon"></span>
                  <span class="mock-side-icon"></span>
                </div>

                <!-- Dashboard main area -->
                <div class="mock-laptop-main">
                  <!-- Top row: 3 KPI cards -->
                  <div class="mock-kpi-row">
                    <div class="mock-kpi-card">
                      <span class="mock-kpi-label">الزيارات</span>
                      <div class="mock-kpi-val">
                        <span class="mock-kpi-bar"></span>
                        <svg viewBox="0 0 12 12" fill="none" stroke="#ED2924" stroke-width="2" class="mock-kpi-arrow">
                          <path d="M2 9 L9 2 M4 2 H9 V7" />
                        </svg>
                      </div>
                    </div>
                    <div class="mock-kpi-card">
                      <span class="mock-kpi-label">العملاء المحتملون</span>
                      <div class="mock-kpi-val">
                        <span class="mock-kpi-bar"></span>
                        <svg viewBox="0 0 12 12" fill="none" stroke="#ED2924" stroke-width="2" class="mock-kpi-arrow">
                          <path d="M2 9 L9 2 M4 2 H9 V7" />
                        </svg>
                      </div>
                    </div>
                    <div class="mock-kpi-card">
                      <span class="mock-kpi-label">التحويلات</span>
                      <div class="mock-kpi-val">
                        <span class="mock-kpi-bar"></span>
                        <svg viewBox="0 0 12 12" fill="none" stroke="#ED2924" stroke-width="2" class="mock-kpi-arrow">
                          <path d="M2 9 L9 2 M4 2 H9 V7" />
                        </svg>
                      </div>
                    </div>
                  </div>

                  <!-- Middle row: Donut (right) + Area Chart (left) -->
                  <div class="mock-chart-row">
                    <div class="mock-donut-card">
                      <svg viewBox="0 0 42 42" class="mock-donut-svg">
                        <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="#E6E6E6" stroke-width="6" />
                        <circle
                          cx="21"
                          cy="21"
                          r="15.915"
                          fill="transparent"
                          stroke="#ED2924"
                          stroke-width="6"
                          stroke-dasharray="60 40"
                          stroke-dashoffset="25"
                        />
                        <circle
                          cx="21"
                          cy="21"
                          r="15.915"
                          fill="transparent"
                          stroke="#000000"
                          stroke-width="6"
                          stroke-dasharray="25 75"
                          stroke-dashoffset="65"
                        />
                      </svg>
                    </div>

                    <div class="mock-area-card">
                      <svg viewBox="0 0 160 72" preserveAspectRatio="none" class="mock-area-svg">
                        <line x1="0" y1="14" x2="160" y2="14" stroke="#E6E6E6" stroke-width="1" />
                        <line x1="0" y1="30" x2="160" y2="30" stroke="#E6E6E6" stroke-width="1" />
                        <line x1="0" y1="46" x2="160" y2="46" stroke="#E6E6E6" stroke-width="1" />
                        <line x1="0" y1="62" x2="160" y2="62" stroke="#E6E6E6" stroke-width="1" />
                        <polygon
                          points="0,60 24,52 46,56 72,38 96,43 122,22 142,27 160,12 160,72 0,72"
                          fill="rgba(237, 41, 36, 0.1)"
                        />
                        <polyline
                          points="0,60 24,52 46,56 72,38 96,43 122,22 142,27 160,12"
                          fill="none"
                          stroke="#ED2924"
                          stroke-width="2.6"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        />
                      </svg>
                    </div>
                  </div>

                  <!-- Bottom row: 6 alternating red & black vertical bars -->
                  <div class="mock-bars-card">
                    <span class="mock-vbar red" style="height: 55%;"></span>
                    <span class="mock-vbar black" style="height: 82%;"></span>
                    <span class="mock-vbar red" style="height: 44%;"></span>
                    <span class="mock-vbar black" style="height: 94%;"></span>
                    <span class="mock-vbar red" style="height: 68%;"></span>
                    <span class="mock-vbar black" style="height: 78%;"></span>
                  </div>
                </div>
              </div>

              @if (stage.laptop && !failed().laptop) {
                <img
                  [src]="stage.laptop"
                  alt=""
                  class="stage-overlay-img"
                  referrerpolicy="no-referrer"
                  (error)="markFailed('laptop')"
                />
              }
            </div>
            <div class="stage-laptop-base"></div>
          </div>
        </div>

        <!-- z=4: Browser-window card (content calendar mockup) -->
        <div
          class="stage-layer stage-browser"
          style="--enter-delay: 320ms;"
          aria-hidden="true"
        >
          <div class="stage-float w-full h-full" style="--float-delay: 2.55s;">
            <div class="stage-hover w-full h-full">
              <div class="stage-browser-shell">
                <div class="stage-browser-bar">
                  <div class="stage-browser-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                  <div class="stage-browser-url">techhouseksa.com</div>
                </div>
                <div class="stage-browser-body">
                  <div class="mock-calendar">
                    <!-- Header -->
                    <div class="mock-cal-header">
                      <span class="mock-cal-title">خطة المحتوى</span>
                      <span class="mock-cal-week-pill">هذا الأسبوع</span>
                    </div>

                    <!-- 7-day columns -->
                    <div class="mock-cal-days">
                      @for (day of calendarDays; track day) {
                        <span>{{ day }}</span>
                      }
                    </div>

                    <!-- 3 rows x 7 cells -->
                    <div class="mock-cal-grid">
                      @for (cell of calendarCells; track $index) {
                        <div class="mock-cal-cell">
                          @if (cell.chip === 'red') {
                            <div class="mock-cal-chip chip-red">
                              <span class="chip-dot"></span>
                              <span class="chip-bar"></span>
                            </div>
                          } @else if (cell.chip === 'black') {
                            <div class="mock-cal-chip chip-black">
                              <span class="chip-dot"></span>
                              <span class="chip-bar"></span>
                            </div>
                          } @else if (cell.chip === 'white') {
                            <div class="mock-cal-chip chip-white">
                              <span class="chip-dot"></span>
                              <span class="chip-bar"></span>
                            </div>
                          }
                        </div>
                      }
                    </div>

                    <!-- Bottom status pill on left (RTL end) -->
                    <div class="mock-cal-footer">
                      <span class="mock-cal-status">
                        <span class="mock-cal-status-dot"></span>
                        <span>تم النشر</span>
                      </span>
                    </div>
                  </div>

                  @if (stage.browser && !failed().browser) {
                    <img
                      [src]="stage.browser"
                      alt=""
                      class="stage-overlay-img"
                      referrerpolicy="no-referrer"
                      (error)="markFailed('browser')"
                    />
                  }
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- z=5: Chat card + anchored Pill 2 straddling its top edge -->
        <div
          class="stage-layer stage-chat"
          style="--enter-delay: 440ms;"
          aria-hidden="true"
        >
          <div class="stage-float w-full h-full" style="--float-delay: 3.75s;">
            <div class="stage-hover relative w-full h-full">
              <!-- z=6: Pill 2 (Black) centered on chat card's top edge, 5% from right -->
              <span class="stage-pill stage-pill-black stage-pill-2-anchored">ذكاء اصطناعي</span>

              <div class="stage-chat-shell">
                <div class="stage-chat-header">
                  <span class="stage-chat-avatar">
                    <svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2">
                      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
                    </svg>
                  </span>
                  <span class="stage-chat-title">مساعد بيت التكنولوجيا</span>
                </div>

                <div class="stage-chat-messages">
                  <div class="stage-chat-user">
                    السلام عليكم، ابي احجز موعد استشارة تسويق رقمي
                  </div>
                  <div class="stage-chat-bot">
                    تم تسجيل حجزك ✅ استشارة تسويق رقمي، بكرة 6:00 م. بنرسل لك تذكير قبل الموعد بساعتين.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- z=6: Pill 1 (Red) -->
        <div
          class="stage-layer stage-pill-pos stage-pill-1"
          style="--enter-delay: 560ms;"
          aria-hidden="true"
        >
          <div class="stage-float" style="--float-delay: 1.35s;">
            <div class="stage-hover">
              <span class="stage-pill stage-pill-red">مواقع ومنصات</span>
            </div>
          </div>
        </div>

        <!-- z=6: Pill 3 (White with black border & red dot, hidden on phone) -->
        <div
          class="stage-layer stage-pill-pos stage-pill-3"
          style="--enter-delay: 720ms;"
          aria-hidden="true"
        >
          <div class="stage-float" style="--float-delay: 3.15s;">
            <div class="stage-hover">
              <span class="stage-pill stage-pill-white">
                <span class="stage-pill-dot"></span>
                <span>إدارة وسائل التواصل الاجتماعي</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class HeroStageComponent {
  protected readonly stage = CONFIG.stage;
  protected readonly calendarDays = CALENDAR_DAYS;
  protected readonly calendarCells = CALENDAR_CELLS;

  protected readonly failed = signal({
    desktop: false,
    laptop: false,
    phone: false,
    browser: false,
  });

  protected markFailed(slot: 'desktop' | 'laptop' | 'phone' | 'browser'): void {
    this.failed.update((prev) => ({ ...prev, [slot]: true }));
  }
}
