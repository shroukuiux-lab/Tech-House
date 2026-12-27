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
  Validators,
} from '@angular/forms';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs/operators';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { CONFIG, CareerJobItem } from '../../data/tech-house.data';
import { CtaBandComponent } from '../../components/cta-band/cta-band';
import {
  DarkHeroButton,
  DarkPageHeroComponent,
} from '../../components/dark-page-hero/dark-page-hero';
import { CareersApplyDrawerComponent } from '../careers/careers-apply-drawer';
import { UiLayout } from '../../services/ui-layout';

type JobBlockKey = 'about' | 'responsibilities' | 'requirements' | 'skills' | 'benefits';

interface JobBlockDescriptor {
  key: JobBlockKey;
  num: string;
  title: string;
}

function saudiPhoneValidator(control: AbstractControl): ValidationErrors | null {
  const raw = String(control.value ?? '').replace(/[\s-]/g, '');
  if (!raw) {
    return null;
  }
  return /^5\d{8}$/.test(raw) ? null : { invalidSaudiPhone: true };
}

const MAX_CV_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_CV_EXTENSIONS = ['.pdf', '.doc', '.docx'];
const JSON_LD_SCRIPT_ID = 'th-job-posting-jsonld';

const DEFAULT_SITE_DESCRIPTION =
  'تصنف شركة بيت التكنولوجيا ضمن أفضل شركات التسويق الرقمي في السعودية، بخبرة تتجاوز 8 سنوات في السوق السعودي، وشراكات مع أبرز العلامات التجارية في المملكة.';
const DEFAULT_SITE_OG_TITLE = 'افضل شركة تسويق رقمي في السعودية | بيت التكنولوجيا';

