import {
  ChangeDetectionStrategy,
  Component,
  DOCUMENT,
  DestroyRef,
  ElementRef,
  PLATFORM_ID,
  afterNextRender,
  computed,
  effect,
  inject,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
} from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs/operators';
import {
  CONFIG,
  SERVICES,
  ServiceItem,
  ServiceProcessStep,
} from '../../data/tech-house.data';
import { CtaBandComponent } from '../../components/cta-band/cta-band';
import { ServiceCardComponent } from '../../components/service-card/service-card';
import {
  DarkHeroButton,
  DarkHeroIcon,
  DarkHeroSatellite,
  DarkPageHeroComponent,
} from '../../components/dark-page-hero/dark-page-hero';

type SectionId = 'deliverables' | 'process' | 'faq' | 'related';
type RequestField = 'name' | 'phone';
type RequestStatus = 'idle' | 'submitting' | 'success' | 'error';

const SERVICE_JSON_LD_ID = 'th-service-jsonld';
const FAQ_JSON_LD_ID = 'th-service-faq-jsonld';
const DEFAULT_SITE_DESCRIPTION =
  'تصنف شركة بيت التكنولوجيا ضمن أفضل شركات التسويق الرقمي في السعودية، بخبرة تتجاوز 8 سنوات في السوق السعودي، وشراكات مع أبرز العلامات التجارية في المملكة.';
const DEFAULT_SITE_OG_TITLE = 'افضل شركة تسويق رقمي في السعودية | بيت التكنولوجيا';

const SAUDI_PHONE_PATTERN = /^5\d{8}$/;

function trimmedRequired(control: AbstractControl<string>): ValidationErrors | null {
  return control.value.trim().length > 0 ? null : { required: true };
}

function validSaudiPhone(control: AbstractControl<string>): ValidationErrors | null {
  const digits = control.value.replace(/[\s-]/g, '');
  if (!digits) return null;
  return SAUDI_PHONE_PATTERN.test(digits) ? null : { invalidPhone: true };
}

// (default) shared 4-step process when service.steps is null
const DEFAULT_PROCESS_STEPS: ServiceProcessStep[] = [
  { title: 'نفهم', text: 'نجلس معك لفهم أهدافك وجمهورك.' },
  { title: 'نخطط', text: 'نضع خطة ومراحل ومؤشرات نجاح متفق عليها.' },
  { title: 'ننفذ', text: 'ينفذ فريقنا العمل مع عرض التقدم باستمرار.' },
  { title: 'نسلّم وندعم', text: 'نسلّم النتائج ونبقى معك للمتابعة والتحسين.' },
];

