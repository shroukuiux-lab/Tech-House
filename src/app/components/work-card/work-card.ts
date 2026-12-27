// Photos with people must show Saudi/Gulf Arab people only.
import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CONFIG, ProjectItem } from '../../data/tech-house.data';
import { RevealDirective } from '../../directives/reveal.directive';

@Component({
  selector: 'app-work-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RevealDirective],
  host: {
    class: 'block',
    '[hidden]': 'hidden()',
  },
  template: `
    <a
      class="work-card reveal"
      [routerLink]="['/المشاريع', project().slug]"
      [attr.data-category]="project().category"
      appReveal
      [appRevealIndex]="index()"
      [style.opacity]="fadingOut() ? '0' : '1'"
    >
      <!-- Top Showcase Stage (device mockups bleeding past box edges) -->
      <div class="work-stage">
        <span class="work-tag">{{ project().category }}</span>
        <div class="work-stage-hex" aria-hidden="true"></div>

        <div class="work-devices">
          <!-- z=1: Monitor (Wide photo-hero website or built fallback) -->
          <div class="work-device-monitor">
            <div class="work-monitor-frame">
              <div class="work-screen work-screen-monitor" [class]="'work-theme-' + project().variant">
                @if (shotUrl() && !monitorShotFailed()) {
                  <img
                    [src]="shotUrl()"
                    [alt]="project().photoAlt"
                    class="work-shot-img work-shot-top"
                    referrerpolicy="no-referrer"
                    (error)="monitorShotFailed.set(true)"
                  />
                } @else if (showWidePhoto()) {
                  <div class="wp-wide wp-monitor">
                    <div class="wp-hero-box">
                      <img
                        [src]="widePhotoUrl()"
                        [alt]="project().photoAlt"
                        class="wp-bg-img"
                        referrerpolicy="no-referrer"
                        (error)="onWidePhotoError()"
                      />
                      <div class="wp-overlay-wide" aria-hidden="true"></div>

                      <div class="wp-nav" aria-hidden="true">
                        <span class="wp-wordmark">{{ project().heroWordmark }}</span>
                        <div class="wp-nav-left">
                          <div class="wp-nav-bars">
                            <span></span><span></span><span></span><span></span>
                          </div>
                          <span class="wp-nav-pill"></span>
                        </div>
                      </div>

                      <div class="wp-hero-copy" aria-hidden="true">
                        <span class="wp-headline">{{ project().heroHeadline }}</span>
                        <span class="wp-accent-bar"></span>
                        <span class="wp-subtext">{{ project().heroSubtext }}</span>
                        <span class="wp-cta">تواصل معنا</span>
                      </div>
                    </div>

                    <div class="wp-bottom-strip" aria-hidden="true">
                      <div class="wp-cards-row">
                        <div class="wp-feature-card">
                          <span class="wp-card-dot"></span>
                          <span class="wp-card-line"></span>
                          <span class="wp-card-line short"></span>
                        </div>
                        <div class="wp-feature-card">
                          <span class="wp-card-dot"></span>
                          <span class="wp-card-line"></span>
                          <span class="wp-card-line short"></span>
                        </div>
                        <div class="wp-feature-card">
                          <span class="wp-card-dot"></span>
                          <span class="wp-card-line"></span>
                          <span class="wp-card-line short"></span>
                        </div>
                      </div>
                    </div>
                  </div>
                } @else {
                  <div class="w-full h-full" aria-hidden="true">
                    @switch (project().variant) {
                      @case ('students') {
                        <div class="wm-students">
                          <div class="wm-st-top">
                            <span class="wm-st-dot"></span>
                            <div class="wm-st-bars">
                              <span></span><span></span><span></span>
                            </div>
                          </div>
                          <div class="wm-st-mid">
                            <div class="wm-st-icon-box">
                              <svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                                <path d="M6 12v5c3 3 9 3 12 0v-5" />
                              </svg>
                            </div>
                            <div class="wm-st-copy">
                              <span class="wm-st-title">طلاب السعودية</span>
                              <span class="wm-st-redline"></span>
                              <span class="wm-st-grayline"></span>
                              <span class="wm-st-grayline short"></span>
                            </div>
                          </div>
                          <div class="wm-st-cards">
                            <div><span></span><span></span></div>
                            <div><span></span><span></span></div>
                            <div><span></span><span></span></div>
                          </div>
                        </div>
                      }
                      @case ('asdaa') {
                        <div class="wm-asdaa">
                          <div class="wm-as-top">
                            <span>أصداء الخليج</span>
                          </div>
                          <div class="wm-as-body">
                            <div class="wm-as-lead">
                              <span class="wm-as-urgent">عاجل</span>
                              <div class="wm-as-headlines">
                                <span></span>
                                <span></span>
                                <span class="short"></span>
                              </div>
                            </div>
                            <div class="wm-as-grid">
                              <div class="wm-as-tile">
                                <span class="img"></span>
                                <div class="lines"><span></span><span class="short"></span></div>
                              </div>
                              <div class="wm-as-tile">
                                <span class="img"></span>
                                <div class="lines"><span></span><span class="short"></span></div>
                              </div>
                              <div class="wm-as-tile">
                                <span class="img"></span>
                                <div class="lines"><span></span><span class="short"></span></div>
                              </div>
                              <div class="wm-as-tile">
                                <span class="img"></span>
                                <div class="lines"><span></span><span class="short"></span></div>
                              </div>
                            </div>
                          </div>
                        </div>
                      }
                      @case ('fabico') {
                        <div class="wm-fabico">
                          <svg viewBox="0 0 80 80" fill="none" class="wm-fb-circuit">
                            <path d="M8 72 L28 52 L54 52" stroke="#FFFFFF" stroke-width="2" />
                            <path d="M18 78 L42 62 L66 68" stroke="#FFFFFF" stroke-width="2" />
                            <circle cx="56" cy="52" r="3" fill="#FFFFFF" />
                            <circle cx="68" cy="68" r="3" fill="#FFFFFF" />
                          </svg>
                          <div class="wm-fb-card">
                            <span class="wm-fb-title">فبيكو</span>
                            <div class="wm-fb-dots">
                              <span class="d-red"></span>
                              <span class="d-black"></span>
                              <span class="d-gray"></span>
                            </div>
                            <div class="wm-fb-tiles">
                              <span></span>
                              <span></span>
                              <span></span>
                            </div>
                          </div>
                        </div>
                      }
                    }
                  </div>
                }
              </div>
            </div>
            <div class="work-monitor-neck" aria-hidden="true"></div>
            <div class="work-monitor-base" aria-hidden="true"></div>
          </div>

          <!-- z=2: Phone (Tall photo-hero website or built fallback) -->
          <div class="work-device-phone" aria-hidden="true">
            <div class="work-phone-frame">
              <div class="work-phone-notch"></div>
              <div class="work-screen work-screen-phone" [class]="'work-theme-' + project().variant">
                @if (shotUrl() && !phoneShotFailed()) {
                  <img
                    [src]="shotUrl()"
                    alt=""
                    class="work-shot-img work-shot-top-center"
                    referrerpolicy="no-referrer"
                    (error)="phoneShotFailed.set(true)"
                  />
                } @else if (phonePhotoUrl()) {
                  <div class="wp-phone">
                    <div class="wp-phone-hero">
                      <img
                        [src]="phonePhotoUrl()"
                        alt=""
                        class="wp-bg-img"
                        [class.wp-bg-fallback-wide]="usingWideForPhone()"
                        referrerpolicy="no-referrer"
                        (error)="onPhonePhotoError()"
                      />
                      <div class="wp-overlay-phone"></div>

                      <div class="wp-phone-nav">
                        <span class="wp-phone-wordmark">{{ project().heroWordmark }}</span>
                        <div class="wp-hamburger">
                          <span></span><span></span><span></span>
                        </div>
                      </div>

                      <div class="wp-phone-copy">
                        <span class="wp-phone-headline">{{ project().heroHeadline }}</span>
                        <span class="wp-phone-accent"></span>
                        <span class="wp-phone-cta">تواصل معنا</span>
                      </div>
                    </div>

                    <div class="wp-phone-bottom">
                      <div class="wp-phone-card">
                        <span class="wp-card-dot"></span>
                        <div class="wp-phone-card-lines">
                          <span class="wp-card-line"></span>
                          <span class="wp-card-line short"></span>
                        </div>
                      </div>
                      <div class="wp-phone-card">
                        <span class="wp-card-dot"></span>
                        <div class="wp-phone-card-lines">
                          <span class="wp-card-line"></span>
                          <span class="wp-card-line short"></span>
                        </div>
                      </div>
                    </div>
                  </div>
                } @else {
                  @switch (project().variant) {
                    @case ('students') {
                      <div class="wm-students wm-phone-stack">
                        <div class="wm-st-top">
                          <span class="wm-st-dot"></span>
                          <div class="wm-st-bars">
                            <span></span><span></span>
                          </div>
                        </div>
                        <div class="wm-ph-hero">
                          <div class="wm-st-icon-box">
                            <svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                              <path d="M6 12v5c3 3 9 3 12 0v-5" />
                            </svg>
                          </div>
                          <span class="wm-ph-title">طلاب السعودية</span>
                          <span class="wm-st-redline"></span>
                        </div>
                        <div class="wm-ph-blocks">
                          <div><span></span><span class="short"></span></div>
                          <div><span></span><span class="short"></span></div>
                        </div>
                      </div>
                    }
                    @case ('asdaa') {
                      <div class="wm-asdaa wm-phone-stack">
                        <div class="wm-as-top">
                          <span>أصداء الخليج</span>
                        </div>
                        <div class="wm-as-body">
                          <div class="wm-as-lead">
                            <span class="wm-as-urgent">عاجل</span>
                            <div class="wm-as-headlines">
                              <span></span>
                              <span class="short"></span>
                            </div>
                          </div>
                          <div class="wm-ph-as-list">
                            <div class="wm-as-tile">
                              <span class="img"></span>
                              <div class="lines"><span></span><span class="short"></span></div>
                            </div>
                            <div class="wm-as-tile">
                              <span class="img"></span>
                              <div class="lines"><span></span><span class="short"></span></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    }
                    @case ('fabico') {
                      <div class="wm-fabico wm-phone-stack">
                        <svg viewBox="0 0 80 80" fill="none" class="wm-fb-circuit">
                          <path d="M8 72 L28 52 L54 52" stroke="#FFFFFF" stroke-width="2" />
                          <circle cx="56" cy="52" r="3" fill="#FFFFFF" />
                        </svg>
                        <div class="wm-fb-card wm-fb-card-phone">
                          <span class="wm-fb-title">فبيكو</span>
                          <div class="wm-fb-dots">
                            <span class="d-red"></span>
                            <span class="d-black"></span>
                            <span class="d-gray"></span>
                          </div>
                          <div class="wm-fb-tiles wm-fb-tiles-2">
                            <span></span>
                            <span></span>
                          </div>
                        </div>
                      </div>
                    }
                  }
                }
              </div>
            </div>
          </div>

          <!-- z=2: Tablet (landscape: Wide photo-hero website or built fallback) -->
          <div class="work-device-tablet" aria-hidden="true">
            <div class="work-tablet-frame">
              <div class="work-screen work-screen-tablet" [class]="'work-theme-' + project().variant">
                @if (shotUrl() && !tabletShotFailed()) {
                  <img
                    [src]="shotUrl()"
                    alt=""
                    class="work-shot-img work-shot-top"
                    referrerpolicy="no-referrer"
                    (error)="tabletShotFailed.set(true)"
                  />
                } @else if (showWidePhoto()) {
                  <div class="wp-wide wp-tablet">
                    <div class="wp-hero-box">
                      <img
                        [src]="widePhotoUrl()"
                        alt=""
                        class="wp-bg-img"
                        referrerpolicy="no-referrer"
                        (error)="onWidePhotoError()"
                      />
                      <div class="wp-overlay-wide"></div>

                      <div class="wp-nav">
                        <span class="wp-wordmark">{{ project().heroWordmark }}</span>
                        <div class="wp-nav-left">
                          <div class="wp-nav-bars">
                            <span></span><span></span><span></span><span></span>
                          </div>
                          <span class="wp-nav-pill"></span>
                        </div>
                      </div>

                      <div class="wp-hero-copy">
                        <span class="wp-headline">{{ project().heroHeadline }}</span>
                        <span class="wp-accent-bar"></span>
                        <span class="wp-subtext">{{ project().heroSubtext }}</span>
                        <span class="wp-cta">تواصل معنا</span>
                      </div>
                    </div>

                    <div class="wp-bottom-strip">
                      <div class="wp-cards-row">
                        <div class="wp-feature-card">
                          <span class="wp-card-dot"></span>
                          <span class="wp-card-line"></span>
                          <span class="wp-card-line short"></span>
                        </div>
                        <div class="wp-feature-card">
                          <span class="wp-card-dot"></span>
                          <span class="wp-card-line"></span>
                          <span class="wp-card-line short"></span>
                        </div>
                        <div class="wp-feature-card">
                          <span class="wp-card-dot"></span>
                          <span class="wp-card-line"></span>
                          <span class="wp-card-line short"></span>
                        </div>
                      </div>
                    </div>
                  </div>
                } @else {
                  @switch (project().variant) {
                    @case ('students') {
                      <div class="wm-students wm-tablet-compact">
                        <div class="wm-st-top">
                          <span class="wm-st-dot"></span>
                          <div class="wm-st-bars">
                            <span></span><span></span><span></span>
                          </div>
                        </div>
                        <div class="wm-st-mid">
                          <div class="wm-st-icon-box">
                            <svg viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                              <path d="M6 12v5c3 3 9 3 12 0v-5" />
                            </svg>
                          </div>
                          <div class="wm-st-copy">
                            <span class="wm-st-title">طلاب السعودية</span>
                            <span class="wm-st-redline"></span>
                            <span class="wm-st-grayline"></span>
                            <span class="wm-st-grayline short"></span>
                          </div>
                        </div>
                        <div class="wm-st-cards">
                          <div><span></span><span></span></div>
                          <div><span></span><span></span></div>
                          <div><span></span><span></span></div>
                        </div>
                      </div>
                    }
                    @case ('asdaa') {
                      <div class="wm-asdaa wm-tablet-compact">
                        <div class="wm-as-top">
                          <span>أصداء الخليج</span>
                        </div>
                        <div class="wm-as-body">
                          <div class="wm-as-lead">
                            <span class="wm-as-urgent">عاجل</span>
                            <div class="wm-as-headlines">
                              <span></span>
                              <span></span>
                              <span class="short"></span>
                            </div>
                          </div>
                          <div class="wm-as-grid">
                            <div class="wm-as-tile">
                              <span class="img"></span>
                              <div class="lines"><span></span><span class="short"></span></div>
                            </div>
                            <div class="wm-as-tile">
                              <span class="img"></span>
                              <div class="lines"><span></span><span class="short"></span></div>
                            </div>
                          </div>
                        </div>
                      </div>
                    }
                    @case ('fabico') {
                      <div class="wm-fabico wm-tablet-compact">
                        <svg viewBox="0 0 80 80" fill="none" class="wm-fb-circuit">
                          <path d="M8 72 L28 52 L54 52" stroke="#FFFFFF" stroke-width="2" />
                          <circle cx="56" cy="52" r="3" fill="#FFFFFF" />
                        </svg>
                        <div class="wm-fb-card">
                          <span class="wm-fb-title">فبيكو</span>
                          <div class="wm-fb-dots">
                            <span class="d-red"></span>
                            <span class="d-black"></span>
                            <span class="d-gray"></span>
                          </div>
                          <div class="wm-fb-tiles">
                            <span></span>
                            <span></span>
                            <span></span>
                          </div>
                        </div>
                      </div>
                    }
                  }
                }
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Card Body (RTL right-aligned: title -> 2-line description) -->
      <div class="work-body">
        @if (headingLevel() === 'h2') {
          <h2 class="work-title">{{ project().title }}</h2>
        } @else {
          <h3 class="work-title">{{ project().title }}</h3>
        }

        <p class="work-desc">{{ project().cardSummary }}</p>
      </div>
    </a>
  `,
})
export class WorkCardComponent {
  readonly project = input.required<ProjectItem>();
  readonly index = input<number>(0);
  readonly headingLevel = input<'h2' | 'h3'>('h3');
  readonly hidden = input<boolean>(false);
  readonly fadingOut = input<boolean>(false);

