import {
  ChangeDetectionStrategy,
  Component,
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
import { toSignal } from '@angular/core/rxjs-interop';
import { Meta, Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs/operators';
import {
  CONFIG,
  PROJECTS,
  ProjectChallengeItem,
  ProjectDetails,
  ProjectMetricItem,
  ProjectStackItem,
} from '../../data/tech-house.data';
import { RevealDirective } from '../../directives/reveal.directive';
import { DarkPageHeroComponent } from '../../components/dark-page-hero/dark-page-hero';
import { SafeImgComponent } from '../../components/safe-img/safe-img';
import { SectionHeadingComponent } from '../../components/section-heading/section-heading';
import { CtaBandComponent } from '../../components/cta-band/cta-band';

interface BidiSegment {
  text: string;
  ltr: boolean;
}

type ProjectTabId = 'approach' | 'challenges' | 'result';

interface ProjectTabDef {
  id: ProjectTabId;
  label: string;
}

const DEFAULT_SITE_DESCRIPTION =
  'تصنف شركة بيت التكنولوجيا ضمن أفضل شركات التسويق الرقمي في السعودية، بخبرة تتجاوز 8 سنوات في السوق السعودي، وشراكات مع أبرز العلامات التجارية في المملكة.';

function splitBidiSegments(input: string): BidiSegment[] {
  if (!input) return [];
  const latinWordPattern = /[A-Za-z][A-Za-z0-9+._-]*/g;
  const segments: BidiSegment[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(latinWordPattern)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      segments.push({ text: input.slice(lastIndex, start), ltr: false });
    }
    segments.push({ text: match[0], ltr: true });
    lastIndex = start + match[0].length;
  }

  if (lastIndex < input.length) {
    segments.push({ text: input.slice(lastIndex), ltr: false });
  }

  return segments;
}

function parseMetricDisplay(raw: string): { prefix: string; target: number; decimals: number; suffix: string } | null {
  const trimmed = raw.trim();
  const match = trimmed.match(/^([^\d.-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  if (!match) return null;
  const target = Number.parseFloat(match[2]);
  if (!Number.isFinite(target)) return null;
  const dotIdx = match[2].indexOf('.');
  const decimals = dotIdx >= 0 ? match[2].length - dotIdx - 1 : 0;
  return {
    prefix: match[1] ?? '',
    target,
    decimals,
    suffix: match[3] ?? '',
  };
}

@Component({
  selector: 'app-project-detail-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    RevealDirective,
    DarkPageHeroComponent,
    SafeImgComponent,
    SectionHeadingComponent,
    CtaBandComponent,
  ],
  template: `
    <app-dark-page-hero
      headingId="project-hero-title"
      parentLabel="أعمالنا"
      parentRoute="/المشاريع"
      [title]="project().title"
      [intro]="project().intro || project().cardSummary || project().description"
    />

    <section class="pj-main-section">
      <div class="th-container">
        <!-- Cover Image (Right in RTL) + Info Card (Left in RTL, Aligned) -->
        <div class="pj-cover-row">
          <div
            appReveal
            class="pj-cover-media overflow-hidden rounded-[1.25rem] border bg-white"
          >
            <app-safe-img [src]="project().image" [alt]="project().imageAlt" />
          </div>

          <div #revealCardEl class="pj-info-card pj-reveal" [style.--i]="1">
            <h3 class="pj-info-title">
              <span class="pj-info-bar" aria-hidden="true"></span>
              <span>{{ project().factsTitle || 'معلومات عن المشروع' }}</span>
            </h3>

            <div class="pj-info-list">
              @for (item of cardFacts(); track item.label; let idx = $index) {
                <div class="pj-info-row">
                  <span class="pj-info-icon" aria-hidden="true">
                    @switch (infoIconKey(item.label, idx)) {
                      @case ('briefcase') {
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="1.8"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        >
                          <rect x="2" y="7" width="20" height="14" rx="2" />
                          <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                        </svg>
                      }
                      @case ('building') {
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="1.8"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        >
                          <rect x="4" y="2" width="16" height="20" rx="2" />
                          <path d="M9 22v-4h6v4" />
                          <path d="M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01" />
                        </svg>
                      }
                      @case ('calendar') {
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="1.8"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        >
                          <rect x="3" y="4" width="18" height="18" rx="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                      }
                      @case ('clock') {
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          stroke-width="1.8"
                          stroke-linecap="round"
                          stroke-linejoin="round"
                        >
                          <circle cx="12" cy="12" r="9" />
                          <polyline points="12 7 12 12 15.5 14" />
                        </svg>
                      }
                    }
                  </span>

                  <div>
                    <div class="pj-info-label">{{ item.label }}</div>
                    <div class="pj-info-value">
                      @for (seg of splitBidi(item.value); track $index) {
                        @if (seg.ltr) {
                          <span dir="ltr" style="unicode-bidi: isolate">{{ seg.text }}</span>
                        } @else {
                          {{ seg.text }}
                        }
                      }
                    </div>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>

        <!-- 2. Stack Strip «ركائز المشروع» -->
        @if (stackItems().length > 0) {
          <section
            #revealCardEl
            class="pj-stack-card pj-reveal"
            aria-labelledby="pj-stack-title"
            [style.--i]="0"
          >
            <div class="pj-stack-art" aria-hidden="true">
              <svg class="pj-stack-circuit" viewBox="0 0 180 90" fill="none">
                <path
                  d="M0 68 H68 L100 36 H146"
                  stroke="var(--border)"
                  stroke-width="2"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                />
                <circle cx="154" cy="36" r="5" fill="none" stroke="var(--border)" stroke-width="2" />
              </svg>
            </div>

            <div class="pj-stack-inner">
              <div class="pj-stack-label">
                <span class="pj-stack-icon-box" aria-hidden="true">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    stroke-width="1.8"
                    stroke-linecap="round"
                    stroke-linejoin="round"
                  >
                    <circle cx="6" cy="6" r="2.5" />
                    <circle cx="18" cy="6" r="2.5" />
                    <circle cx="12" cy="18" r="2.5" />
                    <path d="M8.5 6H15.5" />
                    <path d="M7.2 8.2 10.8 15.8" />
                    <path d="M16.8 8.2 13.2 15.8" />
                  </svg>
                </span>

                <div>
                  <h2 id="pj-stack-title" class="pj-stack-title">ركائز المشروع</h2>
                  <p class="pj-stack-sub">التقنيات المستخدمة</p>
                </div>
              </div>

              <div class="pj-stack-divider" aria-hidden="true"></div>

              <ul class="pj-stack-list">
                @for (item of stackItems(); track item.name; let idx = $index) {
                  <li class="pj-stack-item" [style.--i]="idx">
                    <div class="pj-stack-pill">
                      @if (item.logo && !stackLogoFailed()[item.name]) {
                        <img
                          [src]="item.logo"
                          alt=""
                          aria-hidden="true"
                          class="pj-stack-pill-logo"
                          referrerpolicy="no-referrer"
                          (error)="markStackLogoFailed(item.name)"
                        />
                      } @else {
                        @switch (stackIconKey(item.name)) {
                          @case ('angular') {
                            <svg
                              class="pj-stack-pill-svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="1.75"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M12 2.5 3.5 5.8 5 17.2 12 21.5l7-4.3 1.5-11.4Z" />
                              <path d="m8.8 15.5 3.2-7.5 3.2 7.5" />
                              <path d="M9.8 13.2h4.4" />
                            </svg>
                          }
                          @case ('laravel') {
                            <svg
                              class="pj-stack-pill-svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="1.75"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              aria-hidden="true"
                            >
                              <path d="m12 2.5 8.5 4.9v9.2L12 21.5 3.5 16.6V7.4Z" />
                              <path d="M12 12.2 20.5 7.4" />
                              <path d="M12 12.2 3.5 7.4" />
                              <path d="M12 12.2v9.3" />
                            </svg>
                          }
                          @case ('sql') {
                            <svg
                              class="pj-stack-pill-svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="1.75"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              aria-hidden="true"
                            >
                              <ellipse cx="12" cy="5.5" rx="7.5" ry="2.8" />
                              <path d="M4.5 5.5v13c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8v-13" />
                              <path d="M4.5 12c0 1.55 3.36 2.8 7.5 2.8s7.5-1.25 7.5-2.8" />
                            </svg>
                          }
                          @default {
                            <svg
                              class="pj-stack-pill-svg"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="1.75"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              aria-hidden="true"
                            >
                              <rect x="6" y="6" width="12" height="12" rx="2" />
                              <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
                            </svg>
                          }
                        }
                      }

                      <span dir="ltr" style="unicode-bidi: isolate" class="pj-stack-pill-name">
                        {{ item.name }}
                      </span>
                    </div>
                  </li>
                }
              </ul>
            </div>
          </section>
        }

        <!-- 3. Two-Column Area: Tabs on Right + Sticky Aside on Left -->
        <div class="pj-two-col">
          <!-- Right Column: Tabs & Stacked Panels -->
          @if (visibleTabs().length > 0) {
            <div class="pj-tabs-col">
              @if (visibleTabs().length > 1) {
                <div #tabsScrollEl #revealCardEl class="pj-tabs-scroll pj-reveal" [style.--i]="1">
                  <div
                    #tabsTrackEl
                    class="pj-tabs-track"
                    role="tablist"
                    aria-label="تفاصيل المشروع"
                  >
                    @for (tab of visibleTabs(); track tab.id; let idx = $index) {
                      <button
                        #tabBtnEl
                        type="button"
                        role="tab"
                        [attr.id]="'pj-tab-' + tab.id"
                        class="pj-tab-btn"
                        [class.is-active]="activeTab() === tab.id"
                        [attr.aria-selected]="activeTab() === tab.id ? 'true' : 'false'"
                        [attr.aria-controls]="'pj-panel-' + tab.id"
                        [attr.tabindex]="activeTab() === tab.id ? 0 : -1"
                        (click)="selectTab(tab.id)"
                        (keydown)="onTabKeydown($event, idx)"
                      >
                        @switch (tab.id) {
                          @case ('approach') {
                            <svg
                              class="pj-tab-icon"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="1.8"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5" />
                              <path d="M9 18h6" />
                              <path d="M10 22h4" />
                            </svg>
                          }
                          @case ('challenges') {
                            <svg
                              class="pj-tab-icon"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="1.8"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              aria-hidden="true"
                            >
                              <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                              <line x1="4" y1="22" x2="4" y2="15" />
                            </svg>
                          }
                          @case ('result') {
                            <svg
                              class="pj-tab-icon"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="1.8"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                              aria-hidden="true"
                            >
                              <circle cx="12" cy="12" r="9" />
                              <path d="m9 12 2 2 4-4" />
                            </svg>
                          }
                        }
                        <span>{{ tab.label }}</span>
                      </button>
                    }

                    <span
                      class="pj-tab-indicator"
                      aria-hidden="true"
                      [style.width.px]="indicatorWidth()"
                      [style.transform]="'translateX(' + indicatorLeft() + 'px)'"
                    ></span>
                  </div>
                </div>
              }

              <div
                #revealCardEl
                class="pj-panels-stage pj-reveal"
                [class.is-single]="visibleTabs().length === 1"
                [style.--i]="2"
              >
                @if (hasApproach()) {
                  <div
                    role="tabpanel"
                    id="pj-panel-approach"
                    aria-labelledby="pj-tab-approach"
                    class="pj-panel"
                    [class.is-active]="activeTab() === 'approach'"
                    [attr.aria-hidden]="activeTab() === 'approach' ? null : 'true'"
                    [attr.inert]="activeTab() === 'approach' ? null : ''"
                    [attr.tabindex]="activeTab() === 'approach' ? 0 : null"
                  >
                    @for (para of approachParagraphs(); track $index) {
                      @if ($index === 0) {
                        <p class="pj-approach-lead">
                          @for (seg of splitBidi(para); track $index) {
                            @if (seg.ltr) {
                              <span dir="ltr" style="unicode-bidi: isolate">{{ seg.text }}</span>
                            } @else {
                              {{ seg.text }}
                            }
                          }
                        </p>
                      } @else {
                        <p class="pj-approach-para">
                          @for (seg of splitBidi(para); track $index) {
                            @if (seg.ltr) {
                              <span dir="ltr" style="unicode-bidi: isolate">{{ seg.text }}</span>
                            } @else {
                              {{ seg.text }}
                            }
                          }
                        </p>
                      }
                    }

                    @if (approachPoints().length > 0) {
                      <ul class="pj-approach-points">
                        @for (pt of approachPoints(); track pt) {
                          <li class="pj-approach-point">
                            <span class="pj-approach-check" aria-hidden="true">
                              <svg
                                width="14"
                                height="14"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="2.5"
                                stroke-linecap="round"
                                stroke-linejoin="round"
                              >
                                <path d="m5 12 5 5L20 7" />
                              </svg>
                            </span>
                            <span>
                              @for (seg of splitBidi(pt); track $index) {
                                @if (seg.ltr) {
                                  <span dir="ltr" style="unicode-bidi: isolate">{{ seg.text }}</span>
                                } @else {
                                  {{ seg.text }}
                                }
                              }
                            </span>
                          </li>
                        }
                      </ul>
                    }
                  </div>
                }

                @if (hasChallenges()) {
                  <div
                    role="tabpanel"
                    id="pj-panel-challenges"
                    aria-labelledby="pj-tab-challenges"
                    class="pj-panel"
                    [class.is-active]="activeTab() === 'challenges'"
                    [attr.aria-hidden]="activeTab() === 'challenges' ? null : 'true'"
                    [attr.inert]="activeTab() === 'challenges' ? null : ''"
                    [attr.tabindex]="activeTab() === 'challenges' ? 0 : null"
                  >
                    <ol class="pj-challenges-list">
                      @for (ch of challengeItems(); track ch.title; let idx = $index) {
                        <li class="pj-challenge-row">
                          <span class="pj-challenge-icon" aria-hidden="true">
                            @switch (idx % 3) {
                              @case (0) {
                                <svg
                                  width="22"
                                  height="22"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  stroke-width="1.8"
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                >
                                  <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" />
                                  <line x1="4" y1="22" x2="4" y2="15" />
                                </svg>
                              }
                              @case (1) {
                                <svg
                                  width="22"
                                  height="22"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  stroke-width="1.8"
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                >
                                  <polygon points="12 2 2 7 12 12 22 7 12 2" />
                                  <polyline points="2 17 12 22 22 17" />
                                  <polyline points="2 12 12 17 22 12" />
                                </svg>
                              }
                              @case (2) {
                                <svg
                                  width="22"
                                  height="22"
                                  viewBox="0 0 24 24"
                                  fill="none"
                                  stroke="currentColor"
                                  stroke-width="1.8"
                                  stroke-linecap="round"
                                  stroke-linejoin="round"
                                >
                                  <path d="m12 14 4-4" />
                                  <path d="M3.34 19a10 10 0 1 1 17.32 0" />
                                </svg>
                              }
                            }
                          </span>

                          <div class="pj-challenge-body">
                            <h3 class="pj-challenge-title">{{ ch.title }}</h3>
                            <p class="pj-challenge-text">
                              @for (seg of splitBidi(ch.text); track $index) {
                                @if (seg.ltr) {
                                  <span dir="ltr" style="unicode-bidi: isolate">{{ seg.text }}</span>
                                } @else {
                                  {{ seg.text }}
                                }
                              }
                            </p>
                          </div>

                          <span class="pj-challenge-ghost tabular-nums" aria-hidden="true">
                            {{ formatTwoDigits(idx + 1) }}
                          </span>
                        </li>
                      }
                    </ol>
                  </div>
                }

                @if (hasResult()) {
                  <div
                    role="tabpanel"
                    id="pj-panel-result"
                    aria-labelledby="pj-tab-result"
                    class="pj-panel"
                    [class.is-active]="activeTab() === 'result'"
                    [attr.aria-hidden]="activeTab() === 'result' ? null : 'true'"
                    [attr.inert]="activeTab() === 'result' ? null : ''"
                    [attr.tabindex]="activeTab() === 'result' ? 0 : null"
                  >
                    @if (resultSummary(); as summaryText) {
                      <div class="pj-result-callout">
                        <div class="pj-dark-glow" aria-hidden="true"></div>
                        <div class="pj-dark-hex" aria-hidden="true"></div>
                        <svg class="pj-dark-circuit" viewBox="0 0 260 120" fill="none" aria-hidden="true">
                          <path
                            d="M0 90 H84 L118 56 H198"
                            stroke="#ffffff"
                            stroke-opacity="0.14"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          />
                          <circle cx="206" cy="56" r="6" fill="#0d0d0d" stroke="#ffffff" stroke-opacity="0.24" stroke-width="2" />
                          <path
                            d="M28 120 V86 L62 52 H122"
                            stroke="#ffffff"
                            stroke-opacity="0.14"
                            stroke-width="2"
                            stroke-linecap="round"
                            stroke-linejoin="round"
                          />
                          <circle cx="130" cy="52" r="5" fill="#0d0d0d" stroke="#ffffff" stroke-opacity="0.24" stroke-width="2" />
                        </svg>

                        <div class="pj-result-inner">
                          <span class="pj-result-badge" aria-hidden="true">
                            <svg
                              width="20"
                              height="20"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              stroke-width="2"
                              stroke-linecap="round"
                              stroke-linejoin="round"
                            >
                              <path d="m5 12 5 5L20 7" />
                            </svg>
                          </span>

                          <p class="pj-result-summary">
                            @for (seg of splitBidi(summaryText); track $index) {
                              @if (seg.ltr) {
                                <span dir="ltr" style="unicode-bidi: isolate">{{ seg.text }}</span>
                              } @else {
                                {{ seg.text }}
                              }
                            }
                          </p>
                        </div>
                      </div>
                    }

                    @if (resultMetrics().length > 0) {
                      <div #metricsBlockEl class="pj-result-metrics">
                        @for (metric of resultMetrics(); track metric.label; let mIdx = $index) {
                          <div class="pj-metric-card">
                            <span dir="ltr" class="pj-metric-val tabular-nums">
                              {{ displayedMetrics()[mIdx] ?? metric.value }}
                            </span>
                            <span class="pj-metric-label">{{ metric.label }}</span>
                          </div>
                        }
                      </div>
                    }

                    @if (resultPoints().length > 0) {
                      <div class="pj-result-points">
                        @for (pt of resultPoints(); track pt; let idx = $index) {
                          <div class="pj-result-card">
                            <span class="pj-result-card-icon" aria-hidden="true">
                              @switch (idx % 3) {
                                @case (0) {
                                  <svg
                                    width="22"
                                    height="22"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="1.8"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                  >
                                    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
                                    <polyline points="16 7 22 7 22 13" />
                                  </svg>
                                }
                                @case (1) {
                                  <svg
                                    width="22"
                                    height="22"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="1.8"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                  >
                                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                                    <circle cx="12" cy="12" r="3" />
                                  </svg>
                                }
                                @case (2) {
                                  <svg
                                    width="22"
                                    height="22"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    stroke-width="1.8"
                                    stroke-linecap="round"
                                    stroke-linejoin="round"
                                  >
                                    <path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z" />
                                    <circle cx="12" cy="12" r="3" />
                                  </svg>
                                }
                              }
                            </span>

                            <p class="pj-result-card-text">
                              @for (seg of splitBidi(pt); track $index) {
                                @if (seg.ltr) {
                                  <span dir="ltr" style="unicode-bidi: isolate">{{ seg.text }}</span>
                                } @else {
                                  {{ seg.text }}
                                }
                              }
                            </p>
                          </div>
                        }
                      </div>
                    }
                  </div>
                }
              </div>
            </div>
          }

          <!-- Left Column: Sticky Aside (Contact Card) -->
          <aside class="pj-aside">
            <div #revealCardEl class="pj-contact-card pj-reveal" [style.--i]="2">
              <div class="pj-dark-glow" aria-hidden="true"></div>
              <svg class="pj-dark-circuit" viewBox="0 0 260 120" fill="none" aria-hidden="true">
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

              <div class="pj-contact-inner">
                <div class="sd-group-pill">
                  <span class="sd-pill-dot" aria-hidden="true"></span>
                  <span>تواصل معنا</span>
                </div>

                <h3 class="pj-contact-title">نجاحك الرقمي يبدأ بخطوة معنا</h3>
                <p class="pj-contact-text">بداية تصنع الفرق.</p>

                <div class="pj-contact-actions">
                  <a routerLink="/اتصل-بنا" class="th-btn th-btn-primary pj-contact-btn">
                    <span>احجز موعدك</span>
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

                  <a
                    [href]="config.whatsapp"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="th-btn th-btn-outline-white pj-contact-btn"
                  >
                    <svg
                      class="w-4 h-4 shrink-0"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.8"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                      <path d="M9.5 9.2c.2-.4.4-.4.7-.4h.5c.2 0 .4.1.5.4l.7 1.6c.1.2.1.5-.1.7l-.5.6c-.1.1-.1.3 0 .5.6.9 1.3 1.6 2.2 2.2.2.1.4.1.5 0l.6-.5c.2-.2.5-.2.7-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3 0 .5-.4.7-.5.3-1.4.5-2.5.2-1.3-.4-2.8-1.3-4.1-2.6-1.3-1.3-2.2-2.8-2.6-4.1-.3-1.1-.1-2 .2-2.5z" />
                    </svg>
                    <span>تواصل عبر واتساب</span>
                  </a>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <!-- Other Projects -->
    <section class="th-section" style="background-color: var(--bg-soft);">
      <div class="th-container flex flex-col gap-10">
        <div appReveal>
          <app-section-heading
            title="أعمال أخرى"
            actionLabel="كل الأعمال"
            actionRoute="/المشاريع"
          />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          @for (other of otherProjects(); track other.slug; let idx = $index) {
            <a
              [routerLink]="['/المشاريع', other.slug]"
              appReveal
              [appRevealIndex]="idx"
              class="th-card th-card-hover overflow-hidden flex flex-col sm:flex-row group"
            >
              <div class="sm:w-48 aspect-[16/10] sm:aspect-auto shrink-0 overflow-hidden">
                <app-safe-img [src]="other.image" [alt]="other.imageAlt" />
              </div>
              <div class="p-5 flex flex-col justify-center gap-2">
                <span class="th-eyebrow">{{ other.category }}</span>
                <h3 class="th-h3 m-0 text-lg transition-colors group-hover:text-[var(--brand)]">
                  {{ other.title }}
                </h3>
              </div>
            </a>
          }
        </div>
      </div>
    </section>

    <app-cta-band />
  `,
})
export class ProjectDetailPage {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly route = inject(ActivatedRoute);
  private readonly titleSvc = inject(Title);
  private readonly metaSvc = inject(Meta);
  private readonly destroyRef = inject(DestroyRef);

  private readonly tabsScrollEl = viewChild<ElementRef<HTMLElement>>('tabsScrollEl');
  private readonly tabsTrackEl = viewChild<ElementRef<HTMLElement>>('tabsTrackEl');
  private readonly tabBtnEls = viewChildren<ElementRef<HTMLButtonElement>>('tabBtnEl');
  private readonly revealCardEls = viewChildren<ElementRef<HTMLElement>>('revealCardEl');
  private readonly metricsBlockEl = viewChild<ElementRef<HTMLElement>>('metricsBlockEl');

  protected readonly config = CONFIG;

  private readonly slug = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('slug') ?? '')),
    { initialValue: '' },
  );

  protected readonly project = computed(() => {
    const s = this.slug().trim();
    return (
      PROJECTS.find((p) => p.slug === s) ??
      (s
        ? PROJECTS.find(
            (p) =>
              p.slug.startsWith(`${s}-`) ||
              p.slug.includes(s) ||
              p.shortTitle === s,
          )
        : undefined) ??
      PROJECTS[0]
    );
  });

  protected readonly projectDetails = computed<ProjectDetails>(() => {
    const p = this.project();
    const cfgDetails = CONFIG.projects.find((item) => item.slug === p.slug)?.details;
    return cfgDetails ?? p.details ?? {};
  });

  protected readonly stackItems = computed<ProjectStackItem[]>(() => {
    const items = this.projectDetails().stack ?? [];
    return items.filter((item) => Boolean(item?.name?.trim()));
  });

  protected readonly approachParagraphs = computed<string[]>(() => {
    const list = this.projectDetails().approach ?? [];
    return list.filter((text) => Boolean(text?.trim()));
  });

  protected readonly approachPoints = computed<string[]>(() => {
    const list = this.projectDetails().approachPoints ?? [];
    return list.filter((text) => Boolean(text?.trim()));
  });

  protected readonly challengeItems = computed<ProjectChallengeItem[]>(() => {
    const list = this.projectDetails().challenges ?? [];
    return list.filter((item) => Boolean(item?.title?.trim() || item?.text?.trim()));
  });

  protected readonly resultSummary = computed<string>(() => {
    return this.projectDetails().result?.summary?.trim() ?? '';
  });

  protected readonly resultPoints = computed<string[]>(() => {
    const list = this.projectDetails().result?.points ?? [];
    return list.filter((text) => Boolean(text?.trim()));
  });

  protected readonly resultMetrics = computed<ProjectMetricItem[]>(() => {
    const list = this.projectDetails().result?.metrics ?? [];
    return list.filter((m) => Boolean(m?.value?.trim() && m?.label?.trim()));
  });

  protected readonly hasApproach = computed(
    () => this.approachParagraphs().length > 0 || this.approachPoints().length > 0,
  );

  protected readonly hasChallenges = computed(() => this.challengeItems().length > 0);

  protected readonly hasResult = computed(
    () =>
      Boolean(this.resultSummary()) ||
      this.resultPoints().length > 0 ||
      this.resultMetrics().length > 0,
  );

  protected readonly visibleTabs = computed<ProjectTabDef[]>(() => {
    const tabs: ProjectTabDef[] = [];
    if (this.hasApproach()) tabs.push({ id: 'approach', label: 'نهجنا' });
    if (this.hasChallenges()) tabs.push({ id: 'challenges', label: 'التحديات' });
    if (this.hasResult()) tabs.push({ id: 'result', label: 'النتيجة' });
    return tabs;
  });

  protected readonly cardFacts = computed(() => {
    const p = this.project();
    const list = p.facts ?? p.highlights;
    return list.filter(
      (item) => Boolean(item.value?.trim()) && item.label.trim() !== 'ركائز المشروع',
    );
  });

  protected readonly otherProjects = computed(() =>
    PROJECTS.filter((p) => p.slug !== this.project().slug),
  );

  protected readonly activeTab = signal<ProjectTabId>('approach');
  protected readonly stackLogoFailed = signal<Record<string, boolean>>({});
  protected readonly indicatorLeft = signal(0);
  protected readonly indicatorWidth = signal(0);
  protected readonly displayedMetrics = signal<string[]>([]);

  private readonly browserReady = signal(false);
  private isReducedMotion = false;
  private indicatorRafId: number | null = null;
  private metricRafId: number | null = null;
  private metricsAnimatedForSlug = '';

  constructor() {
    effect(() => {
      const p = this.project();
      this.titleSvc.setTitle(p.metaTitle || `${p.shortTitle} | بيت التكنولوجيا`);
      const desc = p.intro || p.cardSummary || p.description;
      if (desc) {
        this.metaSvc.updateTag({ name: 'description', content: desc });
      }

      const firstTab = this.visibleTabs()[0]?.id ?? 'approach';
      this.activeTab.set(firstTab);
      this.stackLogoFailed.set({});
      this.metricsAnimatedForSlug = '';
      this.displayedMetrics.set(this.resultMetrics().map((m) => m.value));
    });

    // Update sliding red indicator bar under active tab & recompute on resize
    effect((onCleanup) => {
      if (!this.browserReady()) return;
      void this.project();
      void this.activeTab();
      const tabs = this.visibleTabs();
      if (tabs.length <= 1) return;

      const updateIndicator = () => {
        if (this.indicatorRafId !== null) cancelAnimationFrame(this.indicatorRafId);
        this.indicatorRafId = requestAnimationFrame(() => {
          this.indicatorRafId = null;
          const btns = this.tabBtnEls().map((el) => el.nativeElement);
          const idx = tabs.findIndex((t) => t.id === this.activeTab());
          const btn = btns[idx >= 0 ? idx : 0];
          if (!btn) return;
          this.indicatorLeft.set(btn.offsetLeft);
          this.indicatorWidth.set(btn.offsetWidth);
        });
      };

      updateIndicator();

      const track = this.tabsTrackEl()?.nativeElement;
      const scrollWrap = this.tabsScrollEl()?.nativeElement;
      const ro =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(() => updateIndicator())
          : null;
      if (ro && track) ro.observe(track);
      if (ro && scrollWrap) ro.observe(scrollWrap);

      window.addEventListener('resize', updateIndicator, { passive: true });

      onCleanup(() => {
        if (this.indicatorRafId !== null) {
          cancelAnimationFrame(this.indicatorRafId);
          this.indicatorRafId = null;
        }
        ro?.disconnect();
        window.removeEventListener('resize', updateIndicator);
      });
    });

    // Reveal strip, tabs, panel stage, and aside cards on scroll (15% visible, once)
    effect((onCleanup) => {
      if (!this.browserReady()) return;
      void this.project();
      const cards = this.revealCardEls().map((el) => el.nativeElement);
      if (!cards.length) return;

      for (const card of cards) {
        card.classList.remove('is-visible');
      }

      if (this.isReducedMotion || typeof IntersectionObserver === 'undefined') {
        for (const card of cards) card.classList.add('is-visible');
        return;
      }

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        },
        { threshold: 0.15, rootMargin: '0px 0px -5% 0px' },
      );

      for (const card of cards) observer.observe(card);
      onCleanup(() => observer.disconnect());
    });

    // Optional result metrics counter animation (1600ms easeOutCubic when 40% visible)
    effect((onCleanup) => {
      if (!this.browserReady()) return;
      const slug = this.project().slug;
      const metrics = this.resultMetrics();
      const isResultActive = this.activeTab() === 'result';
      const container = this.metricsBlockEl()?.nativeElement;

      if (!metrics.length || !isResultActive || !container) return;

      if (this.isReducedMotion || this.metricsAnimatedForSlug === slug) {
        this.displayedMetrics.set(metrics.map((m) => m.value));
        return;
      }

      const parsed = metrics.map((m) => parseMetricDisplay(m.value));
      if (parsed.every((p) => p === null) || typeof IntersectionObserver === 'undefined') {
        this.displayedMetrics.set(metrics.map((m) => m.value));
        return;
      }

      const startAnimation = () => {
        if (this.metricsAnimatedForSlug === slug) return;
        this.metricsAnimatedForSlug = slug;
        const duration = 1600;
        const startTime = performance.now();

        const step = (now: number) => {
          const progress = Math.min(1, (now - startTime) / duration);
          const eased = 1 - Math.pow(1 - progress, 3);
          this.displayedMetrics.set(
            metrics.map((m, i) => {
              const info = parsed[i];
              if (!info) return m.value;
              const current = info.target * eased;
              const formatted =
                info.decimals > 0
                  ? current.toFixed(info.decimals)
                  : Math.round(current).toString();
              return `${info.prefix}${formatted}${info.suffix}`;
            }),
          );
          if (progress < 1) {
            this.metricRafId = requestAnimationFrame(step);
          } else {
            this.metricRafId = null;
            this.displayedMetrics.set(metrics.map((m) => m.value));
          }
        };

        this.metricRafId = requestAnimationFrame(step);
      };

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue;
            startAnimation();
            observer.disconnect();
          }
        },
        { threshold: 0.4 },
      );

      observer.observe(container);
      onCleanup(() => {
        observer.disconnect();
        if (this.metricRafId !== null) {
          cancelAnimationFrame(this.metricRafId);
          this.metricRafId = null;
        }
      });
    });

    afterNextRender(() => {
      if (!isPlatformBrowser(this.platformId)) return;
      this.isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.browserReady.set(true);
    });

    this.destroyRef.onDestroy(() => {
      this.metaSvc.updateTag({ name: 'description', content: DEFAULT_SITE_DESCRIPTION });
      if (this.indicatorRafId !== null) {
        cancelAnimationFrame(this.indicatorRafId);
        this.indicatorRafId = null;
      }
      if (this.metricRafId !== null) {
        cancelAnimationFrame(this.metricRafId);
        this.metricRafId = null;
      }
    });
  }

  protected selectTab(id: ProjectTabId): void {
    this.activeTab.set(id);
    if (!isPlatformBrowser(this.platformId)) return;
    const idx = this.visibleTabs().findIndex((t) => t.id === id);
    const btn = this.tabBtnEls()[idx]?.nativeElement;
    const scroller = this.tabsScrollEl()?.nativeElement;
    if (!btn || !scroller) return;
    if (scroller.scrollWidth > scroller.clientWidth) {
      btn.scrollIntoView({
        behavior: this.isReducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
        inline: 'nearest',
      });
    }
  }

  protected onTabKeydown(event: KeyboardEvent, idx: number): void {
    const tabs = this.visibleTabs();
    if (tabs.length <= 1) return;

    let nextIdx: number | null = null;
    if (event.key === 'ArrowLeft') {
      nextIdx = (idx + 1) % tabs.length;
    } else if (event.key === 'ArrowRight') {
      nextIdx = (idx - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      nextIdx = 0;
    } else if (event.key === 'End') {
      nextIdx = tabs.length - 1;
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.selectTab(tabs[idx].id);
      return;
    }

    if (nextIdx === null) return;
    event.preventDefault();
    const nextTab = tabs[nextIdx];
    this.selectTab(nextTab.id);
    const nextBtn = this.tabBtnEls()[nextIdx]?.nativeElement;
    nextBtn?.focus({ preventScroll: true });
  }

  protected markStackLogoFailed(name: string): void {
    this.stackLogoFailed.update((prev) => ({ ...prev, [name]: true }));
  }

  protected stackIconKey(name: string): 'angular' | 'laravel' | 'sql' | 'chip' {
    const lower = name.trim().toLowerCase();
    if (lower.includes('angular')) return 'angular';
    if (lower.includes('laravel')) return 'laravel';
    if (lower.includes('sql')) return 'sql';
    return 'chip';
  }

  protected infoIconKey(
    label: string,
    idx: number,
  ): 'briefcase' | 'building' | 'calendar' | 'clock' {
    if (label.includes('نوع') || label.includes('نطاق')) return 'briefcase';
    if (label.includes('عميل') || label.includes('جمهور')) return 'building';
    if (label.includes('سنة')) return 'calendar';
    if (label.includes('مدة') || label.includes('أثر')) return 'clock';
    const fallback: ('briefcase' | 'building' | 'calendar' | 'clock')[] = [
      'briefcase',
      'building',
      'calendar',
      'clock',
    ];
    return fallback[idx % fallback.length];
  }

  protected formatTwoDigits(n: number): string {
    return n < 10 ? `0${n}` : `${n}`;
  }

  protected splitBidi(text: string): BidiSegment[] {
    return splitBidiSegments(text);
  }
}