@Component({
  selector: 'app-service-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ReactiveFormsModule, DarkPageHeroComponent, ServiceCardComponent, CtaBandComponent],
  template: `
    @if (service(); as activeService) {
      <!-- 1. Shared Dark Page Hero -->
      <app-dark-page-hero
        #heroCmp
        headingId="sd-hero-title"
        parentLabel="الخدمات"
        parentRoute="/الخدمات"
        [title]="activeService.title"
        [intro]="activeService.shortDesc"
        [buttons]="heroButtons"
        [icon]="activeService.svgIcon"
        [satellites]="heroSatellites()"
      />

      <!-- 2. Sticky Section Nav -->
      <nav class="sd-subnav" aria-label="أقسام صفحة الخدمة">
        <div class="th-container h-full flex items-center justify-between gap-4">
          <div class="sd-subnav-links">
            @if (activeService.deliverables.length > 0) {
              <a
                href="#deliverables"
                class="sd-subnav-link"
                [class.is-active]="activeSection() === 'deliverables'"
                [attr.aria-current]="activeSection() === 'deliverables' ? 'location' : null"
                (click)="scrollToSection('deliverables', $event)"
              >
                ما ستحصل عليه
              </a>
            }

            <a
              href="#process"
              class="sd-subnav-link"
              [class.is-active]="activeSection() === 'process'"
              [attr.aria-current]="activeSection() === 'process' ? 'location' : null"
              (click)="scrollToSection('process', $event)"
            >
              كيف نعمل
            </a>

            @if (activeService.faq.length > 0) {
              <a
                href="#faq"
                class="sd-subnav-link"
                [class.is-active]="activeSection() === 'faq'"
                [attr.aria-current]="activeSection() === 'faq' ? 'location' : null"
                (click)="scrollToSection('faq', $event)"
              >
                أسئلة شائعة
              </a>
            }

            @if (relatedServices().length > 0) {
              <a
                href="#related"
                class="sd-subnav-link"
                [class.is-active]="activeSection() === 'related'"
                [attr.aria-current]="activeSection() === 'related' ? 'location' : null"
                (click)="scrollToSection('related', $event)"
              >
                خدمات أخرى
              </a>
            }
          </div>

          <button
            type="button"
            class="sd-subnav-cta"
            [class.is-visible]="heroOutOfView()"
            [attr.tabindex]="heroOutOfView() ? 0 : -1"
            [attr.aria-hidden]="!heroOutOfView()"
            (click)="scrollToSection('request', $event)"
          >
            اطلب الخدمة
          </button>
        </div>
      </nav>

      <!-- 3. Overview + Deliverables + Sticky Request Card -->
      @if (activeService.deliverables.length > 0) {
        <section
          #trackSectionEl
          id="deliverables"
          class="sd-deliv-section"
          aria-labelledby="sd-deliv-title"
        >
          <div class="th-container">
            <div class="sd-deliv-layout">
              <!-- Main Column (Right in RTL) -->
              <div class="sd-deliv-main">
                <header class="sd-section-head">
                  <div class="th-editorial-eyebrow-row">
                    <span class="th-editorial-dash" aria-hidden="true"></span>
                    <p class="th-editorial-eyebrow m-0">مخرجات واضحة</p>
                  </div>
                  <h2 id="sd-deliv-title" class="th-editorial-h2 m-0">ما الذي ستحصل عليه</h2>
                  <p class="sd-section-intro m-0">نسلّمك نتائج ملموسة يمكنك البناء عليها.</p>
                </header>

                @if (activeService.deliverables.length > 0) {
                  <ol class="sd-deliv-list">
                    @for (item of activeService.deliverables; track item.title; let idx = $index) {
                      <li class="sd-deliv-row">
                        <span class="sd-deliv-icon-box" aria-hidden="true">
                          @switch (idx % 4) {
                            @case (0) {
                              <svg class="sd-deliv-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                <circle cx="12" cy="12" r="9" />
                                <path d="m8.5 12.5 2.5 2.5 4.5-5" />
                              </svg>
                            }
                            @case (1) {
                              <svg class="sd-deliv-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                <path d="m12 2 9 4.5-9 4.5-9-4.5Z" />
                                <path d="m3 12 9 4.5 9-4.5" />
                                <path d="m3 17.5 9 4.5 9-4.5" />
                              </svg>
                            }
                            @case (2) {
                              <svg class="sd-deliv-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                <path d="M3 3v18h18" />
                                <path d="m19 9-5 5-4-4-3 3" />
                              </svg>
                            }
                            @case (3) {
                              <svg class="sd-deliv-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                <path d="m12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9Z" />
                                <path d="M19 16v3M17.5 17.5h3" />
                              </svg>
                            }
                          }
                        </span>

                        <div class="sd-deliv-body">
                          <h3 class="sd-deliv-item-title m-0">{{ item.title }}</h3>
                          <p class="sd-deliv-item-text m-0">{{ item.desc }}</p>
                        </div>

                        <span class="sd-deliv-ghost tabular-nums" aria-hidden="true">
                          {{ formatTwoDigits(idx + 1) }}
                        </span>
                      </li>
                    }
                  </ol>
                }

              </div>

              <!-- Sticky Request Card (Left in RTL) -->
              <aside id="request" class="sd-req-card" aria-labelledby="sd-req-title">
                <div class="sd-req-glow" aria-hidden="true"></div>
                <div class="sd-req-hex" aria-hidden="true"></div>
                <svg class="sd-req-circuit" viewBox="0 0 260 120" fill="none" aria-hidden="true">
                  <path
                    d="M0 90 H84 L118 56 H198"
                    stroke="#ffffff"
                    stroke-opacity="0.16"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <circle cx="206" cy="56" r="6" fill="#0d0d0d" stroke="#ffffff" stroke-opacity="0.24" stroke-width="2" />
                  <path
                    d="M28 120 V86 L62 52 H122"
                    stroke="#ffffff"
                    stroke-opacity="0.16"
                    stroke-width="2"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <circle cx="130" cy="52" r="5" fill="#0d0d0d" stroke="#ffffff" stroke-opacity="0.24" stroke-width="2" />
                </svg>

                <div class="sd-req-inner">
                  <div class="sd-group-pill">
                    <span class="sd-pill-dot" aria-hidden="true"></span>
                    <span>اطلب الخدمة</span>
                  </div>

                  <h3 id="sd-req-title" class="sd-req-title m-0">
                    {{ activeService.title }}
                  </h3>

                  <p class="sd-req-desc m-0">
                    أخبرنا عن مشروعك ونعود إليك بخطة واضحة.
                  </p>

                  <form
                    [formGroup]="requestForm"
                    (ngSubmit)="onRequestSubmit()"
                    novalidate
                    class="sd-req-form"
                  >
                    <input type="hidden" formControlName="service" />

                    <!-- Name -->
                    <div class="sd-req-field">
                      <label for="sd-req-name" class="sd-req-label">الاسم</label>
                      <input
                        id="sd-req-name"
                        type="text"
                        formControlName="name"
                        placeholder="أدخل اسمك الكامل"
                        (input)="clearRequestError('name')"
                        class="sd-req-input"
                        [class.is-invalid]="requestErrorVisible().name"
                        [attr.aria-invalid]="requestErrorVisible().name ? 'true' : null"
                        [attr.aria-describedby]="requestErrorVisible().name ? 'sd-req-name-msg' : null"
                      />
                      <p
                        id="sd-req-name-msg"
                        class="sd-req-msg"
                        role="alert"
                        [class.is-visible]="requestErrorVisible().name"
                      >{{ requestErrorMsg().name }}</p>
                    </div>

                    <!-- Phone (+966) -->
                    <div class="sd-req-field">
                      <label for="sd-req-phone" class="sd-req-label">رقم الجوال</label>
                      <div
                        class="sd-req-phone-group"
                        [class.is-invalid]="requestErrorVisible().phone"
                        [class.is-disabled]="requestLocked()"
                      >
                        <input
                          id="sd-req-phone"
                          type="tel"
                          formControlName="phone"
                          dir="ltr"
                          placeholder="5X XXX XXXX"
                          (input)="clearRequestError('phone')"
                          class="sd-req-phone-input tabular-nums"
                          [attr.aria-invalid]="requestErrorVisible().phone ? 'true' : null"
                          [attr.aria-describedby]="requestErrorVisible().phone ? 'sd-req-phone-msg' : null"
                        />
                        <span dir="ltr" class="sd-req-phone-prefix tabular-nums select-none">+966</span>
                      </div>
                      <p
                        id="sd-req-phone-msg"
                        class="sd-req-msg"
                        role="alert"
                        [class.is-visible]="requestErrorVisible().phone"
                      >{{ requestErrorMsg().phone }}</p>
                    </div>

                    <button
                      type="submit"
                      class="sd-req-submit"
                      [disabled]="requestLocked()"
                      [class.is-submitting]="requestStatus() === 'submitting'"
                    >
                      @if (requestStatus() === 'submitting') {
                        <span>جارٍ الإرسال</span>
                        <svg
                          class="w-4 h-4 shrink-0 animate-spin"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                        >
                          <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-opacity="0.25" stroke-width="3" />
                          <path d="M22 12a10 10 0 0 1-10 10" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
                        </svg>
                      } @else {
                        <span>إرسال الطلب</span>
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
                      }
                    </button>

                    <p
                      class="sd-req-status"
                      role="status"
                      aria-live="polite"
                      [class.is-visible]="requestStatus() === 'success' || requestStatus() === 'error'"
                      [class.is-success]="requestStatus() === 'success'"
                      [class.is-error]="requestStatus() === 'error'"
                    >{{ requestStatusText() }}</p>
                  </form>

                  <div class="sd-req-divider" aria-hidden="true"></div>
                </div>
              </aside>
            </div>
          </div>
        </section>
      }

      <!-- 4. Process Strip -->
      <section
        #trackSectionEl
        #processSectionEl
        id="process"
        class="sd-proc-section"
        aria-labelledby="sd-proc-title"
      >
        <div class="sd-proc-hex" aria-hidden="true"></div>

        <div class="th-container relative z-[1]">
          <header class="sd-section-head">
            <div class="th-editorial-eyebrow-row">
              <span class="th-editorial-dash" aria-hidden="true"></span>
              <p class="th-editorial-eyebrow m-0">خطوات العمل</p>
            </div>
            <h2 id="sd-proc-title" class="th-editorial-h2 m-0">كيف نعمل في هذه الخدمة</h2>
            <p class="sd-section-intro m-0">أربع خطوات واضحة من الفكرة إلى التسليم.</p>
          </header>

          <div
            class="sd-proc-board"
            [class.is-entered]="processEntered()"
            [class.is-initial-fill]="processInitialFill()"
            (mouseleave)="onProcessLeave()"
          >
            <!-- Desktop 4-col Horizontal Rail -->
            <div class="sd-proc-rail-wrap" aria-hidden="true">
              <div class="sd-proc-rail-track">
                <div
                  class="sd-proc-rail-fill"
                  [style.transform]="'scaleX(' + processRailRatio() + ')'"
                ></div>
              </div>

              <div class="sd-proc-rail-nodes">
                @for (step of processSteps(); track step.title; let idx = $index) {
                  <span
                    class="sd-proc-node"
                    [class.is-reached]="isStepReached(idx)"
                    [class.is-active]="activeProcessStep() === idx"
                  ></span>
                }
              </div>
            </div>

            <!-- Phone Vertical Rail -->
            <div class="sd-proc-vert-track" aria-hidden="true">
              <div
                class="sd-proc-vert-fill"
                [style.transform]="'scaleY(' + processRailRatio() + ')'"
              ></div>
            </div>

            <div class="sd-proc-grid">
              @for (step of processSteps(); track step.title; let idx = $index) {
                <button
                  type="button"
                  class="sd-proc-step"
                  [class.is-reached]="isStepReached(idx)"
                  [class.is-active]="activeProcessStep() === idx"
                  [style.--step-i]="idx"
                  (mouseenter)="onStepHover(idx)"
                  (focus)="onStepFocus(idx)"
                  (blur)="onStepBlur()"
                  (click)="onStepClick(idx, $event)"
                >
                  <!-- Mobile node aligned to vertical rail -->
                  <span class="sd-proc-vert-node" aria-hidden="true"></span>

                  <!-- Tablet per-card mini rail -->
                  <span class="sd-proc-tablet-rail" aria-hidden="true">
                    <span class="sd-proc-tablet-node"></span>
                  </span>

                  <span class="sd-proc-num tabular-nums">{{ formatTwoDigits(idx + 1) }}</span>
                  <h3 class="sd-proc-step-title m-0">{{ step.title }}</h3>
                  <p class="sd-proc-step-text m-0">{{ step.text }}</p>
                </button>
              }
            </div>
          </div>
        </div>
      </section>

      <!-- 5. FAQ -->
      @if (activeService.faq.length > 0) {
        <section
          #trackSectionEl
          id="faq"
          class="sd-faq-section"
          aria-labelledby="sd-faq-title"
        >
          <div class="th-container">
            <div class="sd-faq-layout">
              <!-- Right Column (Header + Help Card) -->
              <div class="sd-faq-aside">
                <header class="sd-section-head">
                  <div class="th-editorial-eyebrow-row">
                    <span class="th-editorial-dash" aria-hidden="true"></span>
                    <p class="th-editorial-eyebrow m-0">أسئلة شائعة</p>
                  </div>
                  <h2 id="sd-faq-title" class="th-editorial-h2 m-0">كل ما تريد معرفته</h2>
                </header>

                <div class="sd-faq-help">
                  <div class="sd-faq-help-glow" aria-hidden="true"></div>
                  <div class="sd-faq-help-inner">
                    <h3 class="sd-faq-help-title m-0">هل لديك سؤال آخر؟</h3>
                    <p class="sd-faq-help-text m-0">فريقنا يرد عليك بسرعة.</p>
                    <a routerLink="/اتصل-بنا" class="th-btn th-btn-white sd-faq-help-btn">
                      <span>تواصل معنا</span>
                    </a>
                  </div>
                </div>
              </div>

              <!-- Left Column (Accordion) -->
              <div
                #faqListEl
                class="sd-faq-list faq-list"
                [style.min-height.px]="faqListMinHeight()"
              >
                @for (
                  item of activeService.faq;
                  track (service()?.slug ?? '') + '::' + idx + '::' + item.q;
                  let idx = $index
                ) {
                  <div
                    #faqItemEl
                    class="sd-faq-item"
                    [class.is-open]="openFaqIdx() === idx"
                  >
                    <button
                      type="button"
                      [attr.id]="'sd-faq-summary-' + idx"
                      class="sd-faq-summary"
                      [attr.aria-expanded]="openFaqIdx() === idx ? 'true' : 'false'"
                      [attr.aria-controls]="'sd-faq-panel-' + idx"
                      (click)="onFaqToggleClick(idx)"
                      (keydown)="onFaqKeydown($event, idx)"
                    >
                      <span class="sd-faq-q">{{ item.q }}</span>
                      <span class="sd-faq-plus" aria-hidden="true">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                          <line x1="12" y1="5" x2="12" y2="19" />
                          <line x1="5" y1="12" x2="19" y2="12" />
                        </svg>
                      </span>
                    </button>

                    <div
                      [attr.id]="'sd-faq-panel-' + idx"
                      class="sd-faq-answer-wrap"
                      role="region"
                      [attr.aria-labelledby]="'sd-faq-summary-' + idx"
                    >
                      <div class="sd-faq-answer-inner">
                        <p class="sd-faq-answer m-0">{{ item.a }}</p>
                      </div>
                    </div>
                  </div>
                }
              </div>
            </div>
          </div>
        </section>
      }

      <!-- 6. Related Services -->
      @if (relatedServices().length > 0) {
        <section
          #trackSectionEl
          id="related"
          class="sd-related-section"
          aria-labelledby="sd-related-title"
        >
          <div class="th-container">
            <div class="sd-related-header">
              <div class="sd-section-head">
                <div class="th-editorial-eyebrow-row">
                  <span class="th-editorial-dash" aria-hidden="true"></span>
                  <p class="th-editorial-eyebrow m-0">خدمات أخرى</p>
                </div>
                <h2 id="sd-related-title" class="th-editorial-h2 m-0">قد تحتاج أيضاً</h2>
              </div>

              <a routerLink="/الخدمات" class="sd-related-all-link">
                <span>كل الخدمات</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                  <path d="M19 12H5" />
                  <path d="m12 19-7-7 7-7" />
                </svg>
              </a>
            </div>

            <ul class="service-cards-grid is-related">
              @for (related of relatedServices(); track related.slug; let rIdx = $index) {
                <li
                  #relatedRevealEl
                  class="service-cards-grid__item sd-related-item srv-card-reveal"
                  [style.--i]="rIdx"
                >
                  <app-service-card [service]="related" />
                </li>
              }
            </ul>
          </div>
        </section>
      }

      <!-- 7. Existing CTA Band -->
      <app-cta-band />
    } @else {
      <!-- 12. Not-Found State -->
      <app-dark-page-hero
        headingId="sd-notfound-title"
        parentLabel="الخدمات"
        parentRoute="/الخدمات"
        title="الخدمة غير متاحة"
        intro="ربما تم نقل هذه الخدمة أو أن الرابط غير صحيح."
      />

      <section class="sd-notfound-section" aria-labelledby="sd-notfound-card-title">
        <div class="th-container">
          <div class="sd-notfound-card">
            <div class="sd-notfound-icon" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <path d="M13.5 8.5 7 15" />
                <path d="M7 8.5 13.5 15" />
                <circle cx="10.5" cy="11.5" r="7.5" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>

            <h2 id="sd-notfound-card-title" class="sd-notfound-title m-0">
              الخدمة غير متاحة
            </h2>

            <p class="sd-notfound-text m-0">
              ربما تم نقل هذه الخدمة أو أن الرابط غير صحيح.
            </p>

            <div class="sd-notfound-actions">
              <a routerLink="/الخدمات" class="th-btn th-btn-primary">
                <span>كل الخدمات</span>
              </a>
              <a routerLink="/" class="th-btn careers-btn-outline-black">
                <span>الرئيسية</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    }
  `,
})
export class ServiceDetailPage {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly documentRef = inject(DOCUMENT);
  private readonly route = inject(ActivatedRoute);
  private readonly titleSvc = inject(Title);
  private readonly metaSvc = inject(Meta);