@Component({
  selector: 'app-job-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, ReactiveFormsModule, CtaBandComponent, DarkPageHeroComponent, CareersApplyDrawerComponent],
  template: `
    @if (job(); as activeJob) {
      <!-- 1. Shared Dark Page Hero -->
      <app-dark-page-hero
        #heroCmp
        headingId="job-hero-title"
        parentLabel="الوظائف"
        parentRoute="/الوظائف"
        [title]="activeJob.title"
        [intro]="activeJob.category"
        [buttons]="heroButtons()"
        [chips]="heroChips()"
        (actionClick)="onHeroAction($event)"
      />

      <!-- 2. Content Area (Main Column + Summary Aside) -->
      <section class="job-content-section" aria-label="تفاصيل الوظيفة">
        <div class="th-container">
          <div class="job-detail-grid">
            <!-- Main Column (Right in RTL) -->
            <div class="job-main-col">
              @for (block of visibleBlocks(); track block.key; let blockIdx = $index) {
                <article
                  #jobBlockEl
                  class="job-block"
                  [class.is-first]="blockIdx === 0"
                  [class.is-revealed]="blocksRevealed()[block.key]"
                  [attr.data-block-key]="block.key"
                >
                  <div class="job-block-head">
                    <div class="job-block-title-wrap">
                      <span class="job-block-dash" aria-hidden="true"></span>
                      <h2 class="job-block-h2 m-0">{{ block.title }}</h2>
                    </div>
                    <span class="job-block-num tabular-nums" aria-hidden="true">{{ block.num }}</span>
                  </div>

                  <div class="job-block-body">
                    @switch (block.key) {
                      @case ('about') {
                        <p class="job-about-text m-0">{{ activeJob.about }}</p>
                      }

                      @case ('responsibilities') {
                        <ul class="job-check-list">
                          @for (item of activeJob.responsibilities; track item; let idx = $index) {
                            <li
                              class="job-check-item job-stagger-item"
                              [style.--i]="idx < 8 ? idx : 8"
                            >
                              <span class="job-list-badge is-red" aria-hidden="true">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                              </span>
                              <span class="job-list-text">{{ item }}</span>
                            </li>
                          }
                        </ul>
                      }

                      @case ('requirements') {
                        <ul class="job-check-list">
                          @for (item of activeJob.requirements; track item; let idx = $index) {
                            <li
                              class="job-check-item job-stagger-item"
                              [style.--i]="idx < 8 ? idx : 8"
                            >
                              <span class="job-list-badge is-black" aria-hidden="true">
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                                  <path d="M19 12H5" />
                                  <path d="m12 19-7-7 7-7" />
                                </svg>
                              </span>
                              <span class="job-list-text">{{ item }}</span>
                            </li>
                          }
                        </ul>
                      }

                      @case ('skills') {
                        <ul class="job-skills-list">
                          @for (skill of activeJob.skills; track skill; let idx = $index) {
                            <li
                              class="job-skill-chip job-stagger-item"
                              [style.--i]="idx < 8 ? idx : 8"
                            >
                              {{ skill }}
                            </li>
                          }
                        </ul>
                      }

                      @case ('benefits') {
                        <ul class="job-benefits-grid">
                          @for (benefit of activeJob.benefits; track benefit; let idx = $index) {
                            <li
                              class="job-benefit-card job-stagger-item"
                              [style.--i]="idx < 8 ? idx : 8"
                            >
                              <span class="job-benefit-icon" aria-hidden="true">
                                @switch (idx % 3) {
                                  @case (0) {
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                    </svg>
                                  }
                                  @case (1) {
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                      <path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z" />
                                      <path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z" />
                                      <path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0" />
                                      <path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5" />
                                    </svg>
                                  }
                                  @default {
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                                      <path d="m11 17 2 2a1 1 0 1 0 3-3" />
                                      <path d="m14 14 2.5 2.5a1 1 0 1 0 3-3l-3.88-3.88a3 3 0 0 0-4.24 0l-.88.88a1 1 0 1 1-3-3l2.81-2.81a5.79 5.79 0 0 1 7.06-.87l.47.28a2 2 0 0 0 1.42.25L21 4" />
                                      <path d="m21 3 1 11h-2" />
                                      <path d="M3 3 2 14l6.5 6.5a1 1 0 1 0 3-3" />
                                      <path d="M3 4h8" />
                                    </svg>
                                  }
                                }
                              </span>
                              <p class="job-benefit-text m-0">{{ benefit }}</p>
                            </li>
                          }
                        </ul>
                      }
                    }
                  </div>
                </article>
              }
            </div>

            <!-- Summary Aside (Left in RTL; stacked card under hero on <1024px) -->
            <aside class="job-aside" aria-labelledby="job-summary-title">
              <div class="job-aside-card">
                <div class="job-aside-head">
                  <span class="job-aside-bar" aria-hidden="true"></span>
                  <h2 id="job-summary-title" class="job-aside-title m-0">ملخص الوظيفة</h2>
                </div>

                <ul class="job-facts-list">
                  @if (activeJob.department) {
                    <li class="job-fact-row">
                      <span class="job-fact-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                          <polygon points="12 2 2 7 12 12 22 7 12 2" />
                          <polyline points="2 17 12 22 22 17" />
                          <polyline points="2 12 12 17 22 12" />
                        </svg>
                      </span>
                      <div class="job-fact-copy">
                        <span class="job-fact-label">القسم</span>
                        <span class="job-fact-val">{{ activeJob.department }}</span>
                      </div>
                    </li>
                  }

                  @if (activeJob.location) {
                    <li class="job-fact-row">
                      <span class="job-fact-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                      </span>
                      <div class="job-fact-copy">
                        <span class="job-fact-label">الموقع</span>
                        <span class="job-fact-val">{{ activeJob.location }}</span>
                      </div>
                    </li>
                  }

                  @if (activeJob.type) {
                    <li class="job-fact-row">
                      <span class="job-fact-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                          <circle cx="12" cy="12" r="10" />
                          <polyline points="12 6 12 12 16 14" />
                        </svg>
                      </span>
                      <div class="job-fact-copy">
                        <span class="job-fact-label">نوع الدوام</span>
                        <span class="job-fact-val">{{ activeJob.type }}</span>
                      </div>
                    </li>
                  }

                  @if (activeJob.experience) {
                    <li class="job-fact-row">
                      <span class="job-fact-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                          <circle cx="12" cy="8" r="6" />
                          <path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11" />
                        </svg>
                      </span>
                      <div class="job-fact-copy">
                        <span class="job-fact-label">الخبرة</span>
                        <span class="job-fact-val">{{ activeJob.experience }}</span>
                      </div>
                    </li>
                  }

                  @if (formattedPostedAt(); as dateLabel) {
                    <li class="job-fact-row">
                      <span class="job-fact-icon" aria-hidden="true">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                      </span>
                      <div class="job-fact-copy">
                        <span class="job-fact-label">تاريخ النشر</span>
                        <span class="job-fact-val">{{ dateLabel }}</span>
                      </div>
                    </li>
                  }
                </ul>

                <div class="job-aside-cta">
                  @if (isClosed()) {
                    <button
                      type="button"
                      disabled
                      class="job-aside-closed-btn"
                    >
                      <span>الوظيفة مغلقة</span>
                    </button>
                  } @else {
                    <button
                      type="button"
                      (click)="scrollToApply()"
                      class="th-btn th-btn-primary job-aside-apply-btn"
                    >
                      <span>قدّم الآن</span>
                    </button>
                  }
                </div>

                <div class="job-share-row">
                  <span class="job-share-label">مشاركة</span>
                  <div class="job-share-actions">
                    <button
                      type="button"
                      (click)="copyJobLink()"
                      class="job-share-btn"
                      [class.is-copied]="copied()"
                      aria-label="نسخ رابط الوظيفة"
                      title="نسخ رابط الوظيفة"
                    >
                      @if (copied()) {
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      } @else {
                        <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                          <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                        </svg>
                      }
                    </button>

                    <a
                      [href]="whatsappShareUrl()"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="job-share-btn"
                      aria-label="مشاركة عبر واتساب"
                      title="مشاركة عبر واتساب"
                    >
                      <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.12c-.24.68-1.42 1.3-1.95 1.38-.5.07-1.13.1-1.82-.12-.42-.14-.96-.31-1.65-.61-2.9-1.25-4.79-4.18-4.94-4.37-.14-.19-1.18-1.57-1.18-3s.75-2.12 1.01-2.41c.27-.29.58-.36.77-.36.19 0 .39 0 .56.01.18.01.42-.07.66.5.24.58.82 2 .9 2.14.07.15.12.31.02.5-.1.19-.14.31-.29.48-.14.17-.31.38-.44.51-.14.14-.3.3-.13.59.17.29.76 1.25 1.63 2.02 1.12.99 2.06 1.3 2.35 1.45.29.14.46.12.63-.07.17-.19.72-.84.91-1.13.19-.29.39-.24.65-.14.27.1 1.69.8 1.98.94.29.15.48.22.55.34.07.12.07.7-.17 1.38z" />
                      </svg>
                    </a>

                    <a
                      [href]="xShareUrl()"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="job-share-btn"
                      aria-label="مشاركة عبر إكس"
                      title="مشاركة عبر إكس"
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                      </svg>
                    </a>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <!-- 3. Inline Application Form (#apply) -->
      <section class="job-apply-outer" aria-labelledby="apply-section-title">
        <!-- Faint top-right hexagon background pattern -->
        <div class="job-apply-bg-hex" aria-hidden="true"></div>

        <div class="th-container relative z-[1]">
          <div
            #applySectionEl
            id="apply"
            class="job-apply-card"
            [class.is-revealed]="applyRevealed()"
            [class.is-closed]="isClosed()"
          >
            @if (isClosed()) {
              <div class="job-closed-notice">
                <h2 id="apply-section-title" class="job-apply-h2 m-0">
                  {{ activeJob.title }}
                </h2>
                <p class="job-closed-note m-0">
                  هذه الوظيفة مغلقة حالياً. يمكنك مشاركة سيرتك لتواصلنا معك عند توفر فرصة مناسبة.
                </p>
                <div class="pt-1">
                  <button
                    type="button"
                    (click)="openGeneralDrawer($event)"
                    class="th-btn th-btn-primary"
                  >
                    <span>شاركنا سيرتك</span>
                  </button>
                </div>
              </div>
            } @else {
              <!-- Form Side (Right in RTL on desktop; below compact black header on <1024px) -->
              <div class="apply-form-pane">
                <header class="job-apply-header">
                  <div class="apply-header-top">
                    <span class="apply-eyebrow">
                      <span class="apply-eyebrow-dash" aria-hidden="true"></span>
                      <span>التقديم</span>
                    </span>

                    <div class="apply-progress" aria-hidden="true">
                      <div class="apply-progress-track">
                        <div
                          class="apply-progress-fill"
                          [style.width.%]="progressPercent()"
                        ></div>
                      </div>
                      <span class="apply-progress-label tabular-nums">
                        {{ completedRequiredCount() }} من 4
                      </span>
                    </div>
                  </div>

                  <h2 id="apply-section-title" class="job-apply-h2 m-0">
                    قدّم على وظيفة: {{ activeJob.title }}
                  </h2>

                  <p class="apply-intro m-0">
                    املأ البيانات التالية وسنراجع طلبك ونتواصل معك.
                  </p>
                </header>

                <form
                  [formGroup]="applyForm"
                  (ngSubmit)="onSubmit()"
                  novalidate
                  class="job-apply-form"
                >
                  <input type="hidden" name="job" [value]="activeJob.slug" />

                  <div class="apply-fields-grid">
                    <!-- Group 1: Personal Data -->
                    <fieldset class="apply-group">
                      <legend class="sr-only">البيانات الشخصية</legend>

                      <!-- Full Name (Row 1, Right) -->
                      <div class="field-group apply-field-name">
                        <label for="job-apply-fullName" class="field-label apply-field-label">الاسم الكامل</label>
                        <div class="apply-input-wrap">
                          <span class="apply-input-icon" aria-hidden="true">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
                              <circle cx="12" cy="7" r="4" />
                            </svg>
                          </span>
                          <input
                            #firstFieldInput
                            id="job-apply-fullName"
                            type="text"
                            formControlName="fullName"
                            autocomplete="name"
                            placeholder="الاسم الثلاثي أو الكامل"
                            class="field-input apply-field-input"
                            [class.is-invalid]="!!fullNameError()"
                            [attr.aria-invalid]="!!fullNameError()"
                            [attr.aria-describedby]="'job-apply-fullName-msg'"
                          />
                          <span
                            class="apply-valid-check"
                            [class.is-visible]="isFullNameValid() && !fullNameError()"
                            aria-hidden="true"
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </span>
                        </div>
                        <p
                          id="job-apply-fullName-msg"
                          class="field-msg apply-field-msg"
                          [class.is-visible]="!!fullNameError()"
                          role="alert"
                        >
                          {{ fullNameError() || ' ' }}
                        </p>
                      </div>

                      <!-- Email (Row 1, Left) -->
                      <div class="field-group apply-field-email">
                        <label for="job-apply-email" class="field-label apply-field-label">البريد الإلكتروني</label>
                        <div class="apply-input-wrap">
                          <span class="apply-input-icon" aria-hidden="true">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                              <rect x="2" y="4" width="20" height="16" rx="2" />
                              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                            </svg>
                          </span>
                          <input
                            id="job-apply-email"
                            type="email"
                            formControlName="email"
                            autocomplete="email"
                            dir="ltr"
                            placeholder="name@example.com"
                            class="field-input apply-field-input text-left"
                            [class.is-invalid]="!!emailError()"
                            [attr.aria-invalid]="!!emailError()"
                            [attr.aria-describedby]="'job-apply-email-msg'"
                          />
                          <span
                            class="apply-valid-check"
                            [class.is-visible]="isEmailValid() && !emailError()"
                            aria-hidden="true"
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </span>
                        </div>
                        <p
                          id="job-apply-email-msg"
                          class="field-msg apply-field-msg"
                          [class.is-visible]="!!emailError()"
                          role="alert"
                        >
                          {{ emailError() || ' ' }}
                        </p>
                      </div>

                      <!-- Saudi Phone (Row 2, Right) -->
                      <div class="field-group apply-field-phone">
                        <label for="job-apply-phone" class="field-label apply-field-label">رقم الجوال</label>
                        <div
                          class="phone-group apply-phone-group"
                          [class.is-invalid]="!!phoneError()"
                          [class.is-disabled]="applyForm.disabled"
                        >
                          <span class="apply-phone-chip" aria-hidden="true">
                            <svg class="apply-phone-chip-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                            </svg>
                            <span dir="ltr">+966</span>
                          </span>
                          <div class="apply-phone-input-wrap">
                            <input
                              id="job-apply-phone"
                              type="tel"
                              formControlName="phone"
                              autocomplete="tel-national"
                              inputmode="numeric"
                              dir="ltr"
                              maxlength="9"
                              placeholder="5xxxxxxxx"
                              class="phone-input apply-phone-input"
                              [attr.aria-invalid]="!!phoneError()"
                              [attr.aria-describedby]="'job-apply-phone-msg'"
                            />
                            <span
                              class="apply-valid-check"
                              [class.is-visible]="isPhoneValid() && !phoneError()"
                              aria-hidden="true"
                            >
                              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            </span>
                          </div>
                        </div>
                        <p
                          id="job-apply-phone-msg"
                          class="field-msg apply-field-msg"
                          [class.is-visible]="!!phoneError()"
                          role="alert"
                        >
                          {{ phoneError() || ' ' }}
                        </p>
                      </div>
                    </fieldset>

                    <!-- Group 2: Files & Links -->
                    <fieldset class="apply-group">
                      <legend class="sr-only">الملفات والروابط</legend>

                      <!-- CV Drop Box (Row 3 Right on desktop; 4th on phone) -->
                      <div class="field-group apply-field-cv">
                        <label for="job-apply-cv" class="field-label apply-field-label">السيرة الذاتية</label>
                        <div
                          class="cv-dropzone apply-cv-dropzone"
                          [class.is-dragging]="isDragging()"
                          [class.is-selected]="!!selectedFile()"
                          [class.is-invalid]="!!cvError()"
                          [class.is-disabled]="applyForm.disabled"
                          (dragover)="onDragOver($event)"
                          (dragleave)="onDragLeave($event)"
                          (drop)="onDrop($event)"
                        >
                          <input
                            #cvInput
                            id="job-apply-cv"
                            type="file"
                            accept=".pdf,.doc,.docx"
                            class="cv-file-input"
                            [disabled]="applyForm.disabled"
                            (change)="onFileSelected($event)"
                            [attr.aria-invalid]="!!cvError()"
                            [attr.aria-describedby]="'job-apply-cv-msg'"
                          />

                          @if (selectedFile(); as file) {
                            <span class="apply-cv-ok-badge" aria-hidden="true">
                              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                                <polyline points="20 6 9 17 4 12" />
                              </svg>
                            </span>
                            <div class="apply-cv-chip-row">
                              <span class="apply-cv-type-box" aria-hidden="true">
                                {{ fileExtensionBadge(file.name) }}
                              </span>
                              <div class="apply-cv-file-meta">
                                <span class="apply-cv-file-name">{{ file.name }}</span>
                                <span class="apply-cv-file-size tabular-nums">{{ formatFileSize(file.size) }}</span>
                              </div>
                              <button
                                type="button"
                                (click)="removeSelectedFile($event)"
                                [disabled]="applyForm.disabled"
                                class="apply-cv-remove-btn"
                                aria-label="إزالة الملف"
                                title="إزالة الملف"
                              >
                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                  <path d="M18 6 6 18" />
                                  <path d="m6 6 12 12" />
                                </svg>
                              </button>
                            </div>
                          } @else {
                            <div class="apply-cv-empty-col">
                              <span class="apply-cv-icon-box" aria-hidden="true">
                                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round">
                                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                                  <polyline points="17 8 12 3 7 8" />
                                  <line x1="12" y1="3" x2="12" y2="15" />
                                </svg>
                              </span>
                              <div class="apply-cv-empty-copy">
                                <span class="apply-cv-placeholder">اختر ملف السيرة الذاتية أو اسحبه هنا</span>
                                <span class="apply-cv-hint">PDF أو Word بحد أقصى 5 ميجابايت</span>
                              </div>
                            </div>
                          }
                        </div>
                        <p
                          id="job-apply-cv-msg"
                          class="field-msg apply-field-msg"
                          [class.is-visible]="!!cvError()"
                          role="alert"
                        >
                          {{ cvError() || ' ' }}
                        </p>
                      </div>

                      <!-- Portfolio URL (Row 2 Left on desktop; 5th on phone) -->
                      <div class="field-group apply-field-portfolio">
                        <label for="job-apply-portfolio" class="field-label apply-field-label">
                          رابط نماذج أعمال <span class="apply-label-opt">(اختياري)</span>
                        </label>
                        <div class="apply-input-wrap">
                          <span class="apply-input-icon" aria-hidden="true">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                              <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                            </svg>
                          </span>
                          <input
                            id="job-apply-portfolio"
                            type="url"
                            formControlName="portfolioUrl"
                            dir="ltr"
                            placeholder="https://"
                            class="field-input apply-field-input text-left"
                          />
                          <span
                            class="apply-valid-check"
                            [class.is-visible]="isPortfolioFilled()"
                            aria-hidden="true"
                          >
                            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          </span>
                        </div>
                        <p class="field-msg apply-field-msg" aria-hidden="true"> </p>
                      </div>
                    </fieldset>

                    <!-- Group 3: Bio (Row 3 Left on desktop; 6th on phone) -->
                    <fieldset class="apply-group">
                      <legend class="sr-only">نبذة عنك</legend>
                      <div class="field-group apply-field-bio">
                        <label for="job-apply-bio" class="field-label apply-field-label">
                          نبذة عنك <span class="apply-label-opt">(اختياري)</span>
                        </label>
                        <div class="apply-textarea-wrap">
                          <textarea
                            id="job-apply-bio"
                            formControlName="bio"
                            rows="3"
                            maxlength="500"
                            placeholder="أخبرنا باختصار عن خبرتك وأبرز أعمالك..."
                            class="field-textarea apply-bio-textarea"
                          ></textarea>
                          <span class="apply-char-counter tabular-nums" aria-live="off">
                            {{ bioCharCount() }} / 500
                          </span>
                        </div>
                        <p class="field-msg apply-field-msg" aria-hidden="true"> </p>
                      </div>
                    </fieldset>
                  </div>

                  <!-- Footer Row (Stable Height) -->
                  <div class="apply-footer-wrap">
                    <div class="apply-footer-row">
                      <button
                        type="submit"
                        class="apply-submit-btn"
                        [class.is-submitting]="submitting()"
                        [disabled]="submitting() || fieldsLocked()"
                      >
                        @if (submitting()) {
                          <span>جارٍ الإرسال</span>
                          <span class="apply-submit-circle" aria-hidden="true">
                            <span class="apply-spinner"></span>
                          </span>
                        } @else {
                          <span>إرسال الطلب</span>
                          <span class="apply-submit-circle" aria-hidden="true">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M19 12H5" />
                              <path d="m12 19-7-7 7-7" />
                            </svg>
                          </span>
                        }
                      </button>

                      <p
                        class="form-status apply-form-status"
                        [class.is-visible]="statusKind() !== 'idle'"
                        [class.is-success]="statusKind() === 'success'"
                        [class.is-error]="statusKind() === 'error'"
                        aria-live="polite"
                      >
                        {{ statusText() }}
                      </p>
                    </div>
                  </div>

                  <!-- Mobile / Tablet 3-step timeline chip row (<1024px) -->
                  <div class="apply-mobile-timeline" aria-label="ماذا يحدث بعد التقديم؟">
                    <h3 class="apply-mobile-timeline-title m-0">ماذا يحدث بعد التقديم؟</h3>
                    <ol class="apply-mobile-chips">
                      <li class="apply-mobile-chip">
                        <span class="apply-step-pill tabular-nums" aria-hidden="true">01</span>
                        <span class="apply-mobile-chip-label">نراجع طلبك</span>
                      </li>
                      <li class="apply-mobile-chip">
                        <span class="apply-step-pill tabular-nums" aria-hidden="true">02</span>
                        <span class="apply-mobile-chip-label">نتواصل معك</span>
                      </li>
                      <li class="apply-mobile-chip">
                        <span class="apply-step-pill tabular-nums" aria-hidden="true">03</span>
                        <span class="apply-mobile-chip-label">نلتقي بك</span>
                      </li>
                    </ol>
                  </div>
                </form>
              </div>

              <!-- Black Info Panel (Left in RTL on desktop; compact top header on <1024px) -->
              <aside class="apply-info-panel" aria-label="تفاصيل وخطوات التقديم">
                <!-- Decorative background layers -->
                <div class="apply-panel-glow" aria-hidden="true"></div>
                <div class="apply-panel-hex" aria-hidden="true"></div>
                <svg
                  class="apply-panel-circuit"
                  viewBox="0 0 280 220"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    class="apply-circuit-trace apply-circuit-trace-1"
                    pathLength="100"
                    d="M0 185 H88 L128 145 H214"
                    stroke="#ffffff"
                    stroke-opacity="0.18"
                    stroke-width="6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    class="apply-circuit-trace apply-circuit-trace-2"
                    pathLength="100"
                    d="M0 125 H60 L100 85 H174"
                    stroke="#ffffff"
                    stroke-opacity="0.18"
                    stroke-width="6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />
                  <path
                    class="apply-circuit-trace apply-circuit-trace-3"
                    pathLength="100"
                    d="M0 65 H40 L72 33 H126"
                    stroke="#ffffff"
                    stroke-opacity="0.18"
                    stroke-width="6"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  />

                  <g class="apply-circuit-node apply-circuit-node-1">
                    <circle
                      class="apply-circuit-ring apply-circuit-ring-1"
                      cx="230"
                      cy="145"
                      r="12"
                      stroke="#ffffff"
                      stroke-width="5"
                      fill="none"
                    />
                    <circle cx="230" cy="145" r="3.5" fill="#ffffff" fill-opacity="0.5" />
                  </g>

                  <g class="apply-circuit-node apply-circuit-node-2">
                    <circle
                      class="apply-circuit-ring apply-circuit-ring-2"
                      cx="190"
                      cy="85"
                      r="12"
                      stroke="#ffffff"
                      stroke-width="5"
                      fill="none"
                    />
                    <circle cx="190" cy="85" r="3.5" fill="#ffffff" fill-opacity="0.5" />
                  </g>

                  <g class="apply-circuit-node apply-circuit-node-3">
                    <circle
                      class="apply-circuit-ring apply-circuit-ring-3"
                      cx="142"
                      cy="33"
                      r="12"
                      stroke="#ffffff"
                      stroke-width="5"
                      fill="none"
                    />
                    <circle cx="142" cy="33" r="3.5" fill="#ffffff" fill-opacity="0.5" />
                  </g>
                </svg>

                <div class="apply-panel-inner">
                  <div class="apply-panel-job-head">
                    <span class="apply-panel-pill">
                      <span class="apply-panel-pill-dot" aria-hidden="true"></span>
                      <span>الوظيفة</span>
                    </span>

                    <h3 class="apply-panel-title m-0">{{ activeJob.title }}</h3>
                    @if (activeJob.category) {
                      <p class="apply-panel-cat m-0">{{ activeJob.category }}</p>
                    }

                    @if (activeJob.location || activeJob.type) {
                      <ul class="apply-panel-meta">
                        @if (activeJob.location) {
                          <li class="apply-panel-meta-item">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                              <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                              <circle cx="12" cy="10" r="3" />
                            </svg>
                            <span>{{ activeJob.location }}</span>
                          </li>
                        }
                        @if (activeJob.type) {
                          <li class="apply-panel-meta-item">
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                              <circle cx="12" cy="12" r="10" />
                              <polyline points="12 6 12 12 16 14" />
                            </svg>
                            <span>{{ activeJob.type }}</span>
                          </li>
                        }
                      </ul>
                    }
                  </div>

                  <div class="apply-panel-divider" aria-hidden="true"></div>

                  <div class="apply-panel-timeline-wrap">
                    <h4 class="apply-panel-steps-title m-0">ماذا يحدث بعد التقديم؟</h4>
                    <div class="apply-timeline">
                      <div class="apply-timeline-rail" aria-hidden="true">
                        <div class="apply-timeline-rail-fill"></div>
                      </div>
                      <ol class="apply-timeline-list">
                        <li class="apply-timeline-step" style="--step-delay: 200ms;">
                          <span class="apply-timeline-node" aria-hidden="true"></span>
                          <div class="apply-timeline-top">
                            <span class="apply-timeline-text">نراجع طلبك</span>
                            <span class="apply-step-pill tabular-nums" aria-hidden="true">01</span>
                          </div>
                        </li>

                        <li class="apply-timeline-step" style="--step-delay: 750ms;">
                          <span class="apply-timeline-node" aria-hidden="true"></span>
                          <div class="apply-timeline-top">
                            <span class="apply-timeline-text">نتواصل معك</span>
                            <span class="apply-step-pill tabular-nums" aria-hidden="true">02</span>
                          </div>
                        </li>

                        <li class="apply-timeline-step" style="--step-delay: 1300ms;">
                          <span class="apply-timeline-node" aria-hidden="true"></span>
                          <div class="apply-timeline-top">
                            <span class="apply-timeline-text">نلتقي بك</span>
                            <span class="apply-step-pill tabular-nums" aria-hidden="true">03</span>
                          </div>
                        </li>
                      </ol>
                    </div>
                  </div>
                </div>
              </aside>
            }
          </div>
        </div>
      </section>

      <!-- 4. Unified Red CTA Band -->
      <app-cta-band
        headline="لم تجد ما يناسبك؟ شاركنا سيرتك"
        description="نتواصل معك عند توفر فرصة مناسبة لخبرتك."
        [primary]="{ label: 'شاركنا سيرتك' }"
        [secondary]="{ label: 'تواصل معنا', routerLink: '/اتصل-بنا' }"
        (primaryClick)="openGeneralDrawer($event)"
      />

      <!-- 6. Mobile Sticky Apply Bar (<1024px) -->
      @if (!isClosed()) {
        <div
          class="job-mobile-apply-bar"
          [class.is-visible]="mobileBarVisible()"
          [attr.aria-hidden]="!mobileBarVisible()"
        >
          <span class="job-mobile-apply-title">{{ activeJob.title }}</span>
          <button
            type="button"
            (click)="scrollToApply()"
            class="th-btn th-btn-primary job-mobile-apply-btn"
            [tabindex]="mobileBarVisible() ? 0 : -1"
          >
            <span>قدّم الآن</span>
          </button>
        </div>
      }
    } @else {
      <!-- Not-Found State (Unknown Slug) -->
      <app-dark-page-hero
        headingId="job-notfound-hero-title"
        parentLabel="الوظائف"
        parentRoute="/الوظائف"
        title="الوظيفة غير متاحة"
        intro="ربما تم إغلاق هذه الوظيفة أو أن الرابط غير صحيح."
      />

      <section class="job-notfound-section" aria-labelledby="job-notfound-title">
        <div class="th-container">
          <div class="job-notfound-card">
            <div class="jobs-empty-icon" aria-hidden="true">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">
                <path d="M13.5 8.5 7 15" />
                <path d="M7 8.5 13.5 15" />
                <circle cx="10.5" cy="11.5" r="7.5" />
                <path d="m21 21-4.3-4.3" />
              </svg>
            </div>

            <h2 id="job-notfound-title" class="job-notfound-title m-0">
              الوظيفة غير متاحة
            </h2>

            <p class="jobs-empty-text m-0">
              ربما تم إغلاق هذه الوظيفة أو أن الرابط غير صحيح.
            </p>

            <div class="jobs-empty-actions">
              <a routerLink="/الوظائف" class="th-btn th-btn-primary">
                <span>عرض كل الوظائف</span>
              </a>

              <a routerLink="/" class="th-btn careers-btn-outline-black">
                <span>الرئيسية</span>
              </a>
            </div>
          </div>
        </div>
      </section>
    }

    <!-- General Application Side Panel (only for "شاركنا سيرتك") -->
    <app-careers-apply-drawer
      [open]="drawerOpen()"
      [job]="null"
      [returnFocusEl]="drawerTriggerEl()"
      (closePanel)="closeGeneralDrawer()"
    />
  `,
})
export class JobDetailPage {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly destroyRef = inject(DestroyRef);
  private readonly documentRef = inject(DOCUMENT);
  private readonly route = inject(ActivatedRoute);
  private readonly titleSvc = inject(Title);
  private readonly metaSvc = inject(Meta);
  private readonly uiLayout = inject(UiLayout);

