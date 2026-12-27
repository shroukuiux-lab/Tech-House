// Photos with people must show Saudi/Gulf Arab people only.
import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  CAREERS_STEPS,
  CONFIG,
  CareerJobItem,
} from '../../data/tech-house.data';
import { CtaBandComponent } from '../../components/cta-band/cta-band';
import { EditorialSectionHeaderComponent } from '../../components/editorial-section-header/editorial-section-header';
import {
  DarkHeroButton,
  DarkHeroSatellite,
  DarkPageHeroComponent,
} from '../../components/dark-page-hero/dark-page-hero';
import { CareersApplyDrawerComponent } from './careers-apply-drawer';

type JobIconKind = 'palette' | 'video' | 'megaphone' | 'layout' | 'briefcase';

interface FilterTabItem {
  label: string;
  count: number;
}

@Component({
  selector: 'app-careers-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, CtaBandComponent, EditorialSectionHeaderComponent, DarkPageHeroComponent, CareersApplyDrawerComponent],
  template: `
    <!-- 1. Shared Dark Page Hero -->
    <app-dark-page-hero
      headingId="careers-hero-title"
      title="انضم إلى فريقنا"
      breadcrumbCurrent="الوظائف"
      intro="اصنع تأثيرًا حقيقيًا في بيئة عمل تدعم الإبداع، التطور، وروح المبادرة، نبحث دائمًا عن مواهب طموحة تشاركنا بناء المستقبل."
      [buttons]="heroButtons"
      icon="users"
      [satellites]="heroSatellites"
    />

    <!-- 2. Application Steps Strip -->
    <section
      #stepsSectionEl
      id="apply-steps"
      aria-labelledby="apply-steps-title"
      class="th-section"
      style="background-color: var(--bg-soft);"
    >
      <div class="th-container">
        <div class="th-editorial-stack">
          <app-editorial-section-header
            headingId="apply-steps-title"
            eyebrow="خطوات التقديم"
            title="كيف تنضم إلينا"
          />

          <div class="apply-steps-wrap">
            <!-- Desktop continuous horizontal rail (≥1024px) -->
            <div class="apply-rail-desktop" aria-hidden="true">
              <div class="apply-rail-bg"></div>
              <div
                class="apply-rail-fill"
                [class.is-drawing]="stepsDrawn()"
                [class.is-reduced]="stepsReduced()"
              ></div>
            </div>

            <ol class="apply-steps-grid" [class.is-reduced]="stepsReduced()">
              @for (step of careerSteps; track step.num; let idx = $index) {
                <li
                  class="apply-step"
                  [class.is-node-reached]="stepNodesReached()[idx]"
                  [class.is-node-popping]="stepNodesPopping()[idx]"
                  [class.is-step-revealed]="stepsRevealed()[idx]"
                >
                  <!-- Tablet row rail (640–1023px) -->
                  @if (idx === 0 || idx === 2) {
                    <div class="apply-rail-tablet" aria-hidden="true">
                      <div class="apply-rail-tablet-bg"></div>
                      <div
                        class="apply-rail-tablet-fill"
                        [class.is-reached]="idx === 0 ? stepNodesReached()[1] : stepNodesReached()[3]"
                      ></div>
                    </div>
                  }

                  <!-- Phone vertical rail (<640px) -->
                  <div
                    class="apply-rail-phone"
                    [class.is-last]="idx === careerSteps.length - 1"
                    aria-hidden="true"
                  >
                    <div class="apply-rail-phone-bg"></div>
                    @if (idx < careerSteps.length - 1) {
                      <div
                        class="apply-rail-phone-fill"
                        [class.is-reached]="stepNodesReached()[idx + 1]"
                      ></div>
                    }
                  </div>

                  <span class="apply-step-node" aria-hidden="true"></span>

                  <div class="apply-step-inner">
                    <span class="apply-step-num tabular-nums" aria-hidden="true">{{ step.num }}</span>
                    <h3 class="apply-step-title m-0">{{ step.title }}</h3>
                    <p class="apply-step-desc m-0">{{ step.desc }}</p>
                  </div>
                </li>
              }
            </ol>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. Jobs Section -->
    <section
      #jobsSectionEl
      id="jobs"
      aria-labelledby="jobs-title"
      class="th-section"
      style="background-color: var(--bg);"
    >
      <div class="th-container">
        <div class="th-editorial-stack">
          <!-- Ornament-free Start-aligned Header -->
          <header class="th-editorial-header">
            <h2 id="jobs-title" class="th-editorial-h2 m-0">
              كن جزءًا من عائلة بيت التكنولوجيا
            </h2>
            <p class="th-editorial-intro m-0">
              اختر التخصص الذي يناسبك وقدّم طلبك.
            </p>
          </header>

          <div class="jobs-content">
            <!-- 5.1 Filter Chips -->
            <div class="jobs-chips-wrap">
              <div
                class="jobs-chips-scroll"
                role="tablist"
                aria-label="تصفية الوظائف حسب التخصص"
              >
                @for (tab of filterTabs(); track tab.label; let idx = $index) {
                  <button
                    #chipTabEl
                    type="button"
                    role="tab"
                    [id]="'job-tab-' + idx"
                    aria-controls="jobs-panel"
                    [attr.aria-selected]="activeFilter() === tab.label"
                    [attr.tabindex]="activeFilter() === tab.label ? 0 : -1"
                    (click)="selectFilter(tab.label)"
                    (keydown)="onChipKeydown($event, idx)"
                    class="job-chip"
                    [class.is-active]="activeFilter() === tab.label"
                    [class.is-empty]="tab.count === 0 && activeFilter() !== tab.label"
                  >
                    <span>{{ tab.label }}</span>
                    <span class="job-chip-count tabular-nums">{{ tab.count }}</span>
                  </button>
                }
              </div>
            </div>

            <!-- 5.2 / 5.3 Jobs Panel -->
            <div
              id="jobs-panel"
              role="tabpanel"
              [attr.aria-labelledby]="'job-tab-' + activeTabIndex()"
              aria-live="polite"
              class="jobs-grid-area"
            >
              <span class="sr-only">عدد الوظائف: {{ settledJobs().length }}</span>

              @if (settledJobs().length > 0) {
                <div
                  class="jobs-grid"
                  [class.is-fading-out]="isTransitioning()"
                  [class.is-fading-in]="!isTransitioning() && hasFilteredOnce()"
                >
                  @for (job of settledJobs(); track job.id; let idx = $index) {
                    <a
                      [routerLink]="['/الوظائف', job.slug]"
                      class="job-card"
                      [class.is-revealed]="jobsSectionVisible()"
                      [style.--i]="idx"
                    >
                      <span class="job-card-accent" aria-hidden="true"></span>

                      <span class="job-card-icon" aria-hidden="true">
                        @switch (categoryIcon(job.category)) {
                          @case ('palette') {
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.93 0 1.65-.75 1.65-1.69 0-.44-.18-.84-.44-1.13-.29-.29-.44-.65-.44-1.12a1.64 1.64 0 0 1 1.67-1.67h2c3.05 0 5.56-2.5 5.56-5.55C22 6.01 17.46 2 12 2z" />
                              <circle cx="8" cy="10" r="1" />
                              <circle cx="12" cy="7" r="1" />
                              <circle cx="16.5" cy="10.5" r="1" />
                              <circle cx="7.5" cy="14.5" r="1" />
                            </svg>
                          }
                          @case ('video') {
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                              <rect x="2" y="6" width="14" height="12" rx="2" />
                              <path d="m22 8-6 4 6 4V8Z" />
                            </svg>
                          }
                          @case ('megaphone') {
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                              <path d="m3 11 18-5v12L3 14v-3z" />
                              <path d="M11.6 16.8a3 3 0 1 1-5.8-1.6" />
                            </svg>
                          }
                          @case ('layout') {
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                              <rect x="3" y="3" width="18" height="18" rx="2" />
                              <line x1="3" y1="9" x2="21" y2="9" />
                              <line x1="9" y1="21" x2="9" y2="9" />
                            </svg>
                          }
                          @case ('briefcase') {
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                              <rect x="2" y="7" width="20" height="14" rx="2" />
                              <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                            </svg>
                          }
                        }
                      </span>

                      <h3 class="job-card-title m-0">{{ job.title }}</h3>
                      <p class="job-card-summary m-0">{{ job.summary }}</p>

                      <div class="job-meta-row">
                        <span class="job-meta-pill">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                            <circle cx="12" cy="10" r="3" />
                          </svg>
                          <span>{{ job.location }}</span>
                        </span>
                        <span class="job-meta-pill">
                          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <circle cx="12" cy="12" r="10" />
                            <polyline points="12 6 12 12 16 14" />
                          </svg>
                          <span>{{ job.type }}</span>
                        </span>
                      </div>

                      <div class="job-card-footer">
                        <span>انضم الآن</span>
                        <svg
                          class="job-card-arrow"
                          width="18"
                          height="18"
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
                      </div>
                    </a>
                  }
                </div>
              } @else {
                <div
                  class="jobs-empty"
                  [class.is-fading-out]="isTransitioning()"
                  [class.is-fading-in]="!isTransitioning() && hasFilteredOnce()"
                >
                  <div class="jobs-empty-icon" aria-hidden="true">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="2" y="7" width="20" height="14" rx="2" />
                      <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                    </svg>
                  </div>

                  <h3 class="jobs-empty-title m-0">لا توجد وظائف متاحة حالياً</h3>

                  <p class="jobs-empty-text m-0">
                    نرحب دائماً بالتعرف على الكفاءات السعودية والمبدعين في مجالات البرمجة والتسويق الرقمي وتصميم التجربة. شاركنا سيرتك أو تواصل معنا للفرص القادمة.
                  </p>

                  <div class="jobs-empty-actions">
                    <button
                      type="button"
                      (click)="openApplyPanel(null, $event)"
                      class="th-btn th-btn-primary"
                    >
                      <span>شاركنا سيرتك</span>
                    </button>

                    <a routerLink="/اتصل-بنا" class="th-btn careers-btn-outline-black">
                      <span>تواصل معنا</span>
                    </a>
                  </div>

                  @if (settledFilter() !== 'الكل') {
                    <button
                      type="button"
                      (click)="selectFilter('الكل')"
                      class="jobs-empty-reset"
                    >
                      عرض كل الوظائف
                    </button>
                  }
                </div>
              }
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- 4. Open-application Band -->
    <app-cta-band
      headingId="open-app-title"
      headline="لم تجد وظيفتك؟ شاركنا سيرتك"
      description="نرحب بالمواهب السعودية والمبدعين في البرمجة والتسويق الرقمي وتصميم التجربة، ونتواصل معك عند توفر الفرصة المناسبة."
      [primary]="{ label: 'شاركنا سيرتك' }"
      [secondary]="{ label: 'تواصل معنا', routerLink: '/اتصل-بنا' }"
      (primaryClick)="openApplyPanel(null, $event)"
    />

    <!-- 8. Application Side Panel -->
    <app-careers-apply-drawer
      [open]="drawerOpen()"
      [job]="selectedJob()"
      [returnFocusEl]="drawerTriggerEl()"
      (closePanel)="closeApplyPanel()"
    />
  `,
})
export class CareersPage {
  protected readonly heroButtons: DarkHeroButton[] = [
    { label: 'تصفح الوظائف', variant: 'primary', scrollTarget: 'jobs' },
  ];