  private readonly heroCmp = viewChild<DarkPageHeroComponent>('heroCmp');
  private readonly processSectionEl = viewChild<ElementRef<HTMLElement>>('processSectionEl');
  private readonly trackSectionEls = viewChildren<ElementRef<HTMLElement>>('trackSectionEl');
  private readonly faqListEl = viewChild<ElementRef<HTMLElement>>('faqListEl');
  private readonly faqItemEls = viewChildren<ElementRef<HTMLElement>>('faqItemEl');
  private readonly relatedRevealEls = viewChildren<ElementRef<HTMLElement>>('relatedRevealEl');

  protected readonly config = CONFIG;

  protected readonly heroButtons: DarkHeroButton[] = [
    { label: 'اطلب الخدمة الآن', variant: 'primary', scrollTarget: 'request' },
  ];

  private readonly slug = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')),
    { initialValue: '' },
  );

  protected readonly service = computed<ServiceItem | null>(
    () => SERVICES.find((s) => s.slug === this.slug()) ?? null,
  );

  protected readonly heroSatellites = computed<DarkHeroSatellite[]>(() => {
    const deliverables = this.service()?.deliverables ?? [];
    return deliverables.slice(0, 4).map((item) => ({
      icon: this.mapDeliverableIcon(item.icon),
      label: item.title,
    }));
  });

  protected readonly processSteps = computed<ServiceProcessStep[]>(() => {
    const custom = this.service()?.steps;
    return custom && custom.length > 0 ? custom : DEFAULT_PROCESS_STEPS;
  });

  protected readonly relatedServices = computed<ServiceItem[]>(() => {
    const active = this.service();
    if (!active) return [];

    const others = SERVICES.filter((s) => s.slug !== active.slug);
    const sameGroup = others.filter((s) => s.group === active.group);
    const otherGroup = others.filter((s) => s.group !== active.group);

    return [...sameGroup, ...otherGroup].slice(0, 3);
  });

  // UI & Motion Signals
  protected readonly heroOutOfView = signal(false);
  protected readonly activeSection = signal<SectionId>('deliverables');

  protected readonly processEntered = signal(false);
  protected readonly processInitialFill = signal(false);
  protected readonly activeProcessStep = signal(0);
  protected readonly reachedSteps = signal(0);

  protected readonly processRailRatio = computed(() => {
    const total = this.processSteps().length;
    if (total <= 1) return 1;
    if (this.processInitialFill()) return 1;
    return Math.min(1, Math.max(0, this.activeProcessStep() / (total - 1)));
  });

  // Request Form State (Reactive Forms, stable height)
  protected readonly requestForm = new FormGroup({
    service: new FormControl('', { nonNullable: true }),
    name: new FormControl('', { nonNullable: true, validators: [trimmedRequired] }),
    phone: new FormControl('', {
      nonNullable: true,
      validators: [trimmedRequired, validSaudiPhone],
    }),
  });

  protected readonly requestStatus = signal<RequestStatus>('idle');
  private readonly requestSubmittedOnce = signal(false);
  private readonly requestFieldErrors = signal<Record<RequestField, string>>({
    name: '',
    phone: '',
  });
  protected readonly requestLocked = signal(false);

  protected readonly requestErrorVisible = computed(() => ({
    name: this.requestFieldErrors().name.length > 0,
    phone: this.requestFieldErrors().phone.length > 0,
  }));

  protected readonly requestErrorMsg = computed(() => ({
    name: this.requestFieldErrors().name || '\u00A0',
    phone: this.requestFieldErrors().phone || '\u00A0',
  }));

  protected readonly requestStatusText = computed(() => {
    const status = this.requestStatus();
    if (status === 'success') return 'تم استلام طلبك، سنتواصل معك قريباً.';
    if (status === 'error') return 'تعذّر الإرسال، حاول مرة أخرى.';
    return '\u00A0';
  });

  private readonly browserReady = signal(false);
  private isReducedMotion = false;
  private processCyclePausedByTouch = false;

  protected readonly openFaqIdx = signal<number | null>(0);
  protected readonly faqListMinHeight = signal<number | null>(null);

  private lockTimer: ReturnType<typeof setTimeout> | null = null;
  private processCycleTimer: ReturnType<typeof setInterval> | null = null;
  private processResumeTimer: ReturnType<typeof setTimeout> | null = null;
  private processFinishFillTimer: ReturnType<typeof setTimeout> | null = null;
  private stepReachTimers: ReturnType<typeof setTimeout>[] = [];
  private faqAnimatingIndices = new Set<number>();
  private faqAnimTimers = new Map<number, ReturnType<typeof setTimeout>>();

  constructor() {
    // Sync SEO, JSON-LD, form service slug, and reset per-slug state on route change
    effect(() => {
      const active = this.service();

      this.clearProcessTimers();
      this.processCyclePausedByTouch = false;
      this.heroOutOfView.set(false);
      this.activeSection.set(
        active && active.deliverables.length > 0 ? 'deliverables' : 'process',
      );

      // Reset request form state cleanly on slug switch
      if (this.lockTimer) {
        clearTimeout(this.lockTimer);
        this.lockTimer = null;
      }
      this.requestLocked.set(false);
      this.requestStatus.set('idle');
      this.requestSubmittedOnce.set(false);
      this.requestFieldErrors.set({ name: '', phone: '' });
      this.requestForm.enable({ emitEvent: false });
      this.requestForm.reset(
        { service: active?.slug ?? '', name: '', phone: '' },
        { emitEvent: false },
      );

      if (active) {
        const fullTitle = `${active.title} | الخدمات | بيت التكنولوجيا`;
        const desc = active.shortDesc || active.tagline || DEFAULT_SITE_DESCRIPTION;

        this.titleSvc.setTitle(fullTitle);
        this.metaSvc.updateTag({ name: 'description', content: desc });
        this.metaSvc.updateTag({ property: 'og:title', content: fullTitle });
        this.metaSvc.updateTag({ property: 'og:description', content: desc });
        this.metaSvc.removeTag("name='robots'");
        this.upsertJsonLd(active);

        if (this.isReducedMotion) {
          this.processEntered.set(true);
          this.processInitialFill.set(false);
          this.activeProcessStep.set(0);
          this.reachedSteps.set(this.processSteps().length);
        } else {
          this.processEntered.set(false);
          this.processInitialFill.set(false);
          this.activeProcessStep.set(0);
          this.reachedSteps.set(0);
        }

        // Reset FAQ first item open on route change
        this.resetFaqAccordion();
      } else {
        this.titleSvc.setTitle('الخدمة غير متاحة | بيت التكنولوجيا');
        this.metaSvc.updateTag({
          name: 'description',
          content: 'ربما تم نقل هذه الخدمة أو أن الرابط غير صحيح.',
        });
        this.metaSvc.updateTag({
          property: 'og:title',
          content: 'الخدمة غير متاحة | بيت التكنولوجيا',
        });
        this.metaSvc.updateTag({ name: 'robots', content: 'noindex' });
        this.removeJsonLd();
      }
    });

    // Observe Hero visibility for sticky subnav CTA button
    effect((onCleanup) => {
      if (!this.browserReady()) return;
      void this.service();
      const heroEl = this.heroCmp()?.heroElement()?.nativeElement;
      if (!heroEl || typeof IntersectionObserver === 'undefined') return;

      const heroObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            this.heroOutOfView.set(!entry.isIntersecting);
          }
        },
        { threshold: 0, rootMargin: '-80px 0px 0px 0px' },
      );

      heroObserver.observe(heroEl);
      onCleanup(() => heroObserver.disconnect());
    });

    // Observe sections for active subnav link
    effect((onCleanup) => {
      if (!this.browserReady()) return;
      const sections = this.trackSectionEls().map((el) => el.nativeElement);
      if (!sections.length || typeof IntersectionObserver === 'undefined') return;

      const secObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            const id = entry.target.id as SectionId;
            if (id) this.activeSection.set(id);
          }
        },
        { rootMargin: '-30% 0px -60% 0px', threshold: 0 },
      );

      for (const el of sections) secObserver.observe(el);
      onCleanup(() => secObserver.disconnect());
    });

    // Observe Process section (30% visible) for 2s rail fill + cycle
    effect((onCleanup) => {
      if (!this.browserReady()) return;
      void this.service();
      const procEl = this.processSectionEl()?.nativeElement;
      if (!procEl) return;

      if (this.isReducedMotion || typeof IntersectionObserver === 'undefined') {
        this.processEntered.set(true);
        this.processInitialFill.set(false);
        this.activeProcessStep.set(0);
        this.reachedSteps.set(this.processSteps().length);
        return;
      }

      const procObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            this.triggerProcessSequence();
            procObserver.unobserve(entry.target);
          }
        },
        { threshold: 0.3 },
      );

      procObserver.observe(procEl);
      onCleanup(() => procObserver.disconnect());
    });

    // Observe Related Service cards reveal stagger
    effect((onCleanup) => {
      if (!this.browserReady()) return;
      void this.service();
      const refs = this.relatedRevealEls().map((el) => el.nativeElement);
      if (!refs.length) return;

      if (this.isReducedMotion || typeof IntersectionObserver === 'undefined') {
        for (const el of refs) el.classList.add('is-revealed');
        return;
      }

      const relObserver = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('is-revealed');
            relObserver.unobserve(entry.target);
          }
        },
        { threshold: 0.15 },
      );

      for (const el of refs) relObserver.observe(el);
      onCleanup(() => relObserver.disconnect());
    });

    // Reserve FAQ list height for tallest item (route change, fonts ready, debounced resize)
    effect((onCleanup) => {
      if (!this.browserReady()) return;
      void this.service();
      const items = this.faqItemEls();
      if (!items.length) {
        this.faqListMinHeight.set(null);
        return;
      }

      let cancelled = false;
      let rafId: number | null = null;
      let resizeTimer: ReturnType<typeof setTimeout> | null = null;

      const runMeasure = () => {
        if (!cancelled) {
          this.measureFaqListMinHeight();
        }
      };

      rafId = requestAnimationFrame(() => {
        rafId = null;
        runMeasure();
      });

      const onResize = () => {
        if (resizeTimer) clearTimeout(resizeTimer);
        resizeTimer = setTimeout(() => {
          resizeTimer = null;
          runMeasure();
        }, 150);
      };

      window.addEventListener('resize', onResize, { passive: true });
      window.addEventListener('orientationchange', onResize, { passive: true });

      if (this.documentRef.fonts?.ready) {
        void this.documentRef.fonts.ready.then(() => {
          runMeasure();
        });
      }

      onCleanup(() => {
        cancelled = true;
        if (rafId !== null) cancelAnimationFrame(rafId);
        if (resizeTimer) clearTimeout(resizeTimer);
        window.removeEventListener('resize', onResize);
        window.removeEventListener('orientationchange', onResize);
      });
    });

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) {
        return;
      }

      this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.browserReady.set(true);

      if (this.isReducedMotion) {
        this.processEntered.set(true);
        this.activeProcessStep.set(0);
        this.reachedSteps.set(this.processSteps().length);
      }
    });

    this.destroyRef.onDestroy(() => {
      this.removeJsonLd();
      this.metaSvc.removeTag("name='robots'");
      this.metaSvc.updateTag({ name: 'description', content: DEFAULT_SITE_DESCRIPTION });
      this.metaSvc.updateTag({ property: 'og:title', content: DEFAULT_SITE_OG_TITLE });
      this.metaSvc.updateTag({ property: 'og:description', content: DEFAULT_SITE_DESCRIPTION });
      this.clearProcessTimers();
      this.clearFaqTimersAndAnims();
      if (this.lockTimer) clearTimeout(this.lockTimer);
    });
  }

  protected formatTwoDigits(n: number): string {
    return String(n).padStart(2, '0');
  }

  protected scrollToSection(id: string, event: Event): void {
    event.preventDefault();
    if (!isPlatformBrowser(this.platformId)) return;
    const target = this.documentRef.getElementById(id);
    if (!target) return;
    target.scrollIntoView({
      behavior: this.isReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  // ---- Request Form Handlers ----
  protected clearRequestError(field: RequestField): void {
    if (!this.requestSubmittedOnce() && !this.requestFieldErrors()[field]) return;
    const msg = this.validateRequestField(field);
    this.requestFieldErrors.update((prev) => ({ ...prev, [field]: msg }));
    if (this.requestStatus() === 'error') {
      this.requestStatus.set('idle');
    }
  }

  protected async onRequestSubmit(): Promise<void> {
    if (this.requestLocked()) return;
    this.requestSubmittedOnce.set(true);

    const nameErr = this.validateRequestField('name');
    const phoneErr = this.validateRequestField('phone');
    this.requestFieldErrors.set({ name: nameErr, phone: phoneErr });

    if (nameErr || phoneErr) {
      const firstInvalidId = nameErr ? 'sd-req-name' : 'sd-req-phone';
      if (isPlatformBrowser(this.platformId)) {
        this.documentRef.getElementById(firstInvalidId)?.focus();
      }
      return;
    }

    this.requestLocked.set(true);
    this.requestStatus.set('submitting');
    this.requestForm.disable({ emitEvent: false });

    const payload = {
      name: this.requestForm.controls.name.value.trim(),
      phone: `+966${this.requestForm.controls.phone.value.replace(/[\s-]/g, '')}`,
      service: this.service()?.slug ?? this.requestForm.controls.service.value,
    };

    try {
      await CONFIG.onServiceRequest(payload);
      this.requestStatus.set('success');
      this.requestSubmittedOnce.set(false);
      this.requestFieldErrors.set({ name: '', phone: '' });
      this.requestForm.reset(
        { service: payload.service, name: '', phone: '' },
        { emitEvent: false },
      );

      // Keep fields cleared & disabled for 3 seconds on success
      if (this.lockTimer) clearTimeout(this.lockTimer);
      this.lockTimer = setTimeout(() => {
        this.lockTimer = null;
        this.requestLocked.set(false);
        this.requestForm.enable({ emitEvent: false });
      }, 3000);
    } catch {
      this.requestStatus.set('error');
      this.requestLocked.set(false);
      this.requestForm.enable({ emitEvent: false });
    }
  }

  private validateRequestField(field: RequestField): string {
    const ctrl = this.requestForm.controls[field];
    const value = ctrl.value.trim();
    if (!value) {
      return 'هذا الحقل مطلوب';
    }
    if (field === 'phone') {
      const digits = value.replace(/[\s-]/g, '');
      if (!SAUDI_PHONE_PATTERN.test(digits)) {
        return 'يرجى إدخال رقم جوال سعودي صحيح (9 أرقام تبدأ بـ 5)';
      }
    }
    return '';
  }

  // ---- Process Strip Motion & Interactions ----
  protected isStepReached(idx: number): boolean {
    if (this.processInitialFill()) {
      return idx < this.reachedSteps();
    }
    return idx <= this.activeProcessStep();
  }

  protected onStepHover(idx: number): void {
    if (this.isReducedMotion || this.processCyclePausedByTouch) return;
    this.pauseProcessCycle();
    this.processInitialFill.set(false);
    this.activeProcessStep.set(idx);
  }

  protected onProcessLeave(): void {
    if (this.isReducedMotion || this.processCyclePausedByTouch) return;
    if (this.processResumeTimer) clearTimeout(this.processResumeTimer);
    this.processResumeTimer = setTimeout(() => {
      this.processResumeTimer = null;
      this.startProcessCycle();
    }, 1000);
  }

  protected onStepFocus(idx: number): void {
    if (this.isReducedMotion || this.processCyclePausedByTouch) return;
    this.pauseProcessCycle();
    this.processInitialFill.set(false);
    this.activeProcessStep.set(idx);
  }

  protected onStepBlur(): void {
    if (this.isReducedMotion || this.processCyclePausedByTouch) return;
    if (this.processResumeTimer) clearTimeout(this.processResumeTimer);
    this.processResumeTimer = setTimeout(() => {
      this.processResumeTimer = null;
      this.startProcessCycle();
    }, 1000);
  }

  protected onStepClick(idx: number, event: MouseEvent): void {
    this.pauseProcessCycle();
    this.processInitialFill.set(false);
    this.activeProcessStep.set(idx);
    // On touch devices (detail === 0 or coarse pointer), tap stops cycle for the visit
    if (
      isPlatformBrowser(this.platformId) &&
      (window.matchMedia('(hover: none)').matches || (event as PointerEvent).pointerType === 'touch')
    ) {
      this.processCyclePausedByTouch = true;
    }
  }

  private triggerProcessSequence(): void {
    if (this.processEntered()) return;
    this.clearProcessTimers();
    this.processEntered.set(true);
    this.processInitialFill.set(true);
    this.reachedSteps.set(1);
    this.activeProcessStep.set(0);

    // Pop nodes sequentially over the 2000ms fill
    const reachMarks = [450, 1000, 1650];
    reachMarks.forEach((ms, offset) => {
      const timer = setTimeout(() => {
        this.reachedSteps.set(offset + 2);
      }, ms);
      this.stepReachTimers.push(timer);
    });

    this.processFinishFillTimer = setTimeout(() => {
      this.processFinishFillTimer = null;
      this.processInitialFill.set(false);
      this.reachedSteps.set(this.processSteps().length);
      this.activeProcessStep.set(0);
      if (!this.processCyclePausedByTouch) {
        this.startProcessCycle();
      }
    }, 2050);
  }

  private startProcessCycle(): void {
    if (this.isReducedMotion || this.processCyclePausedByTouch) return;
    if (this.processCycleTimer) clearInterval(this.processCycleTimer);
    const total = this.processSteps().length;
    if (total <= 1) return;

    this.processCycleTimer = setInterval(() => {
      this.activeProcessStep.update((curr) => (curr + 1) % total);
    }, 3000);
  }

  private pauseProcessCycle(): void {
    if (this.processCycleTimer) {
      clearInterval(this.processCycleTimer);
      this.processCycleTimer = null;
    }
    if (this.processResumeTimer) {
      clearTimeout(this.processResumeTimer);
      this.processResumeTimer = null;
    }
  }

  private clearProcessTimers(): void {
    this.pauseProcessCycle();
    if (this.processFinishFillTimer) {
      clearTimeout(this.processFinishFillTimer);
      this.processFinishFillTimer = null;
    }
    for (const timer of this.stepReachTimers) {
      clearTimeout(timer);
    }
    this.stepReachTimers = [];
  }

  // ---- FAQ Exclusive Accordion (fixed reserved height, grid 0fr -> 1fr) ----
  protected onFaqToggleClick(idx: number): void {
    if (this.faqAnimatingIndices.has(idx)) {
      return;
    }

    const prevIdx = this.openFaqIdx();
    const nextIdx = prevIdx === idx ? null : idx;
    this.openFaqIdx.set(nextIdx);

    if (this.prefersReducedMotion() || !isPlatformBrowser(this.platformId)) {
      return;
    }

    this.markFaqAnimating(idx);
    if (prevIdx !== null && prevIdx !== idx) {
      this.markFaqAnimating(prevIdx);
    }
  }

  protected onFaqKeydown(event: KeyboardEvent, idx: number): void {
    const items = this.faqItemEls();
    const total = items.length;
    if (total === 0) return;

    let targetIdx: number | null = null;
    switch (event.key) {
      case 'ArrowDown':
        targetIdx = (idx + 1) % total;
        break;
      case 'ArrowUp':
        targetIdx = (idx - 1 + total) % total;
        break;
      case 'Home':
        targetIdx = 0;
        break;
      case 'End':
        targetIdx = total - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    const targetSummary = items[targetIdx]?.nativeElement.querySelector<HTMLElement>('.sd-faq-summary');
    targetSummary?.focus({ preventScroll: true });
  }

  private markFaqAnimating(idx: number): void {
    const existing = this.faqAnimTimers.get(idx);
    if (existing) clearTimeout(existing);

    this.faqAnimatingIndices.add(idx);
    const timer = setTimeout(() => {
      this.faqAnimatingIndices.delete(idx);
      this.faqAnimTimers.delete(idx);
    }, 250);
    this.faqAnimTimers.set(idx, timer);
  }

  private measureFaqListMinHeight(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const listEl = this.faqListEl()?.nativeElement;
    if (!listEl) {
      this.faqListMinHeight.set(null);
      return;
    }

    const itemEls = this.faqItemEls().map((r) => r.nativeElement);
    if (itemEls.length === 0) {
      this.faqListMinHeight.set(null);
      return;
    }

    const listStyle = getComputedStyle(listEl);
    const rowGap = parseFloat(listStyle.rowGap || listStyle.gap || '0') || 0;
    let collapsedTotal = Math.max(0, itemEls.length - 1) * rowGap;
    let maxAnswerHeight = 0;

    for (const itemEl of itemEls) {
      const summaryEl = itemEl.querySelector<HTMLElement>('.sd-faq-summary');
      const answerEl = itemEl.querySelector<HTMLElement>('.sd-faq-answer');
      const itemStyle = getComputedStyle(itemEl);
      const borderY =
        (parseFloat(itemStyle.borderTopWidth || '0') || 0) +
        (parseFloat(itemStyle.borderBottomWidth || '0') || 0);

      const summaryHeight = summaryEl ? summaryEl.offsetHeight : 0;
      collapsedTotal += summaryHeight + borderY;

      const answerHeight = answerEl ? answerEl.scrollHeight : 0;
      if (answerHeight > maxAnswerHeight) {
        maxAnswerHeight = answerHeight;
      }
    }

    const reserved = Math.ceil(collapsedTotal + maxAnswerHeight);
    this.faqListMinHeight.set(reserved > 0 ? reserved : null);
  }

  private prefersReducedMotion(): boolean {
    if (!isPlatformBrowser(this.platformId)) return true;
    return (
      this.isReducedMotion ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  private resetFaqAccordion(): void {
    this.clearFaqTimersAndAnims();
    this.openFaqIdx.set(0);
    this.faqListMinHeight.set(null);
  }

  private clearFaqTimersAndAnims(): void {
    for (const timer of this.faqAnimTimers.values()) {
      clearTimeout(timer);
    }
    this.faqAnimTimers.clear();
    this.faqAnimatingIndices.clear();
  }

  private mapDeliverableIcon(icon: string): DarkHeroIcon {
    switch (icon) {
      case 'style':
      case 'brush':
      case 'design_services':
        return 'palette';
      case 'layers':
      case 'dashboard':
      case 'dns':
      case 'devices':
        return 'layers';
      case 'track_changes':
      case 'target':
      case 'science':
        return 'target';
      case 'record_voice_over':
      case 'forum':
      case 'question_answer':
      case 'translate':
        return 'social';
      case 'verified_user':
      case 'support_agent':
      case 'build':
        return 'award';
      case 'event_note':
      case 'calendar_month':
      case 'edit_calendar':
      case 'event_available':
        return 'calendar';
      case 'edit_note':
      case 'description':
      case 'menu_book':
        return 'document';
      case 'analytics':
      case 'insights':
      case 'monitoring':
      case 'leaderboard':
      case 'bar_chart':
      case 'speed':
      case 'search':
      case 'manage_search':
      case 'tune':
        return 'seo';
      case 'share':
        return 'megaphone';
      case 'movie_edit':
      case 'animation':
      case 'graphic_eq':
        return 'video';
      case 'smartphone':
        return 'smartphone';
      case 'bolt':
        return 'chip';
      case 'code':
      case 'account_tree':
      case 'payments':
        return 'code';
      default:
        return 'sparkles';
    }
  }

  // ---- JSON-LD Structured Data ----
  private upsertJsonLd(item: ServiceItem): void {
    this.removeJsonLd();

    const serviceScript = this.documentRef.createElement('script');
    serviceScript.id = SERVICE_JSON_LD_ID;
    serviceScript.type = 'application/ld+json';
    serviceScript.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: item.title,
      description: item.shortDesc || item.tagline,
      provider: {
        '@type': 'Organization',
        name: 'بيت التكنولوجيا',
        url: CONFIG.site,
      },
      areaServed: 'SA',
    });
    this.documentRef.head.appendChild(serviceScript);

    if (item.faq.length > 0) {
      const faqScript = this.documentRef.createElement('script');
      faqScript.id = FAQ_JSON_LD_ID;
      faqScript.type = 'application/ld+json';
      faqScript.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: item.faq.map((entry) => ({
          '@type': 'Question',
          name: entry.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: entry.a,
          },
        })),
      });
      this.documentRef.head.appendChild(faqScript);
    }
  }

  private removeJsonLd(): void {
    this.documentRef.getElementById(SERVICE_JSON_LD_ID)?.remove();
    this.documentRef.getElementById(FAQ_JSON_LD_ID)?.remove();
  }
}