  private readonly heroCmp = viewChild<DarkPageHeroComponent>('heroCmp');
  private readonly applySectionEl = viewChild<ElementRef<HTMLElement>>('applySectionEl');
  private readonly firstFieldInput = viewChild<ElementRef<HTMLInputElement>>('firstFieldInput');
  private readonly cvInput = viewChild<ElementRef<HTMLInputElement>>('cvInput');
  private readonly jobBlockEls = viewChildren<ElementRef<HTMLElement>>('jobBlockEl');

  private readonly slug = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')),
    { initialValue: '' },
  );

  protected readonly job = computed<CareerJobItem | null>(() => {
    const rawSlug = this.slug().trim();
    if (!rawSlug) return null;
    let decoded = rawSlug;
    try {
      decoded = decodeURIComponent(rawSlug);
    } catch {
      decoded = rawSlug;
    }
    return (
      CONFIG.careers.jobs.find((j) => j.slug === decoded || j.slug === rawSlug) ?? null
    );
  });

  protected readonly isClosed = computed(() => this.job()?.status === 'closed');

  protected readonly heroButtons = computed<DarkHeroButton[]>(() =>
    this.isClosed()
      ? []
      : [{ label: 'قدّم الآن', variant: 'primary', scrollTarget: 'apply' }],
  );

  protected readonly heroChips = computed<string[]>(() => {
    const active = this.job();
    if (!active) return [];
    return [
      this.isClosed() ? 'مغلقة' : '',
      active.location,
      active.type,
    ].filter((v) => Boolean(v?.trim()));
  });

  protected readonly visibleBlocks = computed<JobBlockDescriptor[]>(() => {
    const active = this.job();
    if (!active) return [];

    const candidates: { key: JobBlockKey; title: string; present: boolean }[] = [
      { key: 'about', title: 'نبذة عن الوظيفة', present: Boolean(active.about?.trim()) },
      {
        key: 'responsibilities',
        title: 'المهام والمسؤوليات',
        present: Boolean(active.responsibilities?.length),
      },
      {
        key: 'requirements',
        title: 'المتطلبات',
        present: Boolean(active.requirements?.length),
      },
      { key: 'skills', title: 'المهارات', present: Boolean(active.skills?.length) },
      { key: 'benefits', title: 'ما نقدمه', present: Boolean(active.benefits?.length) },
    ];

    return candidates
      .filter((c) => c.present)
      .map((c, i) => ({
        key: c.key,
        title: c.title,
        num: String(i + 1).padStart(2, '0'),
      }));
  });

  protected readonly formattedPostedAt = computed(() => {
    const postedAt = this.job()?.postedAt?.trim() ?? '';
    if (!postedAt) return '';
    const parsed = new Date(postedAt);
    if (Number.isNaN(parsed.getTime())) return '';
    try {
      return new Intl.DateTimeFormat('ar-SA', { dateStyle: 'long' }).format(parsed);
    } catch {
      return '';
    }
  });

  protected readonly blocksRevealed = signal<Partial<Record<JobBlockKey, boolean>>>({});
  protected readonly copied = signal(false);
  private readonly browserHref = signal('');

  protected readonly heroPast = signal(false);
  protected readonly applyInView = signal(false);
  protected readonly mobileBarVisible = computed(
    () => Boolean(this.job()) && !this.isClosed() && this.heroPast() && !this.applyInView(),
  );

  protected readonly drawerOpen = signal(false);
  protected readonly drawerTriggerEl = signal<HTMLElement | null>(null);

  protected readonly applyForm = new FormGroup({
    fullName: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    email: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
    phone: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, saudiPhoneValidator],
    }),
    portfolioUrl: new FormControl('', { nonNullable: true }),
    bio: new FormControl('', { nonNullable: true }),
  });

  protected readonly applyRevealed = signal(false);

  private readonly formTick = signal(0);
  protected readonly submitting = signal(false);
  protected readonly fieldsLocked = signal(false);
  protected readonly submitAttempted = signal(false);
  protected readonly selectedFile = signal<File | null>(null);
  protected readonly fileTouched = signal(false);
  protected readonly fileInvalidTypeOrSize = signal(false);
  protected readonly isDragging = signal(false);
  protected readonly statusKind = signal<'idle' | 'success' | 'error'>('idle');
  protected readonly statusText = signal('');

  protected readonly isFullNameValid = computed(() => {
    this.formTick();
    return this.applyForm.controls.fullName.value.trim().length > 0;
  });

  protected readonly isEmailValid = computed(() => {
    this.formTick();
    const ctrl = this.applyForm.controls.email;
    return ctrl.value.trim().length > 0 && ctrl.valid;
  });

  protected readonly isPhoneValid = computed(() => {
    this.formTick();
    const ctrl = this.applyForm.controls.phone;
    return ctrl.value.replace(/[\s-]/g, '').length > 0 && ctrl.valid;
  });

  protected readonly isPortfolioFilled = computed(() => {
    this.formTick();
    return this.applyForm.controls.portfolioUrl.value.trim().length > 0;
  });

  protected readonly isCvValid = computed(
    () => Boolean(this.selectedFile()) && !this.fileInvalidTypeOrSize(),
  );

  protected readonly bioCharCount = computed(() => {
    this.formTick();
    return this.applyForm.controls.bio.value.length;
  });

  protected readonly completedRequiredCount = computed(
    () =>
      (this.isFullNameValid() ? 1 : 0) +
      (this.isEmailValid() ? 1 : 0) +
      (this.isPhoneValid() ? 1 : 0) +
      (this.isCvValid() ? 1 : 0),
  );

  protected readonly progressPercent = computed(() => this.completedRequiredCount() * 25);

  protected readonly shareUrl = computed(() => {
    const live = this.browserHref();
    if (live) return live;
    const active = this.job();
    return active
      ? `${CONFIG.site}/#/الوظائف/${encodeURIComponent(active.slug)}`
      : `${CONFIG.site}/#/الوظائف`;
  });

  protected readonly whatsappShareUrl = computed(() => {
    const title = this.job()?.title ?? '';
    return `https://wa.me/?text=${encodeURIComponent(`${title} ${this.shareUrl()}`)}`;
  });

  protected readonly xShareUrl = computed(() => {
    const title = this.job()?.title ?? '';
    return `https://x.com/intent/post?text=${encodeURIComponent(title)}&url=${encodeURIComponent(this.shareUrl())}`;
  });

  private copyTimer: ReturnType<typeof setTimeout> | null = null;
  private lockTimer: ReturnType<typeof setTimeout> | null = null;
  private isReducedMotion = false;

  constructor() {
    this.applyForm.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.formTick.update((n) => n + 1));

    this.applyForm.statusChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.formTick.update((n) => n + 1));

    // Sync SEO (Title, Meta, robots, JSON-LD) when job resolves or changes
    effect(() => {
      const active = this.job();
      if (active) {
        this.titleSvc.setTitle(`${active.title} | الوظائف | بيت التكنولوجيا`);
        this.metaSvc.updateTag({
          name: 'description',
          content: active.summary || DEFAULT_SITE_DESCRIPTION,
        });
        this.metaSvc.updateTag({
          property: 'og:title',
          content: `${active.title} | الوظائف | بيت التكنولوجيا`,
        });
        this.metaSvc.removeTag("name='robots'");
        this.upsertJobPostingJsonLd(active);
      } else {
        this.titleSvc.setTitle('الوظيفة غير متاحة | بيت التكنولوجيا');
        this.metaSvc.updateTag({
          name: 'description',
          content: 'ربما تم إغلاق هذه الوظيفة أو أن الرابط غير صحيح.',
        });
        this.metaSvc.updateTag({
          property: 'og:title',
          content: 'الوظيفة غير متاحة | بيت التكنولوجيا',
        });
        this.metaSvc.updateTag({
          name: 'robots',
          content: 'noindex',
        });
        this.removeJobPostingJsonLd();
      }
    });

    // Coordinate floating WhatsApp button offset on <1024px
    effect(() => {
      this.uiLayout.mobileApplyBarVisible.set(this.mobileBarVisible());
    });

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) {
        this.revealAllBlocks();
        return;
      }

      this.browserHref.set(window.location.href);
      this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (this.isReducedMotion || typeof IntersectionObserver === 'undefined') {
        this.revealAllBlocks();
        this.applyRevealed.set(true);
      } else {
        const blockNodes = this.jobBlockEls();
        const blockObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              const target = entry.target as HTMLElement;
              const key = target.dataset['blockKey'] as JobBlockKey | undefined;
              if (key) {
                this.blocksRevealed.update((prev) => ({ ...prev, [key]: true }));
              }
              blockObserver.unobserve(target);
            }
          },
          { threshold: 0.15 },
        );
        for (const ref of blockNodes) {
          blockObserver.observe(ref.nativeElement);
        }
        this.destroyRef.onDestroy(() => blockObserver.disconnect());
      }

      // Observe hero and apply section for mobile sticky bar
      if (typeof IntersectionObserver !== 'undefined') {
        const heroEl = this.heroCmp()?.heroElement()?.nativeElement;
        const applyEl = this.applySectionEl()?.nativeElement;

        const heroObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              const scrolledPastTop =
                !entry.isIntersecting && entry.boundingClientRect.bottom <= 80;
              this.heroPast.set(scrolledPastTop);
            }
          },
          { threshold: 0, rootMargin: '-80px 0px 0px 0px' },
        );
        if (heroEl) heroObserver.observe(heroEl);

        const applyObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              this.applyInView.set(entry.isIntersecting);
            }
          },
          { threshold: 0.05 },
        );
        if (applyEl) applyObserver.observe(applyEl);

        const applyRevealObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue;
              this.applyRevealed.set(true);
              applyRevealObserver.disconnect();
              break;
            }
          },
          { threshold: 0.15 },
        );
        if (applyEl) {
          applyRevealObserver.observe(applyEl);
        } else {
          this.applyRevealed.set(true);
        }

        this.destroyRef.onDestroy(() => {
          heroObserver.disconnect();
          applyObserver.disconnect();
          applyRevealObserver.disconnect();
        });
      }
    });

    this.destroyRef.onDestroy(() => {
      this.uiLayout.mobileApplyBarVisible.set(false);
      this.removeJobPostingJsonLd();
      this.metaSvc.removeTag("name='robots'");
      this.metaSvc.updateTag({ name: 'description', content: DEFAULT_SITE_DESCRIPTION });
      this.metaSvc.updateTag({ property: 'og:title', content: DEFAULT_SITE_OG_TITLE });
      if (this.copyTimer) clearTimeout(this.copyTimer);
      if (this.lockTimer) clearTimeout(this.lockTimer);
    });
  }

  protected onHeroAction(btn: DarkHeroButton): void {
    if (btn.scrollTarget === 'apply') {
      this.scrollToApply();
    }
  }

  protected scrollToApply(): void {
    this.applyRevealed.set(true);
    const applyEl = this.applySectionEl()?.nativeElement;
    if (!applyEl) return;

    applyEl.scrollIntoView({
      behavior: this.isReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });

    const inputEl = this.firstFieldInput()?.nativeElement;
    if (inputEl) {
      setTimeout(() => {
        inputEl.focus({ preventScroll: true });
      }, this.isReducedMotion ? 10 : 350);
    }
  }

  protected async copyJobLink(): Promise<void> {
    if (!isPlatformBrowser(this.platformId)) return;
    const url = window.location.href;
    this.browserHref.set(url);

    let copiedOk = false;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        copiedOk = true;
      }
    } catch {
      copiedOk = false;
    }

    if (!copiedOk) {
      const textarea = this.documentRef.createElement('textarea');
      textarea.value = url;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      this.documentRef.body.appendChild(textarea);
      textarea.select();
      try {
        this.documentRef.execCommand('copy');
        copiedOk = true;
      } catch {
        copiedOk = false;
      }
      this.documentRef.body.removeChild(textarea);
    }

    if (copiedOk) {
      this.copied.set(true);
      if (this.copyTimer) clearTimeout(this.copyTimer);
      this.copyTimer = setTimeout(() => {
        this.copyTimer = null;
        this.copied.set(false);
      }, 2000);
    }
  }

  protected openGeneralDrawer(event: Event): void {
    const trigger = (event.currentTarget as HTMLElement | null) ?? null;
    this.drawerTriggerEl.set(trigger);
    this.drawerOpen.set(true);
  }

  protected closeGeneralDrawer(): void {
    this.drawerOpen.set(false);
  }

  protected fullNameError(): string {
    this.formTick();
    const ctrl = this.applyForm.controls.fullName;
    if (!(ctrl.touched || this.submitAttempted())) return '';
    if (ctrl.hasError('required') || !ctrl.value.trim()) {
      return 'هذا الحقل مطلوب';
    }
    return '';
  }

  protected emailError(): string {
    this.formTick();
    const ctrl = this.applyForm.controls.email;
    if (!(ctrl.touched || this.submitAttempted())) return '';
    const trimmed = ctrl.value.trim();
    if (!trimmed || ctrl.hasError('required')) {
      return 'هذا الحقل مطلوب';
    }
    if (ctrl.hasError('email')) {
      return 'يرجى إدخال بريد إلكتروني صحيح';
    }
    return '';
  }

  protected phoneError(): string {
    this.formTick();
    const ctrl = this.applyForm.controls.phone;
    if (!(ctrl.touched || this.submitAttempted())) return '';
    const cleaned = ctrl.value.replace(/[\s-]/g, '');
    if (!cleaned || ctrl.hasError('required')) {
      return 'هذا الحقل مطلوب';
    }
    if (ctrl.hasError('invalidSaudiPhone')) {
      return 'يرجى إدخال رقم جوال سعودي صحيح (9 أرقام تبدأ بـ 5)';
    }
    return '';
  }

  protected cvError(): string {
    if (this.fileInvalidTypeOrSize()) {
      return 'الملفات المسموحة PDF أو Word بحجم أقصى 5 ميجابايت';
    }
    if (!(this.fileTouched() || this.submitAttempted())) return '';
    if (!this.selectedFile()) {
      return 'هذا الحقل مطلوب';
    }
    return '';
  }

  protected formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.round(kb)} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
  }

  protected fileExtensionBadge(fileName: string): string {
    return fileName.toLowerCase().endsWith('.pdf') ? 'PDF' : 'DOC';
  }

  protected onFileSelected(event: Event): void {
    const inputEl = event.target as HTMLInputElement;
    const file = inputEl.files?.[0] ?? null;
    this.handleCandidateFile(file);
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    if (this.applyForm.disabled) return;
    this.isDragging.set(true);
  }

  protected onDragLeave(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.isDragging.set(false);
    if (this.applyForm.disabled) return;
    const file = event.dataTransfer?.files?.[0] ?? null;
    this.handleCandidateFile(file);
  }

  protected removeSelectedFile(event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    if (this.applyForm.disabled) return;

    this.selectedFile.set(null);
    this.fileInvalidTypeOrSize.set(false);
    this.fileTouched.set(true);
    const inputEl = this.cvInput()?.nativeElement;
    if (inputEl) inputEl.value = '';
  }

  private handleCandidateFile(file: File | null): void {
    this.fileTouched.set(true);
    if (!file) {
      return;
    }

    const lower = file.name.toLowerCase();
    const hasValidExt = ALLOWED_CV_EXTENSIONS.some((ext) => lower.endsWith(ext));
    const hasValidSize = file.size > 0 && file.size <= MAX_CV_SIZE_BYTES;

    if (!hasValidExt || !hasValidSize) {
      this.selectedFile.set(null);
      this.fileInvalidTypeOrSize.set(true);
      const inputEl = this.cvInput()?.nativeElement;
      if (inputEl) inputEl.value = '';
      return;
    }

    this.fileInvalidTypeOrSize.set(false);
    this.selectedFile.set(file);
  }

  protected async onSubmit(): Promise<void> {
    if (this.submitting() || this.fieldsLocked()) return;

    const activeJob = this.job();
    if (!activeJob || activeJob.status === 'closed') return;

    this.submitAttempted.set(true);
    this.fileTouched.set(true);
    this.applyForm.markAllAsTouched();
    this.formTick.update((n) => n + 1);

    const hasNameError = !this.applyForm.controls.fullName.value.trim();
    const hasEmailError =
      !this.applyForm.controls.email.value.trim() || this.applyForm.controls.email.invalid;
    const hasPhoneError =
      !this.applyForm.controls.phone.value.replace(/[\s-]/g, '') ||
      this.applyForm.controls.phone.invalid;
    const cv = this.selectedFile();

    if (
      hasNameError ||
      hasEmailError ||
      hasPhoneError ||
      !cv ||
      this.fileInvalidTypeOrSize()
    ) {
      return;
    }

    this.submitting.set(true);
    this.statusKind.set('idle');
    this.statusText.set('');

    const payload = {
      job: activeJob.slug,
      jobId: activeJob.id,
      jobTitle: activeJob.title,
      subject: `طلب توظيف: ${activeJob.title}`,
      fullName: this.applyForm.controls.fullName.value.trim(),
      email: this.applyForm.controls.email.value.trim(),
      phone: `+966${this.applyForm.controls.phone.value.replace(/[\s-]/g, '')}`,
      portfolioUrl: this.applyForm.controls.portfolioUrl.value.trim(),
      bio: this.applyForm.controls.bio.value.trim(),
      cvFileName: cv.name,
      cvFileSize: cv.size,
    };

    try {
      await CONFIG.careers.onApply(payload);
      this.submitting.set(false);
      this.statusKind.set('success');
      this.statusText.set('تم استلام طلبك، سنتواصل معك قريباً.');

      this.submitAttempted.set(false);
      this.fileTouched.set(false);
      this.fileInvalidTypeOrSize.set(false);
      this.selectedFile.set(null);
      const inputEl = this.cvInput()?.nativeElement;
      if (inputEl) inputEl.value = '';

      this.applyForm.reset();
      this.applyForm.disable();
      this.fieldsLocked.set(true);

      if (this.lockTimer) clearTimeout(this.lockTimer);
      this.lockTimer = setTimeout(() => {
        this.lockTimer = null;
        this.fieldsLocked.set(false);
        this.applyForm.enable();
      }, 3000);
    } catch {
      this.submitting.set(false);
      this.statusKind.set('error');
      this.statusText.set('تعذّر الإرسال، حاول مرة أخرى.');
    }
  }

  private revealAllBlocks(): void {
    this.blocksRevealed.set({
      about: true,
      responsibilities: true,
      requirements: true,
      skills: true,
      benefits: true,
    });
  }

  private upsertJobPostingJsonLd(activeJob: CareerJobItem): void {
    const head = this.documentRef.head;
    if (!head) return;

    this.removeJobPostingJsonLd();

    const employmentType =
      activeJob.type === 'دوام كامل'
        ? 'FULL_TIME'
        : activeJob.type === 'دوام جزئي'
          ? 'PART_TIME'
          : activeJob.type;

    const jsonLd: Record<string, unknown> = {
      '@context': 'https://schema.org',
      '@type': 'JobPosting',
      title: activeJob.title,
      description: activeJob.about || activeJob.summary,
      employmentType,
      jobLocation: {
        '@type': 'Place',
        address: {
          '@type': 'PostalAddress',
          addressLocality: activeJob.location || 'الرياض',
          addressCountry: 'SA',
        },
      },
      hiringOrganization: {
        '@type': 'Organization',
        name: 'بيت التكنولوجيا',
        sameAs: CONFIG.site,
      },
    };

    if (activeJob.postedAt?.trim()) {
      jsonLd['datePosted'] = activeJob.postedAt.trim();
    }

    const scriptEl = this.documentRef.createElement('script');
    scriptEl.id = JSON_LD_SCRIPT_ID;
    scriptEl.type = 'application/ld+json';
    scriptEl.textContent = JSON.stringify(jsonLd);
    head.appendChild(scriptEl);
  }

  private removeJobPostingJsonLd(): void {
    const existing = this.documentRef.getElementById(JSON_LD_SCRIPT_ID);
    if (existing?.parentNode) {
      existing.parentNode.removeChild(existing);
    }
  }
}