  protected readonly heroSatellites: DarkHeroSatellite[] = [
    { icon: 'users', label: 'فريق متعاون' },
    { icon: 'award', label: 'تعلّم ونمو' },
    { icon: 'sparkles', label: 'بيئة عمل' },
    { icon: 'briefcase', label: 'فرص' },
  ];

  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);

  private readonly jobsSectionEl = viewChild<ElementRef<HTMLElement>>('jobsSectionEl');
  private readonly stepsSectionEl = viewChild<ElementRef<HTMLElement>>('stepsSectionEl');
  private readonly chipTabEls = viewChildren<ElementRef<HTMLButtonElement>>('chipTabEl');

  protected readonly careerSteps = CAREERS_STEPS;
  private readonly jobs = CONFIG.careers.jobs;
  private readonly categories = CONFIG.careers.categories;

  protected readonly activeFilter = signal<string>('الكل');
  protected readonly settledFilter = signal<string>('الكل');
  protected readonly isTransitioning = signal(false);
  protected readonly hasFilteredOnce = signal(false);
  protected readonly jobsSectionVisible = signal(false);

  protected readonly stepsDrawn = signal(false);
  protected readonly stepsReduced = signal(false);
  protected readonly stepNodesReached = signal<boolean[]>([false, false, false, false]);
  protected readonly stepNodesPopping = signal<boolean[]>([false, false, false, false]);
  protected readonly stepsRevealed = signal<boolean[]>([false, false, false, false]);

  protected readonly drawerOpen = signal(false);
  protected readonly selectedJob = signal<CareerJobItem | null>(null);
  protected readonly drawerTriggerEl = signal<HTMLElement | null>(null);

  protected readonly filterTabs = computed<FilterTabItem[]>(() => {
    const countMap = new Map<string, number>();
    for (const job of this.jobs) {
      countMap.set(job.category, (countMap.get(job.category) ?? 0) + 1);
    }
    return [
      { label: 'الكل', count: this.jobs.length },
      ...this.categories.map((cat) => ({
        label: cat,
        count: countMap.get(cat) ?? 0,
      })),
    ];
  });

  protected readonly activeTabIndex = computed(() => {
    const label = this.activeFilter();
    const idx = this.filterTabs().findIndex((t) => t.label === label);
    return idx >= 0 ? idx : 0;
  });

  protected readonly settledJobs = computed(() => {
    const filter = this.settledFilter();
    if (filter === 'الكل') return this.jobs;
    return this.jobs.filter((job) => job.category === filter);
  });

  private timers: ReturnType<typeof setTimeout>[] = [];
  private filterTimer: ReturnType<typeof setTimeout> | null = null;
  private isReducedMotion = false;

  constructor() {
    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) {
        this.applyAllStaticStates();
        return;
      }

      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        this.isReducedMotion = true;
        this.applyAllStaticStates();
        return;
      }

      if (typeof IntersectionObserver === 'undefined') {
        this.applyAllStaticStates();
        return;
      }

      const jobsSection = this.jobsSectionEl()?.nativeElement;
      const jobsObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              this.jobsSectionVisible.set(true);
              jobsObserver.disconnect();
              break;
            }
          }
        },
        { threshold: 0.12 },
      );
      if (jobsSection) jobsObserver.observe(jobsSection);

      const stepsSection = this.stepsSectionEl()?.nativeElement;
      const stepsObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting && entry.intersectionRatio >= 0.3) {
              this.startStepsMotion();
              stepsObserver.disconnect();
              break;
            }
          }
        },
        { threshold: [0.3] },
      );
      if (stepsSection) stepsObserver.observe(stepsSection);

      this.destroyRef.onDestroy(() => {
        jobsObserver.disconnect();
        stepsObserver.disconnect();
        this.clearAllTimers();
      });
    });

    this.destroyRef.onDestroy(() => {
      this.clearAllTimers();
    });
  }

  protected openApplyPanel(job: CareerJobItem | null, event: Event): void {
    const trigger = (event.currentTarget as HTMLElement | null) ?? null;
    this.drawerTriggerEl.set(trigger);
    this.selectedJob.set(job);
    this.drawerOpen.set(true);
  }

  protected closeApplyPanel(): void {
    this.drawerOpen.set(false);
  }

  protected selectFilter(category: string): void {
    if (category === this.activeFilter()) return;
    this.activeFilter.set(category);
    this.hasFilteredOnce.set(true);

    if (this.filterTimer) clearTimeout(this.filterTimer);

    if (this.isReducedMotion) {
      this.settledFilter.set(category);
      this.isTransitioning.set(false);
      return;
    }

    this.isTransitioning.set(true);
    this.filterTimer = setTimeout(() => {
      this.filterTimer = null;
      this.settledFilter.set(category);
      this.isTransitioning.set(false);
    }, 200);
  }

  protected onChipKeydown(event: KeyboardEvent, currentIdx: number): void {
    const tabs = this.filterTabs();
    const total = tabs.length;
    if (!total) return;

    let nextIdx = -1;
    // RTL: ArrowLeft advances forward toward next tab; ArrowRight moves back toward previous tab.
    if (event.key === 'ArrowLeft') {
      nextIdx = (currentIdx + 1) % total;
    } else if (event.key === 'ArrowRight') {
      nextIdx = (currentIdx - 1 + total) % total;
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = total - 1;
    }

    if (nextIdx >= 0) {
      event.preventDefault();
      const targetTab = tabs[nextIdx];
      this.selectFilter(targetTab.label);
      this.chipTabEls()[nextIdx]?.nativeElement.focus();
    }
  }

  protected categoryIcon(category: string): JobIconKind {
    if (category === 'مصمم جرافيك' || category === 'مصمم علامة تجارية') {
      return 'palette';
    }
    if (category === 'التسويق عبر الفيديو' || category === 'إنتاج الفيديو') {
      return 'video';
    }
    if (category === 'دعاية') {
      return 'megaphone';
    }
    if (category === 'مصمم واجهة المستخدم وتجربة المستخدم') {
      return 'layout';
    }
    return 'briefcase';
  }

  private applyAllStaticStates(): void {
    this.jobsSectionVisible.set(true);
    this.stepsReduced.set(true);
    this.stepsDrawn.set(true);
    this.stepNodesReached.set([true, true, true, true]);
    this.stepsRevealed.set([true, true, true, true]);
    this.stepNodesPopping.set([false, false, false, false]);
  }

  private startStepsMotion(): void {
    if (this.stepsDrawn()) return;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this.stepsDrawn.set(true);
      });
    });

    // Node arrival timings along 1800ms cubic-bezier(.22, 1, .36, 1) rail fill
    const nodeTimes = [0, 180, 420, 1250];
    nodeTimes.forEach((delay, idx) => {
      const t = setTimeout(() => {
        this.stepNodesReached.update((prev) => {
          const next = [...prev];
          next[idx] = true;
          return next;
        });
        this.stepsRevealed.update((prev) => {
          const next = [...prev];
          next[idx] = true;
          return next;
        });
        this.triggerStepNodePop(idx);
      }, delay);
      this.timers.push(t);
    });
  }

  private triggerStepNodePop(idx: number): void {
    this.stepNodesPopping.update((prev) => {
      const next = [...prev];
      next[idx] = true;
      return next;
    });
    const t = setTimeout(() => {
      this.stepNodesPopping.update((prev) => {
        const next = [...prev];
        next[idx] = false;
        return next;
      });
    }, 320);
    this.timers.push(t);
  }

  private clearAllTimers(): void {
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
    if (this.filterTimer) {
      clearTimeout(this.filterTimer);
      this.filterTimer = null;
    }
  }
}