  protected readonly monitorShotFailed = signal(false);
  protected readonly phoneShotFailed = signal(false);
  protected readonly tabletShotFailed = signal(false);
  protected readonly widePhotoFailed = signal(false);
  protected readonly tallPhotoFailed = signal(false);

  private readonly projectConfig = computed(() => {
    const slug = this.project().slug;
    return (
      CONFIG.projects.find((item) => item.slug === slug) ??
      CONFIG.projects[this.index()]
    );
  });

  protected readonly shotUrl = computed(
    () => this.projectConfig()?.shot || this.project().shot || '',
  );

  protected readonly widePhotoUrl = computed(
    () => this.projectConfig()?.photo?.wide ?? this.project().photo.wide ?? '',
  );

  protected readonly tallPhotoUrl = computed(
    () => this.projectConfig()?.photo?.tall ?? this.project().photo.tall ?? '',
  );

  protected readonly showWidePhoto = computed(
    () => Boolean(this.widePhotoUrl()) && !this.widePhotoFailed(),
  );

  protected readonly phonePhotoUrl = computed(() => {
    const tall = this.tallPhotoUrl();
    if (tall && !this.tallPhotoFailed()) {
      return tall;
    }
    const wide = this.widePhotoUrl();
    if (wide && !this.widePhotoFailed()) {
      return wide;
    }
    return '';
  });

  protected readonly usingWideForPhone = computed(() => {
    const tall = this.tallPhotoUrl();
    const hasTall = Boolean(tall) && !this.tallPhotoFailed();
    const wide = this.widePhotoUrl();
    const hasWide = Boolean(wide) && !this.widePhotoFailed();
    return !hasTall && hasWide;
  });

  protected onWidePhotoError(): void {
    this.widePhotoFailed.set(true);
  }

  protected onPhonePhotoError(): void {
    if (this.usingWideForPhone()) {
      this.widePhotoFailed.set(true);
    } else {
      this.tallPhotoFailed.set(true);
    }
  }
}
